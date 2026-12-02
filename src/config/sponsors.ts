/**
 * Sponsor list rendered by `src/components/Sponsors.astro` directly under
 * the homepage detector panel. To add a sponsor, drop its logo into
 * `public/sponsors/` and append an entry here.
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
  id: string;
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
      zh: '多个账号共用一个浏览器？',
      en: 'Several accounts in one browser?',
    },
    tagline: {
      zh: 'AdsPower 为每个账号提供独立的浏览器配置文件，Cookie、指纹参数与代理互相隔离',
      en: 'AdsPower gives each account its own browser profile, with cookies, fingerprint settings and proxy kept separate',
    },
    cta: {
      zh: '免费使用',
      en: 'Use for free',
    },
    campaign: {
      id: 'black-friday-2026',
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
        en: 'Separate browser profiles for work accounts',
        zh: '为工作账号准备独立的浏览器环境',
      },
      tagline: {
        en: 'AdsPower keeps cookies, fingerprint settings and proxy separate for each profile',
        zh: 'AdsPower 让每个 Profile 的 Cookie、指纹参数和代理相互独立',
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
          en: 'Sign up through this link before Feb 28, 2027 and get one free 10-profile weekly pass. Activate it from the free trial entry at the bottom left of the client.',
          zh: '通过本站链接注册，2027 年 2 月 28 日前可免费领取 10 环境周卡一张，在客户端左下角“免费试用”中激活即可。',
        },
      },
      {
        id: 'discount-code',
        code: 'fuckclaude',
        text: {
          en: 'Discount code {code} for accounts registered through this link: 10% off a first 30-day plan, 5% off other plans. It does not stack with sale discounts. While a sale such as Black Friday is running, the offer AdsPower shows applies.',
          zh: '优惠码 {code}，适用于通过本站链接注册的用户：首次订阅 30 天套餐优惠 10%，订阅其他套餐优惠 5%。不与大促折扣叠加，黑五等大促期间以 AdsPower 实际优惠为准。',
        },
      },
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