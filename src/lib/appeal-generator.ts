/**
 * Pure client-side Claude appeal copy generator and pre-submission self-check.
 * No DOM, no network. Generated appeal text is always English.
 */

export const APPEAL_REASONS = [
  'unusual_activity',
  'usage_policy',
  'unsupported_region',
  'kyc',
  'organization',
  'unsure',
] as const;

export type AppealReason = (typeof APPEAL_REASONS)[number];

export const APPEAL_SURFACES = ['web', 'desktop', 'mobile', 'claude_code', 'api'] as const;
export type AppealSurface = (typeof APPEAL_SURFACES)[number];

export const APPEAL_PLANS = ['free', 'pro', 'max', 'team', 'enterprise'] as const;
export type AppealPlan = (typeof APPEAL_PLANS)[number];

export const VARIANT_COUNT = 4;

export const BOX1_CHAR_WARN = 1000;
export const BOX1_WORD_WARN = 160;
export const BOX2_CHAR_WARN = 1600;
export const BOX2_WORD_WARN = 260;

export const HIGH_RISK_KEYWORDS = [
  'VPN',
  'VPNs',
  'proxy',
  'proxies',
  '节点',
  '梯子',
  'other account',
  'another account',
  'new account',
  '小号',
  '多号',
  'shared',
  'sharing',
  '合租',
  '拼车',
] as const;

export interface AppealFacts {
  reason: AppealReason | '';
  noticeText: string;
  suspensionDate: string;
  useCases: string[];
  surfaces: AppealSurface[];
  plan: AppealPlan | '';
  usageDuration: string;
  lastNormalAction: string;
  personalUseOnly: boolean;
  kycDate: string;
  billingNote: string;
  /** User-supplied location facts. Never invented by the generator. */
  locationClarification: string;
  wasTraveling: boolean;
  travelNote: string;
}

export interface AppealOutput {
  box1: string;
  box2: string;
  variantIndex: number;
}

export type CheckSeverity = 'error' | 'warning';

export interface SelfCheckIssue {
  id: string;
  severity: CheckSeverity;
  /** UI key for the localized explanation. */
  messageKey: string;
  detail?: string;
}

export interface BoxStats {
  chars: number;
  words: number;
  overLimit: boolean;
}

export interface SelfCheckResult {
  issues: SelfCheckIssue[];
  box1: BoxStats;
  box2: BoxStats;
  keywords: string[];
}

const SURFACE_EN: Record<AppealSurface, string> = {
  web: 'the Claude website',
  desktop: 'the desktop app',
  mobile: 'the mobile app',
  claude_code: 'Claude Code',
  api: 'the API',
};

const PLAN_EN: Record<AppealPlan, string> = {
  free: 'Free',
  pro: 'Pro',
  max: 'Max',
  team: 'Team',
  enterprise: 'Enterprise',
};

const PLACEHOLDER_PATTERNS: RegExp[] = [
  /\[[^\]\n]{0,80}\]/,
  /\{\{[^}\n]{0,80}\}\}/,
  /\bTODO\b/i,
  /\bXXX+\b/i,
];

export function emptyFacts(): AppealFacts {
  return {
    reason: '',
    noticeText: '',
    suspensionDate: '',
    useCases: ['', '', ''],
    surfaces: [],
    plan: '',
    usageDuration: '',
    lastNormalAction: '',
    personalUseOnly: false,
    kycDate: '',
    billingNote: '',
    locationClarification: '',
    wasTraveling: false,
    travelNote: '',
  };
}

export function normalizeVariant(index: number): number {
  if (!Number.isFinite(index)) return 0;
  const n = Math.trunc(index);
  return ((n % VARIANT_COUNT) + VARIANT_COUNT) % VARIANT_COUNT;
}

export function nextVariant(current: number): number {
  return normalizeVariant(current + 1);
}

function trim(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function filledUseCases(facts: AppealFacts): string[] {
  return facts.useCases.map(trim).filter(Boolean);
}

function joinList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function excerpt(text: string, max = 280): string {
  const value = trim(text);
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

function pick<T>(variants: readonly T[], index: number): T {
  return variants[normalizeVariant(index)];
}

function surfacePhrase(facts: AppealFacts): string {
  return joinList(facts.surfaces.map((id) => SURFACE_EN[id]));
}

function planPhrase(facts: AppealFacts): string {
  return facts.plan ? PLAN_EN[facts.plan] : '';
}

function box1Intro(facts: AppealFacts, v: number): string {
  const cases = filledUseCases(facts);
  const listed = joinList(cases);
  if (!listed) {
    return pick(
      [
        'I use this Claude account for my own work.',
        'This account is for my personal use.',
        'I keep this account for my own day-to-day work.',
        'I use Claude on this account myself.',
      ],
      v,
    );
  }
  return pick(
    [
      `I use this Claude account for ${listed}.`,
      `On this account I mainly use Claude for ${listed}.`,
      `My day-to-day use of this account is ${listed}.`,
      `I rely on this account for ${listed}.`,
    ],
    v,
  );
}

function box1Surfaces(facts: AppealFacts, v: number): string {
  const surfaces = surfacePhrase(facts);
  const plan = planPhrase(facts);
  const duration = trim(facts.usageDuration);
  const parts: string[] = [];
  if (surfaces) {
    parts.push(
      pick(
        [
          `I access it through ${surfaces}.`,
          `I have been using ${surfaces}.`,
          `My usage is through ${surfaces}.`,
          `I work in ${surfaces}.`,
        ],
        v,
      ),
    );
  }
  if (plan && duration) {
    parts.push(
      pick(
        [
          `I am on the ${plan} plan and have used the account for about ${duration}.`,
          `The account is on ${plan}, and I have used it for about ${duration}.`,
          `I subscribe to ${plan} and have used Claude for about ${duration}.`,
          `My plan is ${plan}. I have used the account for about ${duration}.`,
        ],
        v,
      ),
    );
  } else if (plan) {
    parts.push(
      pick(
        [
          `I am on the ${plan} plan.`,
          `The account is on ${plan}.`,
          `I subscribe to ${plan}.`,
          `My plan is ${plan}.`,
        ],
        v,
      ),
    );
  } else if (duration) {
    parts.push(
      pick(
        [
          `I have used the account for about ${duration}.`,
          `I have been using it for about ${duration}.`,
          `My usage goes back about ${duration}.`,
          `I have had the account for about ${duration}.`,
        ],
        v,
      ),
    );
  }
  return parts.join(' ');
}

function box1Personal(facts: AppealFacts, v: number): string {
  if (!facts.personalUseOnly) return '';
  return pick(
    [
      'Only I use this account. I do not give anyone else access.',
      'This is a personal account that I use myself.',
      'I am the sole user of this account.',
      'I keep this account for my own use.',
    ],
    v,
  );
}

function reasonParagraph(facts: AppealFacts, v: number): string {
  const reason = facts.reason;
  if (reason === 'unusual_activity') {
    return pick(
      [
        'I received a notice about unusual activity. I believe this may be a risk-control false positive, and I am asking for a review.',
        'The suspension mentioned unusual or suspicious signals. My use of the account has been ordinary, and I would like the decision reviewed.',
        'I was told the account was restricted for unusual activity. I am asking the Safeguards team to look at the account again.',
        'The notice referred to unusual activity. I am requesting a review because I do not believe my use matches that description.',
      ],
      v,
    );
  }
  if (reason === 'usage_policy') {
    return pick(
      [
        'I received a notice about the Usage Policy. I believe this may be a false positive, and I am asking for a review.',
        'The suspension cited the Usage Policy. I am requesting a review of that decision.',
        'I was told the account was restricted under the Usage Policy. I would like the Safeguards team to look at the facts of my use.',
        'The notice referred to a Usage Policy issue. I am asking for a review because I believe the restriction may be a mistake.',
      ],
      v,
    );
  }
  if (reason === 'unsupported_region') {
    return pick(
      [
        'I received a notice related to location or supported regions. I am asking for a review of the suspension.',
        'The notice referred to an unsupported location. I am requesting a review and will only add location facts that I enter myself.',
        'I was told the account was restricted because of location. I am asking the Safeguards team to review the account.',
        'The suspension mentioned supported regions. I am requesting a review of that decision.',
      ],
      v,
    );
  }
  if (reason === 'kyc') {
    return pick(
      [
        'The account was suspended after identity verification. I am asking for a review of that decision.',
        'I completed identity verification, and the account was then suspended. I am requesting a review.',
        'The restriction followed a KYC or identity check. I would like the Safeguards team to look at the account again.',
        'I was asked to verify my identity, and the account was suspended afterwards. I am asking for a review.',
      ],
      v,
    );
  }
  if (reason === 'organization') {
    return pick(
      [
        'An organization I belong to was paused. I am asking for a review of that hold.',
        'The notice concerned an organization on hold, not only my personal account. I am requesting a review.',
        'I was told an organization associated with my account was paused for unusual activity. I am asking for a review.',
        'The restriction is tied to an organization hold. I am requesting that the Safeguards team look at it again.',
      ],
      v,
    );
  }
  return pick(
    [
      'I was not given a specific reason for the suspension. I am asking for a review and for any detail you can share.',
      'The notice did not name a clear reason. I am requesting a review of the account.',
      'I do not know the exact cause of the restriction. I would like the Safeguards team to review the account.',
      'No specific reason was provided. I am asking for a review and for clarification if possible.',
    ],
    v,
  );
}

function dateAndNotice(facts: AppealFacts, v: number): string {
  const date = trim(facts.suspensionDate);
  const notice = excerpt(facts.noticeText);
  if (!date && !notice) return '';
  if (date && notice) {
    return pick(
      [
        `The account was suspended on ${date}. The notice said: "${notice}"`,
        `I lost access on ${date}. The notice I received read: "${notice}"`,
        `Suspension date: ${date}. Notice text: "${notice}"`,
        `This happened on ${date}. The message I saw was: "${notice}"`,
      ],
      v,
    );
  }
  if (date) {
    return pick(
      [
        `The account was suspended on ${date}.`,
        `I lost access on ${date}.`,
        `Suspension date: ${date}.`,
        `This happened on ${date}.`,
      ],
      v,
    );
  }
  return pick(
    [
      `The notice said: "${notice}"`,
      `The notice I received read: "${notice}"`,
      `Notice text: "${notice}"`,
      `The message I saw was: "${notice}"`,
    ],
    v,
  );
}

function lastActionParagraph(facts: AppealFacts, v: number): string {
  const action = trim(facts.lastNormalAction);
  if (!action) return '';
  return pick(
    [
      `The last ordinary thing I did before the suspension was: ${action}.`,
      `Before access stopped, I was ${action}.`,
      `My last normal action on the account was: ${action}.`,
      `Immediately before the suspension I was ${action}.`,
    ],
    v,
  );
}

function kycParagraph(facts: AppealFacts, v: number): string {
  if (facts.reason !== 'kyc') return '';
  const date = trim(facts.kycDate);
  if (!date) return '';
  return pick(
    [
      `I completed identity verification on ${date}.`,
      `The identity check was finished on ${date}.`,
      `KYC was completed on ${date}.`,
      `I submitted identity verification on ${date}.`,
    ],
    v,
  );
}

function billingParagraph(facts: AppealFacts, v: number): string {
  const note = trim(facts.billingNote);
  if (!note) return '';
  return pick(
    [
      `Payment note: ${note}.`,
      `About billing: ${note}.`,
      `On payment: ${note}.`,
      `Billing detail: ${note}.`,
    ],
    v,
  );
}

/**
 * Location text is included only when the user typed it.
 * The generator never invents a country, city, or "supported region" claim.
 */
function locationParagraph(facts: AppealFacts, v: number): string {
  if (facts.reason !== 'unsupported_region') return '';
  const clarification = trim(facts.locationClarification);
  const travel = facts.wasTraveling ? trim(facts.travelNote) : '';
  const parts: string[] = [];
  if (clarification) {
    parts.push(
      pick(
        [
          `Regarding location, the facts I can state are: ${clarification}`,
          `Location details I am providing: ${clarification}`,
          `On location: ${clarification}`,
          `The location facts I can confirm: ${clarification}`,
        ],
        v,
      ),
    );
  }
  if (travel) {
    parts.push(
      pick(
        [
          `Travel note: ${travel}`,
          `I was traveling, and these are the facts: ${travel}`,
          `About travel: ${travel}`,
          `Travel details I can confirm: ${travel}`,
        ],
        v,
      ),
    );
  }
  return parts.join(' ');
}

function closing(v: number): string {
  return pick(
    [
      'Please review the account and let me know if you need any further factual detail.',
      'I would be grateful if you could review this suspension. I can provide more facts if needed.',
      'Please take another look at the account. I am happy to answer follow-up questions.',
      'I am requesting a review and can supply any additional facts you need.',
    ],
    v,
  );
}

function orgHint(facts: AppealFacts, v: number): string {
  if (facts.reason !== 'organization') return '';
  return pick(
    [
      'If the restricted-account screen lists the organization, I will also use Request a review there.',
      'I understand an organization hold can also be reviewed from the restricted-account screen.',
      'I will use Request a review on the paused organization if that option is shown.',
      'If the organization is listed on the restricted-account page, I will request a review there as well.',
    ],
    v,
  );
}

function joinParagraphs(parts: string[]): string {
  return parts.map(trim).filter(Boolean).join('\n\n');
}

export function generateAppeal(facts: AppealFacts, variantIndex = 0): AppealOutput {
  const v = normalizeVariant(variantIndex);
  const box1 = joinParagraphs([box1Intro(facts, v), box1Surfaces(facts, v), box1Personal(facts, v)]);
  const box2 = joinParagraphs([
    reasonParagraph(facts, v),
    dateAndNotice(facts, v),
    lastActionParagraph(facts, v),
    kycParagraph(facts, v),
    billingParagraph(facts, v),
    locationParagraph(facts, v),
    orgHint(facts, v),
    closing(v),
  ]);
  return { box1, box2, variantIndex: v };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function boxStats(text: string, charWarn: number, wordWarn: number): BoxStats {
  const chars = text.length;
  const words = countWords(text);
  return { chars, words, overLimit: chars > charWarn || words > wordWarn };
}

export function findPlaceholders(text: string): boolean {
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(text));
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function findHighRiskKeywords(text: string): string[] {
  const found: string[] = [];
  const haystack = text;
  for (const keyword of HIGH_RISK_KEYWORDS) {
    const isCjk = /[^\u0000-\u007f]/.test(keyword);
    const pattern = isCjk
      ? new RegExp(escapeRegExp(keyword), 'i')
      : new RegExp(`\\b${escapeRegExp(keyword)}\\b`, 'i');
    if (pattern.test(haystack) && !found.includes(keyword)) {
      found.push(keyword);
    }
  }
  return found;
}

export function collectUserText(facts: AppealFacts): string {
  return [
    facts.noticeText,
    facts.suspensionDate,
    ...facts.useCases,
    facts.usageDuration,
    facts.lastNormalAction,
    facts.kycDate,
    facts.billingNote,
    facts.locationClarification,
    facts.travelNote,
  ].join('\n');
}

function looksNonEnglish(text: string): boolean {
  return /[\u3400-\u9fff\u0400-\u04ff\u0600-\u06ff\u0750-\u077f\u1000-\u109f]/.test(text);
}

export function runSelfCheck(facts: AppealFacts, output: AppealOutput): SelfCheckResult {
  const issues: SelfCheckIssue[] = [];
  const userText = collectUserText(facts);
  const combined = `${userText}\n${output.box1}\n${output.box2}`;

  if (findPlaceholders(combined)) {
    issues.push({
      id: 'placeholder',
      severity: 'error',
      messageKey: 'appeal.check.placeholder',
    });
  }

  if (filledUseCases(facts).length < 2) {
    issues.push({
      id: 'use-cases',
      severity: 'error',
      messageKey: 'appeal.check.useCases',
    });
  }

  if (!trim(facts.suspensionDate)) {
    issues.push({
      id: 'date',
      severity: 'error',
      messageKey: 'appeal.check.date',
    });
  }

  if (!trim(facts.lastNormalAction)) {
    issues.push({
      id: 'last-action',
      severity: 'error',
      messageKey: 'appeal.check.lastAction',
    });
  }

  if (!facts.personalUseOnly) {
    issues.push({
      id: 'personal',
      severity: 'warning',
      messageKey: 'appeal.check.personal',
    });
  }

  if (!facts.reason) {
    issues.push({
      id: 'reason',
      severity: 'error',
      messageKey: 'appeal.check.reason',
    });
  }

  const keywords = findHighRiskKeywords(combined);
  if (keywords.length > 0) {
    issues.push({
      id: 'keywords',
      severity: 'warning',
      messageKey: 'appeal.check.keyword',
      detail: keywords.join(', '),
    });
  }

  const box1 = boxStats(output.box1, BOX1_CHAR_WARN, BOX1_WORD_WARN);
  const box2 = boxStats(output.box2, BOX2_CHAR_WARN, BOX2_WORD_WARN);
  if (box1.overLimit || box2.overLimit) {
    issues.push({
      id: 'length',
      severity: 'warning',
      messageKey: 'appeal.check.length',
    });
  }

  if (looksNonEnglish(`${filledUseCases(facts).join(' ')} ${facts.lastNormalAction} ${facts.billingNote}`)) {
    issues.push({
      id: 'non-english',
      severity: 'warning',
      messageKey: 'appeal.check.nonEnglish',
    });
  }

  if (facts.reason === 'unsupported_region') {
    issues.push({
      id: 'region-honesty',
      severity: 'warning',
      messageKey: 'appeal.check.regionHonesty',
    });
  }

  return { issues, box1, box2, keywords };
}

/** True when generated copy contains a location claim the user did not type. */
export function outputInventsLocation(facts: AppealFacts, output: AppealOutput): boolean {
  const userLocation = `${trim(facts.locationClarification)} ${
    facts.wasTraveling ? trim(facts.travelNote) : ''
  }`
    .trim()
    .toLowerCase();
  const generated = `${output.box1}\n${output.box2}`;
  const inventedPatterns = [
    /\bI live in\b/i,
    /\bI am located in\b/i,
    /\bI currently reside\b/i,
    /\bUnited States\b/i,
    /\bUnited Kingdom\b/i,
    /\bSingapore\b/i,
  ];
  for (const pattern of inventedPatterns) {
    const match = generated.match(pattern)?.[0];
    if (match && !userLocation.includes(match.toLowerCase())) return true;
  }
  return false;
}
