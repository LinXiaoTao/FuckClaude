import type { Localized } from '../i18n/types';

/**
 * Document `<title>` for `/about/` and `/zh/about/` only.
 * Other locales keep `${trust.about.title} | Fuck Claude`. This record is not an
 * i18n dictionary source: `localizeDetailed` uses it only when `source` is `native`.
 */
export const ABOUT_DOCUMENT_TITLE: Localized = {
  en: 'About Fuck Claude — Independent Claude “China User” Checker (Not Affiliated with Anthropic)',
  zh: '关于 Fuck Claude：独立的 Claude 中国用户检测工具（与 Anthropic 无关）',
};
