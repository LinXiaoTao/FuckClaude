/**
 * Sponsor list. Entries render as small cards in `Sponsors.astro` under the
 * homepage detector. An entry with `homeSlot: 'banner'` is the full-width
 * banner under that row (`HomeSponsorBanner.astro`), not a cell in it.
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
}

/**
 * Coupon block for a homepage banner. Terms for Claude妈妈: code VPG6,
 * first order, Pro ¥20 / Max 5x ¥50 / Ultra ¥100.
 */
export interface SponsorHomeOffer {
  codeLabel: Localized;
  code: string;
  discountLabel: Localized;
  tiers: readonly SponsorOfferTier[];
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
   * `banner` is the full-width slot under that row.
   */
  homeSlot?: 'cards' | 'banner';
  offer?: SponsorHomeOffer;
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
      zh: '想稳用 Claude，没有干净环境怎么行？',
      en: 'Want to use Claude smoothly? Start with a clean browser environment.',
    },
    tagline: {
      zh: '用 AdsPower 给每个 Claude 账号配独立浏览器环境，隔离 Cookie、浏览器指纹与代理 IP，远离环境污染和串号风险',
      en: 'Give each Claude account an isolated AdsPower profile — separate cookies, browser fingerprints, and proxy IPs to avoid cross-account contamination',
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
      zh: '最懂国内用户的全套 Claude 解决方案。',
      en: 'A complete Claude setup for users in China.',
    },
    tagline: {
      zh: '支持单 Claude 号、国内 1v1 远程防封部署、越南独享物理 Mac mini 24h 托管；任意服务随单免费赠送 Keep Claude 防封检测。',
      en: 'Dedicated Claude accounts, 1:1 remote anti-ban setup on your computer in China, or a dedicated physical Mac mini in Vietnam with 24/7 hosting. Every plan includes Keep Claude, their anti-ban checker, at no extra charge.',
    },
    cta: {
      zh: '立即体验',
      en: 'Try now',
    },
    homeSlot: 'banner',
    offer: {
      codeLabel: {
        zh: '新客使用优惠码',
        en: 'New customers use code',
      },
      code: 'VPG6',
      discountLabel: {
        zh: '首单立减',
        en: 'First-order discount',
      },
      tiers: [
        { plan: 'Pro', amount: { zh: '¥20', en: '¥20 off' } },
        { plan: 'Max 5x', amount: { zh: '¥50', en: '¥50 off' } },
        { plan: 'Ultra', amount: { zh: '¥100', en: '¥100 off' } },
      ],
    },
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

/** Full-width homepage banner under the card row. */
export function homeBannerSponsor(): Sponsor | undefined {
  return SPONSORS.find((sponsor) => sponsor.homeSlot === 'banner');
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