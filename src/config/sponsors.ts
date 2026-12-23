/**
 * Sponsor list. Entries render as small cards in `Sponsors.astro` under the
 * homepage detector. An entry with `homeSlot: 'banner'` sits in the
 * two-column row under those cards (`HomeSponsorBanner.astro` for Claude妈妈,
 * `HomeAilinkerBanner.astro` for 灵客), not in the card list. An entry with
 * `sidebar: true` also renders a low-key card in the homepage side rail
 * (`AilinkerSidebar.astro`) from 1440px.
 * To add a sponsor, drop its logo into `public/sponsors/` and append an entry.
 */

import type { Lang } from '../i18n/locales';
import type { Localized } from '../i18n/types';

const ADSPOWER_SHARE_URL = 'https://www.adspower.net/share/4GTDjt';

export interface SponsorImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface SponsorCampaign {
  /** Exclusive end instant (ISO). */
  endsAt: string;
  images: Partial<Record<Lang, SponsorImage>>;
}

export interface SponsorGuidePlacement {
  slugs: readonly string[];
  headline: Localized;
  tagline: Localized;
  cta: Localized;
}

/** Offer terms supplied in writing by AdsPower on 2026-12-01. */
export interface SponsorPerk {
  id: string;
  text: Localized;
  code?: string;
  endsAt?: string;
}

/** First-order discount shown on the homepage banner coupon ticket. */
export interface SponsorOfferTier {
  /** Plan name, identical in every language (Pro, Max 5x, Ultra). */
  plan: string;
  amount: Localized;
  /** Featured tiers sit on the cream card's middle line; muted tiers sit below. */
  emphasis?: 'featured' | 'muted';
}

/**
 * Coupon block for a homepage banner. Terms for Claude妈妈: code VPG6,
 * first order, Ultra ¥100 / Max 5x ¥50 / Pro ¥20.
 */
export interface SponsorHomeOffer {
  /** Compact coupon strip label, e.g. 新客码 / New-customer code. */
  stripLabel: Localized;
  code: string;
  tiers: readonly SponsorOfferTier[];
}

/** Two selling-point lines on the homepage banner, with the accent spans marked. */
export interface SponsorBannerPitch {
  line1Lead: Localized;
  line1Accent: Localized;
  line2Lead: Localized;
  line2Accent: Localized;
  line2Tail: Localized;
}

export interface Sponsor {
  id: string;
  name: string;
  /** Outbound (referral) link; the whole banner row links here. */
  url: Localized;
  /** Path under `public/`, e.g. `/sponsors/foo.png`. */
  logo: string;
  /** Intrinsic logo size, used to reserve space and avoid layout shift. */
  logoWidth: number;
  logoHeight: number;
  /** Bold lead-in shown before the tagline. */
  headline: Localized;
  /** One-line pitch per language. */
  tagline: Localized;
  /** Per-sponsor CTA button label. */
  cta: Localized;
  /**
   * `cards` (default) is one cell in the homepage sponsor row.
   * `banner` is a full-width slot under that row.
   */
  homeSlot?: 'cards' | 'banner';
  pitch?: SponsorBannerPitch;
  offer?: SponsorHomeOffer;
  /** Lime-outline selling-point pills on the 灵客 homepage banner. */
  tags?: readonly Localized[];
  /** Low-key homepage side-rail card, shown from 1440px beside the content column. */
  sidebar?: boolean;
  campaign?: SponsorCampaign;
  guides?: SponsorGuidePlacement;
  perks?: SponsorPerk[];
}

export type CampaignState = 'active' | 'ended';

export function campaignState(item: { endsAt?: string }, now: Date): CampaignState {
  if (!item.endsAt) return 'active';
  const end = Date.parse(item.endsAt);
  if (Number.isNaN(end)) {
    throw new Error(`Invalid endsAt: ${item.endsAt}`);
  }
  return now.getTime() >= end ? 'ended' : 'active';
}

export function activePerks(sponsor: Sponsor, now: Date): SponsorPerk[] {
  if (!sponsor.perks?.length) return [];
  return sponsor.perks.filter((perk) => {
    const state = campaignState(perk, now);
    switch (state) {
      case 'active':
        return true;
      case 'ended':
        return false;
      default: {
        const _exhaustive: never = state;
        return _exhaustive;
      }
    }
  });
}

const GUIDE_SPONSOR_SLUGS = [
  'environment-cleanup-and-ip-setup',
  'multi-account-management',
  'browser-configuration-guide',
  'device-setup-guide',
  'vpn-and-proxy-selection',
  'antiban-essentials',
] as const;

export const SPONSORS: Sponsor[] = [
  {
    id: 'apimart',
    name: 'APIMart.AI',
    url: {
      zh: 'https://go.apimart.ai/s-fuck-claude',
      en: 'https://go.apimart.ai/s-fuck-claude',
    },
    logo: '/sponsors/apimart-wordmark.jpg',
    logoWidth: 360,
    logoHeight: 120,
    headline: {
      zh: 'GPT-Image-2 低至 $0.006/张，1 美元可出图 160+ 张。',
      en: 'GPT-Image-2 from $0.006 per image — 160+ images per $1.',
    },
    tagline: {
      zh: 'APIMart 专注 AI 图片/视频生成的低价 API 平台，长期稳定、响应快',
      en: 'APIMart is a low-cost API platform for AI image and video generation — stable and fast',
    },
    cta: {
      zh: '立即体验',
      en: 'Try now',
    },
  },
  {
    id: 'adspower',
    name: 'AdsPower',
    url: {
      zh: ADSPOWER_SHARE_URL,
      en: ADSPOWER_SHARE_URL,
    },
    logo: '/sponsors/adspower-wordmark.png',
    logoWidth: 723,
    logoHeight: 112,
    headline: {
      zh: '每个 Claude 账号，一套干净独立浏览器。',
      en: 'A clean, isolated browser for every Claude account.',
    },
    tagline: {
      zh: '隔离 Cookie、指纹与代理 IP，降低串号风险。',
      en: 'Separate cookies, fingerprints, and proxy IPs to cut contamination risk.',
    },
    cta: {
      zh: '免费使用',
      en: 'Use for free',
    },
    campaign: {
      endsAt: '2027-01-04T00:00:00Z',
      images: {
        en: {
          src: '/sponsors/adspower-bf-2026-en.webp',
          width: 640,
          height: 717,
          alt: 'AdsPower Black Friday sale, up to 60% off, Nov 27, 2026 to Jan 3, 2027 (UTC+0). 50% off 360-day plans, 60% off the Black Friday-exclusive 540-day plan. Sign up free.',
        },
        zh: {
          src: '/sponsors/adspower-bf-2026-zh.webp',
          width: 640,
          height: 717,
          alt: 'AdsPower 黑五年终狂欢：360 天套餐半价、540 天专属套餐 4 折，2026.11.27–2027.1.3（UTC+0），免费注册。',
        },
      },
    },
    guides: {
      slugs: GUIDE_SPONSOR_SLUGS,
      headline: {
        en: 'Set up a clean, isolated browser profile for every Claude account',
        zh: '给每个 Claude 账号配一套干净独立的浏览器环境',
      },
      tagline: {
        en: 'AdsPower separates cookies, fingerprint settings, and proxies per profile for cleaner Claude sign-ups and daily use',
        zh: 'AdsPower 隔离每个环境的 Cookie、指纹参数与代理，注册、登录和日常使用 Claude 更省心',
      },
      cta: {
        en: 'Start free',
        zh: '免费开始',
      },
    },
    perks: [
      {
        id: 'weekly-pass',
        // Sponsor did not specify a time zone; ends at start of 2027-02-28 UTC.
        endsAt: '2027-02-28T00:00:00Z',
        text: {
          en: 'Sign up through this link before Feb 28, 2027 for a free 10-profile weekly pass.',
          zh: '2027 年 2 月 28 日前通过本站链接注册，可免费领取 10 环境周卡一张。',
        },
      },
      {
        id: 'discount-code',
        code: 'fuckclaude',
        text: {
          en: 'Code {code} for accounts registered through this link: 10% off a first 30-day plan, 5% off other plans. Not combined with sale discounts.',
          zh: '通过本站链接注册的账号可用优惠码 {code}：首次 30 天套餐优惠 10%，其他套餐优惠 5%，不与大促折扣叠加。',
        },
      },
    ],
  },
  {
    id: 'claudema',
    name: 'Claude妈妈',
    url: {
      zh: 'https://claudema.com/?aff=VPG6',
      en: 'https://claudema.com/?aff=VPG6',
    },
    logo: '/sponsors/claudema-mark.svg',
    logoWidth: 64,
    logoHeight: 64,
    headline: {
      zh: 'Pro / Max / Ultra 独享账号，1v1 远程部署',
      en: 'Dedicated Pro / Max / Ultra accounts, 1v1 remote setup',
    },
    tagline: {
      zh: '遇到 KYC 验证，专人协助完成',
      en: 'If KYC verification comes up, a specialist helps you finish',
    },
    cta: {
      zh: '选购 Pro / Max / Ultra',
      en: 'Shop Pro / Max / Ultra',
    },
    homeSlot: 'banner',
    pitch: {
      line1Lead: {
        zh: 'Pro / Max / Ultra 独享账号，',
        en: 'Dedicated Pro / Max / Ultra accounts, ',
      },
      line1Accent: {
        zh: '1v1 远程部署',
        en: '1v1 remote setup',
      },
      line2Lead: {
        zh: '遇到 ',
        en: 'If ',
      },
      line2Accent: {
        zh: 'KYC 验证，',
        en: 'KYC verification',
      },
      line2Tail: {
        zh: '专人协助完成',
        en: ' comes up, a specialist helps you finish',
      },
    },
    offer: {
      stripLabel: {
        zh: '新客码',
        en: 'New-customer code',
      },
      code: 'VPG6',
      tiers: [
        { plan: 'Max 5x', amount: { zh: '¥50', en: '¥50' }, emphasis: 'featured' },
        { plan: 'Ultra', amount: { zh: '¥100', en: '¥100' }, emphasis: 'featured' },
        { plan: 'Pro', amount: { zh: '¥20', en: '¥20' }, emphasis: 'muted' },
      ],
    },
  },
  {
    id: 'ailinker',
    name: '灵客 AI 编程加速器',
    // Pending leo's referral link; official site until then.
    url: {
      zh: 'https://ailinker.vip/',
      en: 'https://ailinker.vip/',
    },
    logo: '/sponsors/ailinker-mark.svg',
    logoWidth: 30,
    logoHeight: 40,
    headline: {
      zh: '一键连接 Claude，使用 AI 专用住宅 IP',
      en: 'One-click connect to Claude with an AI residential IP',
    },
    tagline: {
      zh: 'Windows 客户端，为 Claude、ChatGPT、Gemini 等受支持的 AI 应用配置住宅 IP 连接',
      en: 'Windows client that configures residential IP connections for supported AI apps such as Claude, ChatGPT, and Gemini',
    },
    cta: {
      zh: '下载客户端',
      en: 'Download client',
    },
    homeSlot: 'banner',
    sidebar: true,
    tags: [
      { zh: 'AI 专用住宅 IP', en: 'AI residential IP' },
      { zh: '一键连接', en: 'One-click connect' },
      { zh: '美英日专线', en: 'US, UK, and Japan lines' },
      { zh: '不限流量与设备', en: 'Unlimited data and devices' },
    ],
  },
];

const sponsorById = new Map(SPONSORS.map((s) => [s.id, s]));

export function getSponsor(id: string): Sponsor {
  const sponsor = sponsorById.get(id);
  if (!sponsor) {
    throw new Error(`Unknown sponsor id: ${id}`);
  }
  return sponsor;
}

/** Small homepage cards. Banner entries stay out of this row. */
export function homeCardSponsors(): Sponsor[] {
  return SPONSORS.filter((sponsor) => sponsor.homeSlot !== 'banner');
}

/** Claude妈妈 homepage banner in the two-column row under the cards. */
export function homeBannerSponsor(): Sponsor | undefined {
  return SPONSORS.find((sponsor) => sponsor.id === 'claudema' && sponsor.homeSlot === 'banner');
}

/** 灵客 AI 编程加速器 homepage banner beside Claude妈妈. */
export function homeAilinkerSponsor(): Sponsor | undefined {
  return SPONSORS.find((sponsor) => sponsor.id === 'ailinker' && sponsor.homeSlot === 'banner');
}

/** Low-key 灵客 card in the homepage side rail, under the AdsPower campaign when that rail is present. */
export function homeSidebarSponsor(): Sponsor | undefined {
  return SPONSORS.find((sponsor) => sponsor.sidebar);
}

export function activeCampaign(
  lang: Lang,
  now: Date,
): { sponsor: Sponsor; campaign: SponsorCampaign; image: SponsorImage } | undefined {
  for (const sponsor of SPONSORS) {
    if (!sponsor.campaign) continue;
    const image = sponsor.campaign.images[lang];
    if (!image) continue;
    const state = campaignState(sponsor.campaign, now);
    switch (state) {
      case 'active':
        return { sponsor, campaign: sponsor.campaign, image };
      case 'ended':
        continue;
      default: {
        const _exhaustive: never = state;
        return _exhaustive;
      }
    }
  }
  return undefined;
}

export function guidePlacementFor(slug: string): (SponsorGuidePlacement & { sponsor: Sponsor }) | undefined {
  for (const sponsor of SPONSORS) {
    if (!sponsor.guides?.slugs.includes(slug)) continue;
    return { ...sponsor.guides, sponsor };
  }
  return undefined;
}