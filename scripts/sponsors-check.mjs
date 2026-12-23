/**
 * Validates sponsor config, assets, guide placeholders, and UI keys.
 * Run: npm run sponsors:check
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES } from '../src/config/guides.ts';
import { GUIDE_CONTENT } from '../src/content/guidesData.ts';
import { ui } from '../src/i18n/ui.ts';
import { LOCALES } from '../src/i18n/locales.ts';
import {
  SPONSORS,
  activePerks,
  campaignState,
  getSponsor,
  guidePlacementFor,
  homeAilinkerSponsor,
  homeBannerSponsor,
  homeCardSponsors,
  homeSidebarSponsor,
} from '../src/config/sponsors.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');

const SPONSOR_ANCHOR = /data-sponsor="([^"]+)"/g;
const errors = [];

function fail(msg) {
  errors.push(msg);
}

const ids = new Set();
for (const sponsor of SPONSORS) {
  if (ids.has(sponsor.id)) fail(`Duplicate sponsor id: ${sponsor.id}`);
  ids.add(sponsor.id);
  for (const lang of ['en', 'zh']) {
    const url = sponsor.url[lang];
    if (!url?.startsWith('https://')) fail(`Sponsor ${sponsor.id} url.${lang} is not https`);
  }
  const logoPath = path.join(publicDir, sponsor.logo.replace(/^\//, ''));
  if (!fs.existsSync(logoPath)) fail(`Missing logo file: ${sponsor.logo}`);

  if (sponsor.campaign) {
    const endMs = Date.parse(sponsor.campaign.endsAt);
    if (Number.isNaN(endMs)) fail(`Invalid endsAt for ${sponsor.id}: ${sponsor.campaign.endsAt}`);
    const beforeEnd = new Date(endMs - 1);
    const atEnd = new Date(endMs);
    if (campaignState(sponsor.campaign, beforeEnd) !== 'active') {
      fail(`campaignState should be active just before endsAt for ${sponsor.id}`);
    }
    if (campaignState(sponsor.campaign, atEnd) !== 'ended') {
      fail(`campaignState should be ended at endsAt for ${sponsor.id}`);
    }
    for (const lang of Object.keys(sponsor.campaign.images)) {
      if (!(lang in LOCALES)) fail(`Campaign image locale invalid: ${lang}`);
      const img = sponsor.campaign.images[lang];
      if (!img) continue;
      const imgPath = path.join(publicDir, img.src.replace(/^\//, ''));
      if (!fs.existsSync(imgPath)) fail(`Missing campaign image: ${img.src}`);
    }
  }

  if (sponsor.guides) {
    for (const slug of sponsor.guides.slugs) {
      const listed = GUIDES.some((g) => g.slug === slug && g.listed !== false);
      if (!listed) fail(`Guide slug not listed in GUIDES: ${slug}`);
      if (!guidePlacementFor(slug)) fail(`guidePlacementFor failed for ${slug}`);
    }
  }

  if (sponsor.perks?.length) {
    const perkIds = new Set();
    for (const perk of sponsor.perks) {
      if (perkIds.has(perk.id)) fail(`Duplicate perk id for ${sponsor.id}: ${perk.id}`);
      perkIds.add(perk.id);
      if (perk.endsAt !== undefined && Number.isNaN(Date.parse(perk.endsAt))) {
        fail(`Invalid perk.endsAt for ${sponsor.id}/${perk.id}: ${perk.endsAt}`);
      }
      for (const lang of ['en', 'zh']) {
        const text = perk.text[lang] ?? '';
        const codeCount = (text.match(/\{code\}/g) ?? []).length;
        if (perk.code) {
          if (codeCount !== 1) {
            fail(
              `Perk ${sponsor.id}/${perk.id} text.${lang} must contain {code} exactly once, got ${codeCount}`,
            );
          }
        } else if (codeCount !== 0) {
          fail(`Perk ${sponsor.id}/${perk.id} text.${lang} must not contain {code}`);
        }
      }
    }
  }
}

const adspower = getSponsor('adspower');
const dec2026 = new Date('2026-12-01T00:00:00Z');
const feb28 = new Date('2027-02-28T00:00:00Z');
const mar1 = new Date('2027-03-01T00:00:00Z');
const activeDec = activePerks(adspower, dec2026).map((p) => p.id).sort();
const activeFeb28 = activePerks(adspower, feb28).map((p) => p.id).sort();
const activeMar1 = activePerks(adspower, mar1).map((p) => p.id).sort();
if (activeDec.join(',') !== 'discount-code,weekly-pass') {
  fail(`activePerks at 2026-12-01 expected weekly-pass+discount-code, got ${activeDec.join(',')}`);
}
if (activeFeb28.join(',') !== 'discount-code') {
  fail(`activePerks at 2027-02-28 expected discount-code only, got ${activeFeb28.join(',')}`);
}
if (activeMar1.join(',') !== 'discount-code') {
  fail(`activePerks at 2027-03-01 expected discount-code only, got ${activeMar1.join(',')}`);
}

const cardIds = homeCardSponsors().map((s) => s.id);
if (cardIds.includes('claudema')) {
  fail('claudema must stay out of the homepage card row');
}
if (cardIds.includes('ailinker')) {
  fail('ailinker must stay out of the homepage card row');
}
const banner = homeBannerSponsor();
if (!banner || banner.id !== 'claudema' || banner.homeSlot !== 'banner') {
  fail('expected claudema as the homepage banner');
}
if (banner?.campaign || banner?.guides) {
  fail('claudema must not take the campaign rail or guide banners');
}
if (!banner?.offer || banner.offer.code !== 'VPG6' || banner.offer.tiers.length !== 3) {
  fail('claudema banner offer must be code VPG6 and three first-order tiers');
}
if (banner?.offer?.stripLabel?.zh !== '新客码' || banner?.offer?.stripLabel?.en !== 'New-customer code') {
  fail('claudema banner coupon strip must be 新客码 / New-customer code');
}
if (banner?.headline?.zh !== 'Pro / Max / Ultra 独享账号，1v1 远程部署') {
  fail('claudema banner headline must keep the Pro / Max / Ultra selling point');
}
if (banner?.tagline?.zh !== '遇到 KYC 验证，专人协助完成') {
  fail('claudema banner tagline must keep the KYC selling point');
}
if (banner?.cta?.zh !== '选购 Pro / Max / Ultra') {
  fail('claudema banner CTA must be 选购 Pro / Max / Ultra');
}
const tierByPlan = Object.fromEntries((banner?.offer?.tiers ?? []).map((tier) => [tier.plan, tier.amount?.zh]));
if (tierByPlan.Ultra !== '¥100' || tierByPlan['Max 5x'] !== '¥50' || tierByPlan.Pro !== '¥20') {
  fail('claudema banner tiers must be Ultra ¥100, Max 5x ¥50, Pro ¥20');
}
for (const lang of ['en', 'zh']) {
  const url = banner?.url?.[lang] ?? '';
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    fail(`claudema url.${lang} is not a URL`);
    continue;
  }
  if (`${parsed.origin}${parsed.pathname}` !== 'https://claudema.com/') {
    fail(`claudema url.${lang} must stay on https://claudema.com/`);
  }
  if (parsed.searchParams.get('aff') !== 'VPG6') {
    fail(`claudema url.${lang} must include aff=VPG6`);
  }
}

const ailinker = homeAilinkerSponsor();
if (!ailinker || ailinker.id !== 'ailinker' || ailinker.homeSlot !== 'banner') {
  fail('expected ailinker as a homepage banner');
}
if (ailinker?.campaign || ailinker?.guides) {
  fail('ailinker must not take the campaign rail or guide banners');
}
if (!ailinker?.sidebar || homeSidebarSponsor()?.id !== 'ailinker') {
  fail('ailinker must be the homepage sidebar sponsor');
}
if (!fs.existsSync(path.join(publicDir, 'sponsors/ailinker-sidebar.svg'))) {
  fail('Missing ailinker sidebar image: /sponsors/ailinker-sidebar.svg');
}
if (SPONSORS.filter((sponsor) => sponsor.sidebar).length !== 1) {
  fail('exactly one sponsor may use the homepage sidebar');
}
if (ailinker?.name !== '灵客 AI 加速器') {
  fail('ailinker name must be 灵客 AI 加速器');
}
if (ailinker?.cta?.zh !== '下载客户端' || ailinker?.cta?.en !== 'Download client') {
  fail('ailinker CTA must be 下载客户端 / Download client');
}
if ((ailinker?.tags ?? []).length !== 4) {
  fail('ailinker banner must keep four selling-point tags');
}
if (ailinker?.headline?.zh !== '一键连接 Claude，使用 AI 专用住宅 IP') {
  fail('ailinker banner headline must keep the Claude + residential IP selling point');
}
if (ailinker?.info) {
  fail('ailinker banner must not add an extra info panel');
}
for (const lang of ['en', 'zh']) {
  const url = ailinker?.url?.[lang] ?? '';
  if (url !== 'https://ailinker.vip/') {
    fail(`ailinker url.${lang} must stay on https://ailinker.vip/ until a referral link is set`);
  }
}

function countSponsorAnchors(html) {
  return [...html.matchAll(SPONSOR_ANCHOR)].length;
}

function loadGuideI18nBodies() {
  const dir = path.join(root, 'src/content/guides-i18n');
  const out = {};
  for (const lang of fs.readdirSync(dir)) {
    const langDir = path.join(dir, lang);
    if (!fs.statSync(langDir).isDirectory()) continue;
    out[lang] = {};
    for (const file of fs.readdirSync(langDir)) {
      if (!file.endsWith('.ts')) continue;
      const slug = file.replace(/\.ts$/, '');
      const text = fs.readFileSync(path.join(langDir, file), 'utf8');
      const m = text.match(/content:\s*`([\s\S]*)`\s*,?\s*$/m);
      out[lang][slug] = m ? m[1] : '';
    }
  }
  return out;
}

const i18nBodies = loadGuideI18nBodies();

for (const [slug, body] of Object.entries(GUIDE_CONTENT)) {
  const enHtml = body.en ?? '';
  const enCount = countSponsorAnchors(enHtml);
  const zhCount = countSponsorAnchors(body.zh ?? '');
  if (enCount !== zhCount) {
    fail(`Guide ${slug}: en/zh data-sponsor count mismatch (${enCount} vs ${zhCount})`);
  }

  const checkHtml = (html, label) => {
    for (const match of html.matchAll(SPONSOR_ANCHOR)) {
      const id = match[1];
      try {
        getSponsor(id);
      } catch {
        fail(`${label} ${slug}: unknown data-sponsor="${id}"`);
      }
    }
  };
  checkHtml(enHtml, 'en');
  checkHtml(body.zh ?? '', 'zh');

  for (const [lang, slugs] of Object.entries(i18nBodies)) {
    const html = slugs[slug];
    if (!html) continue;
    const count = countSponsorAnchors(html);
    if (count !== enCount) {
      fail(`Guide ${slug} (${lang}): expected ${enCount} data-sponsor anchors, got ${count}`);
    }
    checkHtml(html, lang);
  }
}

if (!('sponsors.offers' in ui.en)) fail('Missing ui.en key: sponsors.offers');
if (!('sponsors.offers' in ui.zh)) fail('Missing ui.zh key: sponsors.offers');
if (!ui.en['sponsors.offers']?.includes('{name}')) {
  fail('ui.en sponsors.offers must contain {name}');
}
if (!ui.zh['sponsors.offers']?.includes('{name}')) {
  fail('ui.zh sponsors.offers must contain {name}');
}

if (errors.length) {
  console.error('sponsors:check failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log('sponsors:check passed');