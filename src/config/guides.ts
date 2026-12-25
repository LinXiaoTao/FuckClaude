/**
 * Single source of truth for guide metadata. Article bodies live in
 * `src/content/guides/` and are registered in `src/content/guidesData.ts`.
 *
 * Reading time is computed from the article body at build time, so there is no
 * `readTime` field to keep in sync.
 */

export type GuideCategory =
  | 'analysis'
  | 'environment'
  | 'account'
  | 'api'
  | 'appeal'
  | 'alternatives'
  | 'detection';

import type { Localized as LocalizedText } from '../i18n/types';

export type { LocalizedText };

export interface GuideSource {
  name: LocalizedText;
  url: string;
}

export interface GuideArticle {
  slug: string;
  category: GuideCategory;
  title: LocalizedText;
  summary: LocalizedText;
  /** English document title. Visible H1 stays `title`. */
  seoTitle?: string;
  /** English meta description. Visible lead stays `summary`. */
  seoDescription?: string;
  /** Chinese document title. Visible H1 stays `title.zh`. */
  seoTitleZh?: string;
  /** Chinese meta description. Visible lead stays `summary.zh`. */
  seoDescriptionZh?: string;
  /** English page-level keywords. */
  seoKeywords?: string;
  /** First publication date, `YYYY-MM-DD`. */
  publishedAt: string;
  /** Last content change: `YYYY-MM-DD`, or `YYYY-MM` when only the month is known. */
  updatedAt: string;
  /**
   * Date (`YYYY-MM-DD`) on which the official facts in the article were last
   * checked against `sources`. Leave unset for community-experience articles.
   */
  verifiedAt?: string;
  /** Curated "read next" slugs, in reading order. */
  related: string[];
  /** Official or primary sources the article relies on. */
  sources?: GuideSource[];
  /** `false` keeps the page reachable but hides it from the hub, home, and related lists. */
  listed?: boolean;
}

export const GUIDE_CATEGORIES: Record<GuideCategory, LocalizedText> = {
  analysis: {
    en: 'Risk Model & Steganography',
    zh: '风控解密与隐写原理',
  },
  environment: {
    en: 'Environment Cleanup & IP Setup',
    zh: '环境纯化与 IP 配置',
  },
  account: {
    en: 'Account & Payment Safety',
    zh: '账号注册与支付避坑',
  },
  api: {
    en: 'Claude Code & API Safety',
    zh: 'Claude Code 与 API 规范',
  },
  appeal: {
    en: 'Account Appeal & Recovery SOP',
    zh: '封号诊断与申诉自救',
  },
  alternatives: {
    en: 'Domestic Models & Failover',
    zh: '平替模型与灾备方案',
  },
  detection: {
    en: 'AI Content Detection & Evasion',
    zh: 'AI 内容检测与规避',
  },
};

/** Display order of category groups on the guides hub. */
export const GUIDE_CATEGORY_ORDER: GuideCategory[] = [
  'account',
  'analysis',
  'environment',
  'api',
  'appeal',
  'alternatives',
  'detection',
];

/** Official pages cited by the guides. Keep these URLs in one place. */
export const OFFICIAL_SOURCES = {
  supportedRegions: {
    name: { en: 'Anthropic: Supported Regions Policy', zh: 'Anthropic：支持地区政策' },
    url: 'https://www.anthropic.com/supported-countries',
  },
  safeguards: {
    name: {
      en: 'Claude Help Center: Safeguards warnings and appeals',
      zh: 'Claude 帮助中心：Safeguards 警告与申诉',
    },
    url: 'https://support.claude.com/en/articles/8241253-safeguards-warnings-and-appeals',
  },
  usagePolicy: {
    name: { en: 'Anthropic: Usage Policy', zh: 'Anthropic：使用政策' },
    url: 'https://www.anthropic.com/legal/aup',
  },
  transparency: {
    name: { en: 'Anthropic: Transparency Hub', zh: 'Anthropic：透明度中心' },
    url: 'https://www.anthropic.com/transparency/system-trust-reporting',
  },
  billingFaq: {
    name: {
      en: 'Claude Help Center: Paid plan billing FAQs',
      zh: 'Claude 帮助中心：付费计划账单常见问题',
    },
    url: 'https://support.claude.com/en/articles/8325618-paid-plan-billing-faqs',
  },
  cardDeclined: {
    name: {
      en: 'Claude Help Center: Why was my card declined?',
      zh: 'Claude 帮助中心：为什么我的银行卡被拒绝？',
    },
    url: 'https://support.claude.com/en/articles/9402418-why-was-my-card-declined',
  },
  rateLimits: {
    name: { en: 'Claude API docs: Rate limits', zh: 'Claude API 文档：速率限制' },
    url: 'https://platform.claude.com/docs/en/api/rate-limits',
  },
  teamBilling: {
    name: {
      en: 'Claude Help Center: Team plan billing FAQs',
      zh: 'Claude 帮助中心：Team 计划账单常见问题',
    },
    url: 'https://support.claude.com/en/articles/12997503-team-plan-billing-faqs',
  },
  pricing: {
    name: { en: 'Claude: Plans & Pricing (FAQ)', zh: 'Claude：套餐与定价（常见问题）' },
    url: 'https://claude.com/pricing',
  },
  invoices: {
    name: {
      en: 'Claude Help Center: Understanding your Pro or Max plan invoices',
      zh: 'Claude 帮助中心：了解 Pro 或 Max 计划的账单',
    },
    url: 'https://support.claude.com/en/articles/16607638-understanding-your-pro-or-max-plan-invoices',
  },
} satisfies Record<string, GuideSource>;

const PUBLISHED = '2026-08-01';
const VERIFIED = '2026-10-08';

export const GUIDES: GuideArticle[] = [
  {
    slug: 'antiban-essentials',
    category: 'account',
    title: {
      en: 'Claude Ban Reasons, Appeals, and a Short Safety Checklist',
      zh: 'Claude 封号原因、申诉路径和检查清单',
    },
    summary: {
      en: 'Official Anthropic ban reasons and appeal routes, plus a short checklist for account and payment consistency, environment hygiene, API rate limits, and usage patterns, with links to the in-depth guides.',
      zh: '先列出官方封禁原因与申诉渠道，再给出简明检查清单：账号与支付信息一致、环境卫生、API 速率限制与使用模式，并链到深度指南。',
    },
    seoTitle: 'How to Avoid Claude Ban: Reasons, Appeals & Checklist (2026)',
    seoDescription:
      'Why Claude accounts get banned and how to avoid suspension. Official Anthropic ban reasons, appeal links, plus a quick IP, payment & browser checklist.',
    seoTitleZh: 'Claude 防封指南：封号原因、申诉路径与检查清单 | Fuck Claude',
    seoDescriptionZh:
      '汇总 Anthropic 官方封号原因与申诉渠道，附账号支付一致性、环境卫生与 API 速率检查清单，助你快速排查封禁风险。',
    seoKeywords:
      'how to avoid claude ban, claude anti ban, claude ban reasons, claude appeal checklist',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    verifiedAt: VERIFIED,
    related: [
      'account-registration-and-payment-antiban',
      'environment-cleanup-and-ip-setup',
      'account-appeal-and-recovery-sop',
    ],
    sources: [
      OFFICIAL_SOURCES.supportedRegions,
      OFFICIAL_SOURCES.safeguards,
      OFFICIAL_SOURCES.usagePolicy,
      OFFICIAL_SOURCES.transparency,
      OFFICIAL_SOURCES.rateLimits,
    ],
  },
  {
    slug: 'claude-steganography-and-risk-model',
    category: 'analysis',
    title: {
      en: 'Claude Code Steganography & Anthropic 4-Layer Risk Model',
      zh: 'Claude Code 隐写暗记原理与 Anthropic 四维风控模型解密',
    },
    summary: {
      en: 'Deep dive into how Claude Code embedded hidden Unicode markers into system prompts and how Anthropic flags accounts based on IP, timezone, BIN, and usage patterns.',
      zh: '深度拆解 Claude Code 如何利用 Unicode 撇号与日期斜杠隐写中国指纹，以及 Anthropic 从 IP、时区、支付卡头到对话频次的全维度风控逻辑。',
    },
    seoTitle: 'Claude Code Steganography & Risk Model Explained',
    seoDescription:
      'How Claude Code embedded hidden Unicode markers in system prompts and how Anthropic flags accounts across IP, timezone, card BIN, and usage patterns.',
    seoTitleZh: 'Claude Code 隐写原理与四维风控模型解密 | Fuck Claude',
    seoDescriptionZh:
      '拆解 Claude Code 的 Unicode 隐写标记机制，解析 Anthropic 从 IP、时区、卡 BIN 到使用频次的风控维度与排查思路。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['ban-case-studies', 'environment-cleanup-and-ip-setup', 'regional-access-strategy'],
  },
  {
    slug: 'environment-cleanup-and-ip-setup',
    category: 'environment',
    title: {
      en: 'OS & Browser Environment Cleanup & Residential IP Guide',
      zh: '操作系统/浏览器环境纯化与原生住宅 IP 配置指南',
    },
    summary: {
      en: 'How to check and align OS and browser timezone, language and font settings, prevent WebRTC/DNS leaks, and keep a consistent browser profile, so you can diagnose why an environment gets flagged.',
      zh: '检查并对齐系统与浏览器的时区、语言和字体设置，防止 WebRTC/DNS 泄漏，保持浏览器 Profile 一致，帮助排查环境为何被标记。',
    },
    seoTitle: 'Claude Environment Cleanup & Residential IP Setup Guide',
    seoDescription:
      'Align OS and browser timezone, language, and font settings, block WebRTC and DNS leaks, and set up a clean residential IP profile for Claude.',
    seoTitleZh: 'Claude 环境纯化与住宅 IP 配置指南 | Fuck Claude',
    seoDescriptionZh:
      '对齐系统与浏览器的时区、语言和字体设置，防护 WebRTC 与 DNS 泄漏，配置稳定的原生住宅 IP 环境并排查风险信号。',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    related: ['vpn-and-proxy-selection', 'browser-configuration-guide', 'device-setup-guide'],
  },
  {
    slug: 'account-registration-and-payment-antiban',
    category: 'account',
    title: {
      en: 'Safe Account Registration, Virtual Card BIN & Payment Risk Avoidance',
      zh: 'Claude 账号注册避坑、虚拟卡 BIN 风险与订阅支付指南',
    },
    summary: {
      en: 'How phone verification works, why some virtual-card BIN types get declined, why the billing address should match the card, and how a failed renewal can affect an account.',
      zh: '了解手机验证机制与 VoIP 号段的问题、部分虚拟卡 BIN 为何容易被拒、账单地址为何应与银行卡一致，以及续费失败对账号的影响。',
    },
    seoTitle: 'Claude Registration, Virtual Card BIN & Payment Guide',
    seoDescription:
      'Avoid Claude signup and billing blocks: VoIP phone checks, declined virtual card BINs, billing address matching, and renewal failure risks explained.',
    seoTitleZh: 'Claude 注册避坑、虚拟卡 BIN 与支付指南 | Fuck Claude',
    seoDescriptionZh:
      '详解 Claude 手机验证与 VoIP 风险、虚拟卡 BIN 被拒原因、账单地址一致性要求及续费失败对账号状态的影响。',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    verifiedAt: VERIFIED,
    related: [
      'payment-methods-comparison',
      'regional-access-strategy',
      'multi-account-management',
    ],
    sources: [
      OFFICIAL_SOURCES.supportedRegions,
      OFFICIAL_SOURCES.billingFaq,
      OFFICIAL_SOURCES.cardDeclined,
    ],
  },
  {
    slug: 'claude-code-and-api-safety',
    category: 'api',
    title: {
      en: 'Claude Code Safe Configuration & Relay API Best Practices',
      zh: 'Claude Code 安全配置与第三方 API 中转平滑降级规范',
    },
    summary: {
      en: 'How to safely set custom ANTHROPIC_BASE_URL, override TZ env variables, choose high-availability API gateways, and preserve prompt caching.',
      zh: '安全配置 ANTHROPIC_BASE_URL 与隐藏主机名，通过 TZ 与环境变量防护，以及如何选择不破坏 Prompt Cache 的优质 API 中转。',
    },
    seoTitle: 'Claude Code Safe Setup & API Relay Best Practices',
    seoDescription:
      'Configure ANTHROPIC_BASE_URL and TZ variables safely, choose reliable Claude API relays, and keep prompt caching intact without breaking workflows.',
    seoTitleZh: 'Claude Code 安全配置与 API 中转规范 | Fuck Claude',
    seoDescriptionZh:
      '安全配置 ANTHROPIC_BASE_URL 与 TZ 环境变量，隐藏主机信息，挑选不破坏 Prompt Cache 的稳定 API 中转方案。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['api-advanced-optimization', 'automation-safety-practices', 'environment-cleanup-and-ip-setup'],
  },
  {
    slug: 'account-appeal-and-recovery-sop',
    category: 'appeal',
    title: {
      en: 'Account Ban Diagnosis & English Appeal SOP',
      zh: 'Claude 封号类型判定与英文申诉自救 SOP',
    },
    summary: {
      en: 'Identify 403 / Refunded / Disabled / organization-hold account statuses, plus a fact-based English appeal email template, data export notes, and refund steps after a ban.',
      zh: '快速区分 IP 拦截、被迫退款、永久禁用与组织被暂停状态，提供基于事实的英文申诉信模板、数据导出说明与封号后的退款流程。',
    },
    seoTitle: 'Claude Ban Appeal Guide, Templates & Recovery SOP',
    seoDescription:
      'Diagnose 403, refunded, disabled, and org-hold Claude bans. Includes a fact-based English appeal email template, data export notes, and refund steps.',
    seoTitleZh: 'Claude 封号类型判定与英文申诉 SOP | Fuck Claude',
    seoDescriptionZh:
      '区分 403 拦截、被迫退款、永久禁用与组织暂停状态，附英文申诉信模板、数据导出说明及封号后退款流程。',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    verifiedAt: VERIFIED,
    related: ['troubleshooting-guide', 'ban-case-studies', 'domestic-and-open-source-alternatives'],
    sources: [OFFICIAL_SOURCES.safeguards, OFFICIAL_SOURCES.transparency],
  },
  {
    slug: 'domestic-and-open-source-alternatives',
    category: 'alternatives',
    title: {
      en: 'Seamless Failover to Domestic AI Models & Local Open-Source Setups',
      zh: '国产顶尖模型平替指引与私有化 Ollama/One-API 降级通道',
    },
    summary: {
      en: 'Complete guide to DeepSeek R1/V3, GLM-4, and Kimi integrations, plus setting up Ollama and One-API as local Claude API drop-in replacements.',
      zh: '无缝对接 DeepSeek R1/V3、GLM-4 与 Kimi，使用 Ollama 和 One-API 搭建本地与私有化 Claude 兼容接口，确保生产研发中断降至零。',
    },
    seoTitle: 'Claude Alternatives: DeepSeek, GLM, Kimi & Ollama Setup',
    seoDescription:
      'Fail over from Claude to DeepSeek R1/V3, GLM-4, and Kimi, or run Ollama and One-API locally as drop-in replacements to keep coding without downtime.',
    seoTitleZh: 'Claude 平替方案：DeepSeek、GLM、Kimi 与 Ollama | Fuck Claude',
    seoDescriptionZh:
      '介绍 DeepSeek R1/V3、GLM-4 与 Kimi 接入方案，并用 Ollama 与 One-API 搭建本地兼容接口实现平滑切换。',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    related: ['claude-code-and-api-safety', 'api-advanced-optimization', 'account-appeal-and-recovery-sop'],
  },
  {
    slug: 'browser-configuration-guide',
    category: 'environment',
    title: {
      en: 'Browser Configuration Guide for Claude Anti-Ban',
      zh: 'Chrome/Firefox/Edge 防封配置实操手册',
    },
    summary: {
      en: 'Practical configuration guide for Chrome, Firefox, and Edge browsers including timezone sync, language settings, WebRTC controls, and essential privacy extensions.',
      zh: '详解 Chrome、Firefox、Edge 三大浏览器的防封配置，包含时区同步、语言设置、WebRTC 禁用、隐私增强扩展等实操步骤。',
    },
    seoTitle: 'Browser Setup for Claude: Chrome, Firefox & Edge Guide',
    seoDescription:
      'Configure Chrome, Firefox, and Edge to prevent environment mismatches: timezone sync, language headers, WebRTC controls, and privacy extensions.',
    seoTitleZh: 'Chrome/Firefox/Edge 防封配置手册 | Fuck Claude',
    seoDescriptionZh:
      '详解三大浏览器的时区同步、语言偏好、WebRTC 防护与常用隐私扩展配置，降低 Claude 环境不一致风险。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['environment-cleanup-and-ip-setup', 'device-setup-guide', 'vpn-and-proxy-selection'],
  },
  {
    slug: 'vpn-and-proxy-selection',
    category: 'environment',
    title: {
      en: 'VPN & Proxy Selection: Residential IP vs Datacenter IP',
      zh: 'VPN 与代理服务选择指南：住宅 IP vs 数据中心 IP',
    },
    summary: {
      en: 'In-depth comparison of residential IPs vs datacenter IPs for Claude access, proxy protocol selection, VPN provider evaluation criteria, and DNS leak prevention.',
      zh: '深度对比住宅 IP 与数据中心 IP 的风险差异，解析代理协议选择标准、VPN 服务商评估维度与 DNS 泄漏防护实操。',
    },
    seoTitle: 'Residential vs Datacenter IP for Claude: VPN & Proxy Guide',
    seoDescription:
      'Compare residential and datacenter IPs for Claude access. Covers proxy protocol choices, VPN evaluation criteria, and DNS leak prevention steps.',
    seoTitleZh: '住宅 IP vs 机房 IP：VPN 与代理选择指南 | Fuck Claude',
    seoDescriptionZh:
      '对比住宅 IP 与数据中心 IP 的风险差异，解析代理协议选择、服务商评估要点与 DNS 泄漏防护实操。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['environment-cleanup-and-ip-setup', 'browser-configuration-guide', 'regional-access-strategy'],
  },
  {
    slug: 'ban-case-studies',
    category: 'analysis',
    title: {
      en: 'Claude Ban Case Studies & Root Cause Analysis',
      zh: 'Claude 封号案例复盘与避坑经验',
    },
    summary: {
      en: 'Unverified ban case write-ups covering timezone mismatches, prepaid-card refunds, API abuse, and account association, with prevention checklists. Root causes are interpretations, not Anthropic findings.',
      zh: '未经独立核实的封号案例复盘，涵盖时区不一致、预付卡退款、API 滥用检测、账号关联连带等场景与规避清单。根因是解读，不是 Anthropic 的结论。',
    },
    seoTitle: 'Claude Ban Case Studies & Common Risk Patterns',
    seoDescription:
      'Community Claude ban case write-ups covering timezone mismatches, prepaid card refunds, API abuse, and account linking, plus practical prevention lists.',
    seoTitleZh: 'Claude 封号案例复盘与常见风控模式 | Fuck Claude',
    seoDescriptionZh:
      '整理社区封号案例复盘，覆盖时区错位、预付卡退款、API 滥用与账号关联场景，并提供对应的预防自查清单。',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    related: ['claude-steganography-and-risk-model', 'account-appeal-and-recovery-sop', 'troubleshooting-guide'],
  },
  {
    slug: 'multi-account-management',
    category: 'account',
    title: {
      en: 'Multi-Account Management Best Practices',
      zh: '多账号管理最佳实践：环境隔离与安全切换',
    },
    summary: {
      en: 'For people who legitimately use more than one account, such as work and personal or team seats: how to keep browser profiles, billing and sign-ins separate, and how to switch between them safely.',
      zh: '面向合规使用多个账号的场景（如工作与个人账号、团队席位）：如何分开浏览器 Profile、账单与登录，以及如何安全切换。',
    },
    seoTitle: 'Managing Multiple Claude Accounts Safely (Profile Isolation)',
    seoDescription:
      'Keep work, personal, and team Claude accounts isolated with separate browser profiles, billing methods, and clean sign-in habits when switching.',
    seoTitleZh: 'Claude 多账号管理：环境隔离与安全切换 | Fuck Claude',
    seoDescriptionZh:
      '面向工作、个人与团队席位等多账号场景，说明如何隔离浏览器配置、支付方式与登录会话，避免串号关联。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['account-registration-and-payment-antiban', 'environment-cleanup-and-ip-setup', 'ban-case-studies'],
  },
  {
    slug: 'api-advanced-optimization',
    category: 'api',
    title: {
      en: 'Advanced Claude API Optimization & Token Management',
      zh: 'Claude API 进阶优化：Token 控制与 Prompt Cache 实战',
    },
    summary: {
      en: 'Advanced techniques for maximizing Prompt Cache efficiency, optimizing token billing, managing long context windows, and implementing robust retry logic.',
      zh: '深度解析 Prompt Cache 最大化利用策略、Token 计费优化技巧、长上下文窗口管理、并发控制与流式输出最佳实践。',
    },
    seoTitle: 'Claude API Optimization: Prompt Cache & Token Tips',
    seoDescription:
      'Cut Claude API costs and latency with Prompt Cache best practices, token budgeting, long-context management, concurrency limits, and safe retry logic.',
    seoTitleZh: 'Claude API 进阶优化：Prompt Cache 与控本 | Fuck Claude',
    seoDescriptionZh:
      '分享 Prompt Cache 命中率提升、Token 计费优化、长上下文管理、并发控制与稳定重试等 API 实战技巧。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['claude-code-and-api-safety', 'automation-safety-practices', 'domestic-and-open-source-alternatives'],
  },
  {
    slug: 'troubleshooting-guide',
    category: 'appeal',
    title: {
      en: 'Claude Troubleshooting & Diagnostic Guide',
      zh: 'Claude 使用故障排查与问题定位手册',
    },
    summary: {
      en: 'Systematic troubleshooting guide for Claude login failures, API call exceptions, payment binding issues, with diagnostic flowcharts and quick fixes.',
      zh: '系统化故障排查手册，涵盖登录失败（403/429/500）、API 调用异常、支付绑卡失败的定位流程与快速解决方案。',
    },
    seoTitle: 'Claude Troubleshooting Guide: 403, 429, Login & Billing',
    seoDescription:
      'Step-by-step fixes for Claude login errors (403/429/500), API failures, and declined card bindings, complete with diagnostic flowcharts.',
    seoTitleZh: 'Claude 故障排查手册：403/429/登录/绑卡 | Fuck Claude',
    seoDescriptionZh:
      '提供 Claude 登录失败（403/429/500）、API 调用异常及支付绑卡报错的定位流程与快速排查方案。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['account-appeal-and-recovery-sop', 'ban-case-studies', 'payment-methods-comparison'],
  },
  {
    slug: 'device-setup-guide',
    category: 'environment',
    title: {
      en: 'Cross-Platform Device Setup for Claude Anti-Ban',
      zh: '跨平台设备防封配置：Mac/Windows/Linux/移动端',
    },
    summary: {
      en: 'Platform-specific anti-ban configuration guides for macOS, Windows, Linux, iOS, and Android including timezone settings, environment variables, and font isolation.',
      zh: '跨平台防封配置实操，覆盖 macOS 时区设置、Windows 注册表配置、Linux 终端环境、iOS/Android 移动端的系统级防护。',
    },
    seoTitle: 'Claude Device Setup: macOS, Windows, Linux & Mobile',
    seoDescription:
      'Configure timezone, locale, env variables, and font isolation on macOS, Windows, Linux, iOS, and Android to avoid Claude environment mismatches.',
    seoTitleZh: '跨平台防封配置：Mac/Windows/Linux/移动端 | Fuck Claude',
    seoDescriptionZh:
      '覆盖 macOS、Windows、Linux 与移动端的时区设置、环境变量与字体隔离实操，降低系统级环境特征不一致风险。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['environment-cleanup-and-ip-setup', 'browser-configuration-guide', 'claude-code-and-api-safety'],
  },
  {
    slug: 'payment-methods-comparison',
    category: 'account',
    title: {
      en: 'Claude Payment Methods, Card Risk & Decline Troubleshooting',
      zh: 'Claude 支付方式、银行卡风险与扣款失败排查',
    },
    summary: {
      en: 'Which payment methods Claude accepts, how card type and billing address affect approval, what the official decline checklist says, and how to avoid unreliable card sellers.',
      zh: 'Claude 接受哪些支付方式，卡类型与账单地址如何影响扣款，官方的扣款失败排查清单，以及如何避开不可靠的卡商。',
    },
    seoTitle: 'Claude Payment Methods & Card Decline Fixes (2026)',
    seoDescription:
      'Which payment methods Claude accepts, why cards get declined, the official Anthropic billing checklist, and how to avoid risky prepaid card sellers.',
    seoTitleZh: 'Claude 支付方式与扣款失败排查指南 | Fuck Claude',
    seoDescriptionZh:
      '汇总 Claude 支持的支付方式、卡类型与账单地址对扣款的影响、官方拒付排查清单及避开不可靠卡商的建议。',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    verifiedAt: VERIFIED,
    related: ['account-registration-and-payment-antiban', 'regional-access-strategy', 'troubleshooting-guide'],
    sources: [
      OFFICIAL_SOURCES.billingFaq,
      OFFICIAL_SOURCES.cardDeclined,
      OFFICIAL_SOURCES.teamBilling,
      OFFICIAL_SOURCES.pricing,
      OFFICIAL_SOURCES.invoices,
    ],
  },
  {
    slug: 'regional-access-strategy',
    category: 'account',
    title: {
      en: 'Regional Access Strategies & Registration Guide',
      zh: 'Claude 全球地区访问策略与注册指引',
    },
    summary: {
      en: 'Region-by-region guide to Claude availability: supported and unsupported regions, registration requirements in supported countries such as the US, UK and Singapore, GDPR considerations, and what to expect when traveling.',
      zh: 'Claude 各地区可用性指南：Anthropic 支持与不支持的地区、在美英新等支持地区注册的要求、欧盟 GDPR 注意事项，以及出差旅行时会遇到的情况。',
    },
    seoTitle: 'Claude Supported Countries, Regional Access & Travel Guide',
    seoDescription:
      'Where Claude is available, registration requirements in supported regions (US, UK, Singapore), GDPR notes, and what to expect when traveling abroad.',
    seoTitleZh: 'Claude 支持地区、访问策略与旅行注册指引 | Fuck Claude',
    seoDescriptionZh:
      '整理 Anthropic 支持与不支持地区、美英新等支持地区的注册要求、GDPR 注意事项及跨国出差旅行时的风控提示。',
    publishedAt: PUBLISHED,
    updatedAt: VERIFIED,
    verifiedAt: VERIFIED,
    related: ['account-registration-and-payment-antiban', 'vpn-and-proxy-selection', 'antiban-essentials'],
    sources: [OFFICIAL_SOURCES.supportedRegions, OFFICIAL_SOURCES.safeguards],
  },
  {
    slug: 'automation-safety-practices',
    category: 'api',
    title: {
      en: 'Safe Automation & Batch API Usage Guidelines',
      zh: 'Claude 自动化与批量调用安全规范',
    },
    summary: {
      en: 'Enterprise-grade automation safety practices including rate limiting, anti-abuse detection avoidance, multi-account load balancing, and compliance audit logging.',
      zh: '企业级自动化安全规范，涵盖批量调用频率控制、反滥用检测规避、多账号轮询负载均衡架构、审计日志与合规性自查。',
    },
    seoTitle: 'Claude API Automation Safety & Rate Limit Guidelines',
    seoDescription:
      'Best practices for batch Claude API automation: rate limiting, abuse-detection safeguards, multi-key load balancing, and audit logging setups.',
    seoTitleZh: 'Claude 自动化与批量调用安全规范 | Fuck Claude',
    seoDescriptionZh:
      '覆盖批量调用频率控制、反滥用检测防护、多账号负载均衡与审计日志等企业级 Claude API 自动化安全实践。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    related: ['claude-code-and-api-safety', 'api-advanced-optimization', 'ban-case-studies'],
  },
  {
    slug: 'claude-ai-content-watermarking',
    category: 'detection',
    title: {
      en: 'Claude AI Content Watermarking: Detection & Removal Guide',
      zh: 'Claude AI 内容水印：检测与去除完全指南',
    },
    summary: {
      en: "Complete guide to Claude's embedded text watermarks and C2PA metadata, detection methods, removal techniques including paraphrasing, translation, and metadata stripping, plus legal considerations.",
      zh: '深度解析 Claude 嵌入式文本水印与 C2PA 元数据机制、检测方法、移除技术（改写、翻译、元数据剥离），以及法律与道德考量完全指南。',
    },
    seoTitle: 'Claude AI Content Watermarking & C2PA Metadata Guide',
    seoDescription:
      'Learn how Claude text watermarks and C2PA metadata work, how detection tools spot them, common editing methods, and key legal considerations.',
    seoTitleZh: 'Claude AI 内容水印与 C2PA 元数据指南 | Fuck Claude',
    seoDescriptionZh:
      '解析 Claude 嵌入式文本水印与 C2PA 元数据机制、常见检测方式、文本处理思路及相关的法律与合规提醒。',
    publishedAt: PUBLISHED,
    updatedAt: '2026-08',
    listed: false,
    related: ['claude-steganography-and-risk-model', 'antiban-essentials'],
  },
];

export const LISTED_GUIDES: GuideArticle[] = GUIDES.filter((guide) => guide.listed !== false);

export function getGuide(slug: string): GuideArticle | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

/** Curated related guides; unlisted guides are never recommended. */
export function getRelatedGuides(guide: GuideArticle): GuideArticle[] {
  return guide.related
    .map((slug) => LISTED_GUIDES.find((candidate) => candidate.slug === slug))
    .filter((candidate): candidate is GuideArticle => candidate !== undefined);
}

/** `YYYY-MM` becomes the first day of that month so structured data stays a valid date. */
export function toIsoDate(value: string): string {
  return /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;
}
