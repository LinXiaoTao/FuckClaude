import type { Localized } from '../i18n/types';
import { SITE_ORIGIN } from './site-origin';

export { SITE_ORIGIN };

export interface SiteAuthor {
  id: 'linxiaotao';
  name: string;
  email: string;
  github: string;
  githubUrl: string;
  xUrl: string;
  bio: Localized;
}

export const SITE_AUTHOR: SiteAuthor = {
  id: 'linxiaotao',
  name: 'LinXiaoTao',
  email: 'linxiaotao1993@gmail.com',
  github: 'LinXiaoTao',
  githubUrl: 'https://github.com/LinXiaoTao',
  xUrl: 'https://x.com/linxiaotao1993',
  bio: {
    en: 'Independent developer who built Fuck Claude from public reverse-engineering of Claude Code fingerprinting. This site is a reference tool and educational knowledge base — not affiliated with Anthropic.',
    zh: '独立开发者,基于 Claude Code 指纹检测的公开逆向分析构建了 Fuck Claude。本站是参考工具与教育型知识库,与 Anthropic 无任何关联。',
  },
};

export const ADSENSE_PUB_ID = 'ca-pub-1916766675410622';
export const ADSENSE_PUBLISHER_NUMERIC = '1916766675410622';

/** `Astro.site` when config sets it; otherwise the canonical origin. Never a vercel.app host. */
export function canonicalSite(site: URL | undefined): URL {
  return site ?? new URL(SITE_ORIGIN);
}
