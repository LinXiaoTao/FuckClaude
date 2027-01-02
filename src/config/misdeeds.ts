import type { Localized } from '../i18n/types';

export type MisdeedCategory =
  | 'research'
  | 'covert'
  | 'usage'
  | 'region'
  | 'access'
  | 'billing'
  | 'identity'
  | 'incident';

export interface Misdeed {
  /** Stable id, newest first. */
  id: string;
  /** Display date, kept exactly as recorded. */
  date: Localized;
  year: '2026' | '2025';
  category: MisdeedCategory;
  china: boolean;
  title: Localized;
  body: Localized;
  sourceName: string;
  /** Original article URL. Null only when the named source could not be located. */
  sourceUrl: string | null;
}

export const MISDEED_CATEGORY_ICON: Record<MisdeedCategory, string> = {
  research: '🔒',
  covert: '🕵️',
  usage: '⛔',
  region: '🌏',
  access: '✂️',
  billing: '💸',
  identity: '🪪',
  incident: '💥',
};

export const MISDEED_CATEGORY_LABEL: Record<MisdeedCategory, Localized> = {
  research: { en: 'Limits on AI research', zh: '限制 AI 研发' },
  covert: { en: 'Covert detection', zh: '隐蔽检测' },
  usage: { en: 'Use restrictions', zh: '限制用途' },
  region: { en: 'Regions and bans', zh: '地区与封号' },
  access: { en: 'Access cut off', zh: '切断访问' },
  billing: { en: 'Usage and billing', zh: '用量与收费' },
  identity: { en: 'Identity verification', zh: '身份验证' },
  incident: { en: 'Incident', zh: '事故' },
};

/** Newest first. Case numbers count down from the oldest entry (#01). */
export const MISDEEDS: readonly Misdeed[] = [
  {
    id: 'taelin-refund',
    date: { en: '2026-12-30', zh: '2026-12-30' },
    year: '2026',
    category: 'research',
    china: false,
    title: {
      en: 'Developer says $100,000 in AI research fees was refused a refund',
      zh: '开发者称 10 万美元 AI 研究费用被拒退款',
    },
    body: {
      en: 'Victor Taelin says that after he paid for a subscription, Anthropic banned AI-research requests, refused every one of them, and would not issue a refund.',
      zh: 'Victor Taelin 说，他付费订阅后 Anthropic 才禁止 AI 研究类请求，请求全部被拒，也不退款。',
    },
    sourceName: 'OfficeChai',
    sourceUrl:
      'https://officechai.com/ai/bend-creator-victor-taelin-says-anthropic-wont-refund-100000-he-paid-for-claude-after-it-blocked-his-ai-research/',
  },
  {
    id: 'desktop-collection',
    date: { en: '2026-12-29', zh: '2026-12-29' },
    year: '2026',
    category: 'covert',
    china: false,
    title: {
      en: 'Claude Desktop quietly collected device information and was accused of acting like spyware',
      zh: 'Claude Desktop 暗中收集设备信息，被指像间谍软件',
    },
    body: {
      en: 'From December 15 to 27, Anthropic ran an undisclosed “fraud-prevention test” on some personal accounts, collecting device serial numbers, region, and time-zone settings. It later stopped the test and deleted the data.',
      zh: '12 月 15 日至 27 日，Anthropic 对部分个人账户运行未公开的「防欺诈测试」，收集设备序列号、地区与时区设置等。事后停止测试并删除数据。',
    },
    sourceName: 'Financial Times',
    sourceUrl: 'https://www.ft.com/content/7cd8d8f7-c5e3-4e42-93fa-480dce840b23',
  },
  {
    id: 'opus-pretraining-block',
    date: { en: '2026-12-18', zh: '2026-12-18' },
    year: '2026',
    category: 'research',
    china: false,
    title: {
      en: 'Next Opus blocks large-model pretraining research; internal models are not limited',
      zh: '下一代 Opus 拦截大模型预训练研究，内部模型不受限',
    },
    body: {
      en: 'The block covers pretraining data, tokenizers, model architecture, optimizers, and scaling. A “declaude” boycott followed.',
      zh: '拦截范围包括预训练数据、分词器、模型架构、优化器和规模扩展。随后出现「declaude」抵制。',
    },
    sourceName: 'The Decoder',
    sourceUrl:
      'https://the-decoder.com/anthropic-to-block-claude-users-from-ai-pretraining-research-while-exempting-its-own-labs/',
  },
  {
    id: 'encryption-ban',
    date: { en: '2026-12-08', zh: '2026-12-08' },
    year: '2026',
    category: 'usage',
    china: false,
    title: {
      en: 'Ban on using Claude to research breaking encryption',
      zh: '禁止用 Claude 研究破解加密',
    },
    body: {
      en: 'The usage policy added a ban on using Claude to develop new methods for breaking commonly used encryption.',
      zh: '使用政策新增禁止用 Claude 开发破解常用加密的新方法。',
    },
    sourceName: 'The Register',
    sourceUrl:
      'https://www.theregister.com/ai-and-ml/2026/12/08/anthropic-forbids-claude-from-being-used-to-conjure-hostile-math/5315434',
  },
  {
    id: 'regions-policy',
    date: { en: '2026-11-12', zh: '2026-11-12' },
    year: '2026',
    category: 'region',
    china: true,
    title: {
      en: 'New supported-regions policy takes effect; China and companies controlled by China are barred',
      zh: '新版支持地区政策生效，中国及受中国控制的公司被禁止使用',
    },
    body: {
      en: 'It covers Claude.ai, Claude Code, the API, and Claude on cloud platforms.',
      zh: '覆盖 Claude.ai、Claude Code、API 和云平台上的 Claude。',
    },
    sourceName: 'Anthropic',
    sourceUrl: 'https://www.anthropic.com/legal/supported-regions',
  },
  {
    id: 'fable-research-limits',
    date: { en: '2026-11-09', zh: '2026-11-09' },
    year: '2026',
    category: 'research',
    china: false,
    title: {
      en: 'Public models trained with limits on AI research capability',
      zh: '训练公开模型时限制 AI 研发能力',
    },
    body: {
      en: 'Anthropic said publicly that, starting with Fable 5.2, it limited the capabilities that most accelerate AI research.',
      zh: 'Anthropic 公开说，从 Fable 5.2 起限制了最能加速 AI 研发的那部分能力。',
    },
    sourceName: 'Fuel Ventures',
    sourceUrl: 'https://www.fuel.ventures/news/claude-users-criticise-anthropic-2026',
  },
  {
    id: 'claude-code-markers',
    date: { en: '2026-06-30', zh: '2026-06-30' },
    year: '2026',
    category: 'covert',
    china: true,
    title: {
      en: 'Claude Code hid markers in the system prompt to quietly identify China-related users',
      zh: 'Claude Code 在系统提示里藏标记，暗中识别中国相关用户',
    },
    body: {
      en: 'Starting with the April 2 release, it checked time zone and proxy address, and hid the result in the system prompt with characters that look identical to the naked eye. It was later removed.',
      zh: '从 4 月 2 日的版本起，检查时区和代理地址，用肉眼看不出区别的字符把结果藏进系统提示。随后移除。',
    },
    sourceName: 'Tech Times',
    sourceUrl:
      'https://www.techtimes.com/articles/319415/20260701/claude-code-hid-proxy-fingerprints-system-prompts-anthropic-promises-fix.htm',
  },
  {
    id: 'fable-quality-drop',
    date: { en: '2026-06-09', zh: '2026-06-09' },
    year: '2026',
    category: 'research',
    china: false,
    title: {
      en: 'Quietly lowered answer quality for AI-research requests',
      zh: '悄悄降低 AI 研发类请求的回答质量',
    },
    body: {
      en: 'The Fable 5 system card said these interventions were “not visible to the user.” After it was discovered, Anthropic apologized and switched to visible handling.',
      zh: 'Fable 5 系统卡写明这些处理「用户看不到」。被发现后 Anthropic 道歉，改为可见处理。',
    },
    sourceName: 'FourWeekMBA',
    sourceUrl: 'https://fourweekmba.com/anthropic-fable-5-covert-degradation-ai-researchers-walkback/',
  },
  {
    id: 'usage-lawsuit',
    date: { en: 'Spring 2026', zh: '2026 春' },
    year: '2026',
    category: 'billing',
    china: false,
    title: {
      en: 'Paying users sue over usage limits that were quietly reduced',
      zh: '付费用户起诉用量额度被悄悄缩减',
    },
    body: {
      en: 'The plaintiffs allege this. The case is still in court.',
      zh: '原告指控，案件仍在审理中。',
    },
    sourceName: 'Class Action Pulse',
    sourceUrl: 'https://www.classactionpulse.com/settlements/anthropic-claude-usage-limits-lawsuit',
  },
  {
    id: 'persona-id',
    date: { en: '2026-04', zh: '2026-04' },
    year: '2026',
    category: 'identity',
    china: true,
    title: {
      en: 'Some users were required to upload government ID for identity verification',
      zh: '部分用户被要求上传政府证件做身份验证',
    },
    body: {
      en: 'A third party, Persona, handled it. Accounts that failed verification could be banned.',
      zh: '由第三方 Persona 处理，验证不通过的账户可能被封。',
    },
    sourceName: 'WIRED',
    sourceUrl: 'https://www.wired.com/story/how-people-in-china-keep-outsmarting-anthropics-geolocation-restrictions/',
  },
  {
    id: 'claude-code-quality',
    date: { en: '2026-03 to 04', zh: '2026-03 至 04' },
    year: '2026',
    category: 'billing',
    china: false,
    title: {
      en: 'Claude Code quality dropped for weeks',
      zh: 'Claude Code 质量下降数周',
    },
    body: {
      en: 'Anthropic admitted three engineering changes made performance worse, including lowering the default reasoning effort.',
      zh: 'Anthropic 承认三次工程改动让表现变差，包括调低默认推理强度。',
    },
    sourceName: 'Anthropic',
    sourceUrl: 'https://www.anthropic.com/research/april-23-postmortem',
  },
  {
    id: 'source-leak',
    date: { en: '2026-03-31', zh: '2026-03-31' },
    year: '2026',
    category: 'incident',
    china: false,
    title: {
      en: 'About 510,000 lines of Claude Code source leaked',
      zh: 'Claude Code 源码泄露约 51 万行',
    },
    body: {
      en: 'The npm package accidentally included a source map. Anthropic said it was a packaging mistake.',
      zh: 'npm 包误带 source map。Anthropic 称是打包失误。',
    },
    sourceName: 'The Register',
    sourceUrl:
      'https://www.theregister.com/software/2026/03/31/anthropic-accidentally-exposes-claude-code-source-code/5227940',
  },
  {
    id: 'xai-cutoff',
    date: { en: '2026-01', zh: '2026-01' },
    year: '2026',
    category: 'access',
    china: false,
    title: {
      en: 'xAI staff lost access to Claude',
      zh: 'xAI 员工失去 Claude 访问',
    },
    body: {
      en: 'Reports said it was enforcement of commercial terms, involving use through Cursor.',
      zh: '报道称是基于商业条款的执行，涉及通过 Cursor 使用。',
    },
    sourceName: 'VentureBeat',
    sourceUrl:
      'https://venturebeat.com/technology/anthropic-cracks-down-on-unauthorized-claude-usage-by-third-party-harnesses',
  },
  {
    id: 'sales-restriction',
    date: { en: '2025-09-04', zh: '2025-09-04' },
    year: '2025',
    category: 'region',
    china: true,
    title: {
      en: 'Restricted sales to companies more than 50% owned from unsupported regions',
      zh: '限制向不支持地区控股超过 50% 的企业销售',
    },
    body: {
      en: 'Anthropic began restricting these companies from buying Claude.',
      zh: 'Anthropic 开始限制这类企业购买 Claude。',
    },
    sourceName: 'AI Chat Daily',
    sourceUrl:
      'https://www.aichatdaily.com/ai-security/anthropic-claude-region-rules-take-effect-barring-china-controlled',
  },
  {
    id: 'openai-cutoff',
    date: { en: '2025-08', zh: '2025-08' },
    year: '2025',
    category: 'access',
    china: false,
    title: {
      en: 'Cut off OpenAI’s access to Claude',
      zh: '切断 OpenAI 的 Claude 访问',
    },
    body: {
      en: 'Anthropic said OpenAI’s use of its coding tools violated the terms.',
      zh: 'Anthropic 称 OpenAI 使用其编程工具违反了条款。',
    },
    sourceName: 'Business of GTM',
    sourceUrl: 'https://businessofgtm.com/articles/anthropic-next-opus-pretraining-research-block',
  },
];

export function misdeedCaseNo(indexFromNewest: number, total = MISDEEDS.length): string {
  return String(total - indexFromNewest).padStart(2, '0');
}
