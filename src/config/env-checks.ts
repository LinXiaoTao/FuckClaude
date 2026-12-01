/**
 * Unweighted environment checks for the homepage #scan list.
 *
 * These rows report a result and never enter the regional 0–100 score.
 * Keep this module free of DOM and network calls so the decisions can be
 * tested without a browser.
 */

export const ENV_CHECK_IDS = [
  'webdriver',
  'headless-ua',
  'chrome-object',
  'notification-permission',
] as const;

export type EnvCheckId = (typeof ENV_CHECK_IDS)[number];

/** clear = nothing found; hit = the check matched; na = not applicable. */
export type EnvStatus = 'clear' | 'hit' | 'na';

export type EnvRowVerdict = 'low' | 'high' | 'na';

export interface EnvProbe {
  /** navigator.webdriver === true */
  webdriver: boolean;
  userAgent: string;
  /** userAgentData brand strings, without versions. */
  brands: readonly string[];
  /** Chromium / Blink, from the presence of navigator.userAgentData. */
  blink: boolean;
  /** userAgentData.mobile. Ignored when blink is false. */
  mobile: boolean;
  /** 'chrome' in window. */
  hasChromeObject: boolean;
  /** Notification.permission, or null when Notification is missing. */
  notificationPermission: string | null;
  /**
   * Permissions API state for "notifications".
   * null when the query did not answer; that is not a hit.
   */
  permissionsState: string | null;
}

export interface EnvCheckDef {
  id: EnvCheckId;
  icon: string;
}

const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const ICONS: Record<EnvCheckId, string> = {
  webdriver: svg('<path d="M12 3v3"/><rect x="5" y="6" width="14" height="12" rx="2"/><path d="M9 18v2M15 18v2M8 12h.01M12 12h.01M16 12h.01"/>'),
  'headless-ua': svg('<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M8 21h8M9 9h6"/>'),
  'chrome-object': svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M6.8 16.5 10.5 14M17.2 16.5 13.5 14"/>'),
  'notification-permission': svg('<path d="M6 9a6 6 0 0 1 12 0c0 7 2 7 2 7H4s2 0 2-7"/><path d="M10 19a2 2 0 0 0 4 0"/>'),
};

export const ENV_CHECKS: readonly EnvCheckDef[] = ENV_CHECK_IDS.map((id) => ({
  id,
  icon: ICONS[id],
}));

/** Desktop Google Chrome, not Edge, Opera, mobile Chrome, or another engine. */
export function isDesktopChrome(probe: EnvProbe): boolean {
  if (!probe.blink || probe.mobile) return false;
  return probe.brands.some((brand) => brand === 'Google Chrome');
}

export function decideEnvCheck(id: EnvCheckId, probe: EnvProbe): EnvStatus {
  switch (id) {
    case 'webdriver':
      return probe.webdriver === true ? 'hit' : 'clear';
    case 'headless-ua':
      if (probe.userAgent.includes('HeadlessChrome')) return 'hit';
      if (probe.brands.some((brand) => brand.includes('HeadlessChrome'))) return 'hit';
      return 'clear';
    case 'chrome-object':
      if (!isDesktopChrome(probe)) return 'na';
      return probe.hasChromeObject ? 'clear' : 'hit';
    case 'notification-permission':
      if (!probe.blink) return 'na';
      if (probe.permissionsState == null || probe.notificationPermission == null) return 'na';
      if (probe.permissionsState === 'prompt' && probe.notificationPermission === 'denied') {
        return 'hit';
      }
      return 'clear';
    default: {
      const unreachable: never = id;
      return unreachable;
    }
  }
}

/** Row colour. "na" is never the failure colour. */
export function envRowVerdict(status: EnvStatus): EnvRowVerdict {
  if (status === 'hit') return 'high';
  if (status === 'na') return 'na';
  return 'low';
}
