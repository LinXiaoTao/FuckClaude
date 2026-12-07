/**
 * Server-side "China user" estimate, reachable over curl / HTTP.
 *
 * The in-browser scan reads OS-level signals (timezone, fonts, Intl locale, …)
 * that a plain HTTP request can't see. This endpoint instead estimates the risk
 * from what Vercel exposes about the request:
 *   - `x-vercel-ip-timezone` — IANA timezone of the requester's IP (the big one)
 *   - `x-vercel-ip-country`   — country of the requester's IP
 *   - `accept-language`       — browser/UA language preferences
 *   - `user-agent`            — OS/vendor guess for the emoji signal
 *
 * Fonts, Intl locale, and WebRTC IP leak are browser-only. The score is
 * computed over the active region's server-measurable weight sum and normalised
 * to 0–100. It reuses the same pure scorers as the client (`signalsFor` +
 * `regionForLang`).
 *
 * Response format:
 *   - default (curl, browser, …)                      → pretty plain-text report
 *       · terminals get ANSI colour, browsers get plain text (`?color=0/1` forces)
 *   - `Accept: application/json` (or `?format=json`)  → JSON
 *   - `?format=text` forces the report even for JSON clients
 *   - `?lang=zh` / `?lang=en` (default: Accept-Language) → localised output
 *
 * Needs the Vercel adapter + on-demand rendering; geo headers are only present
 * on a real Vercel deployment (absent locally / on other hosts).
 */
import type { APIRoute } from 'astro';
import {
  riskBand,
  scoreBrowserForRegion,
  scoreDeviceForRegion,
  scoreEmojiVendor,
  scoreLanguagesForRegion,
  scoreTimezoneForRegion,
  scoreTimezoneOffsetMinutes,
  regionForLang,
  signalsFor,
  isServerMeasurable,
  activeWeightForRegion,
  type RiskBand,
  type SignalId,
  type RegionId,
} from '../../config/signals';
import { REGIONS } from '../../config/regions';
import {
  CHECK_CLI_BROWSER_ONLY,
  CHECK_CLI_COVERAGE,
  CHECK_CLI_FULL,
  CHECK_CLI_GEO,
  CHECK_CLI_HINT_JSON,
  CHECK_CLI_HINT_LANG,
  CHECK_CLI_MEASURED,
  CHECK_CLI_NONE,
  CHECK_CLI_NOTE,
  CHECK_CLI_SCORE,
  CHECK_CLI_SUBTITLE,
  CHECK_CLI_TAGLINE,
  CHECK_JSON_NOTE,
} from '../../i18n/api-messages';
import { localePath } from '../../i18n/locales';
import { localize } from '../../i18n/localize';
import { pickLangFromQueryOrHeader } from '../../i18n/pick-lang';
import { SITE_ORIGIN } from '../../config/site-origin';
import { useTranslations, type Lang } from '../../i18n/ui';

export const prerender = false;

const SITE = SITE_ORIGIN;

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

interface SignalResult {
  id: SignalId;
  name: string;
  weight: number;
  measured: boolean;
  value: string | null;
  score: number | null;
  contribution: number;
}

interface Analysis {
  score: number;
  band: RiskBand;
  measuredWeight: number;
  totalWeight: number;
  rawContribution: number;
  geo: { country: string | null; timezone: string | null };
  signals: SignalResult[];
}

function parseAcceptLanguage(header: string): string[] {
  return header
    .split(',')
    .map((part) => part.split(';')[0].trim())
    .filter(Boolean);
}

/** Minutes east of UTC for an IANA timezone (Asia/Shanghai → 480), or null. */
function tzOffsetEastMinutes(timeZone: string): number | null {
  if (!timeZone) return null;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(new Date());
    const name = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
    const m = name.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 0;
    const sign = m[1] === '-' ? -1 : 1;
    const h = parseInt(m[2] ?? '0', 10);
    const min = parseInt(m[3] ?? '0', 10);
    return sign * (h * 60 + min);
  } catch {
    return null;
  }
}

function fmtOffset(min: number | null): string {
  if (min === null) return 'unknown';
  const sign = min >= 0 ? '+' : '-';
  const h = Math.abs(min) / 60;
  return `UTC${sign}${Number.isInteger(h) ? h : h.toFixed(1)}`;
}

function pickLang(url: URL, acceptLang: string[]): Lang {
  return pickLangFromQueryOrHeader(url.searchParams.get('lang'), acceptLang.join(', '));
}

/**
 * The human-readable report is the default. JSON is opt-in so a bare
 * `curl`/browser hit never dumps raw JSON — only clients that explicitly ask
 * for it (`?format=json`, or `Accept: application/json` from fetch/XHR) get it.
 */
function wantsJson(url: URL, req: Request): boolean {
  const fmt = (url.searchParams.get('format') || '').toLowerCase();
  if (fmt === 'json') return true;
  if (fmt === 'text' || fmt === 'txt') return false;
  return (req.headers.get('accept') || '').toLowerCase().includes('application/json');
}

/**
 * ANSI colour only for terminal clients — a browser hitting the URL would show
 * raw escape codes, so it gets plain text. `?color=0` / `?color=1` force it.
 */
function wantsColor(url: URL, req: Request): boolean {
  const q = (url.searchParams.get('color') || '').toLowerCase();
  if (url.searchParams.has('no-color') || ['0', 'false', 'no', 'off'].includes(q)) return false;
  if (['1', 'true', 'yes', 'on', 'force'].includes(q)) return true;
  const accept = (req.headers.get('accept') || '').toLowerCase();
  if (accept.includes('text/html')) return false;
  const ua = (req.headers.get('user-agent') || '').toLowerCase();
  return !/mozilla|chrome\/|safari\/|firefox\/|edg\//.test(ua);
}

function regionMeasuredValues(
  regionId: RegionId,
  tz: string,
  acceptLang: string[],
  ua: string,
): Partial<Record<SignalId, { value: string; score: number }>> {
  const profile = REGIONS[regionId];
  const offsetEast = tzOffsetEastMinutes(tz);
  const offsetWest = offsetEast === null ? null : -offsetEast;
  const emoji = scoreEmojiVendor(ua);
  const browser = scoreBrowserForRegion(ua, regionId);
  const device = scoreDeviceForRegion(ua, regionId);

  const out: Partial<Record<SignalId, { value: string; score: number }>> = {
    timezone: { value: tz || 'unknown', score: scoreTimezoneForRegion(tz, profile) },
    language: {
      value: acceptLang.join(', ') || 'unknown',
      score: scoreLanguagesForRegion(acceptLang, regionId),
    },
    cnBrowser: { value: browser.name ?? 'none detected', score: browser.score },
    deviceVendor: { value: device.name ?? 'none detected', score: device.score },
    emoji: { value: `${emoji.vendor} style`, score: emoji.score },
  };
  if (profile.weights.timezoneOffset > 0 && offsetWest !== null) {
    out.timezoneOffset = {
      value: fmtOffset(offsetEast),
      score: scoreTimezoneOffsetMinutes(offsetWest, profile),
    };
  }
  return out;
}

function analyze(req: Request, lang: Lang): Analysis {
  const t = useTranslations(lang);
  const regionId = regionForLang(lang);
  const activeSignals = signalsFor(regionId);
  const tz = req.headers.get('x-vercel-ip-timezone') || '';
  const country = req.headers.get('x-vercel-ip-country') || '';
  const acceptLang = parseAcceptLanguage(req.headers.get('accept-language') || '');
  const ua = req.headers.get('user-agent') || '';

  const measuredAll = regionMeasuredValues(regionId, tz, acceptLang, ua);
  const measured: Partial<Record<SignalId, { value: string; score: number }>> = {};
  for (const id of Object.keys(measuredAll) as SignalId[]) {
    const weight = REGIONS[regionId].weights[id];
    if (weight > 0 && isServerMeasurable(id)) {
      measured[id] = measuredAll[id];
    }
  }

  let rawContribution = 0;
  let measuredWeight = 0;
  const totalWeight = activeWeightForRegion(regionId);

  const signals: SignalResult[] = activeSignals.map((s) => {
    const m = measured[s.id];
    if (m) {
      const contribution = Math.round(m.score * s.weight);
      rawContribution += contribution;
      measuredWeight += s.weight;
      return {
        id: s.id,
        name: t(`signal.${s.id}.name`),
        weight: s.weight,
        measured: true,
        value: m.value,
        score: Math.round(m.score * 100) / 100,
        contribution,
      };
    }
    return {
      id: s.id,
      name: t(`signal.${s.id}.name`),
      weight: s.weight,
      measured: false,
      value: null,
      score: null,
      contribution: 0,
    };
  });

  const score = measuredWeight ? Math.round((rawContribution / measuredWeight) * 100) : 0;

  return {
    score,
    band: riskBand(score),
    measuredWeight,
    totalWeight,
    rawContribution,
    geo: { country: country || null, timezone: tz || null },
    signals,
  };
}

function jsonBody(a: Analysis, lang: Lang) {
  const t = useTranslations(lang);
  return {
    app: 'Fuck Claude',
    estimate: true,
    lang,
    score: a.score,
    band: a.band,
    verdict: t(`band.${a.band}.title`),
    message: t(`band.${a.band}.desc`),
    coverage: { measuredWeight: a.measuredWeight, totalWeight: a.totalWeight },
    geo: a.geo,
    signals: a.signals,
    note: localize(CHECK_JSON_NOTE, lang),
    docs: `${SITE.replace(/\/$/, '')}${localePath(lang, '/')}`,
  };
}

function textBody(a: Analysis, lang: Lang, color: boolean): string {
  const t = useTranslations(lang);

  // Minimal ANSI painter — a no-op when colour is disabled (browsers/pipes).
  const paint = (open: string) => (s: string) => (color ? `\x1b[${open}m${s}\x1b[0m` : s);
  const accent = paint('38;5;173'); // Claude's warm orange (#d7875f)
  const dim = paint('38;5;245'); // muted grey
  const bold = paint('1');
  const bandColor = { low: paint('38;5;71'), medium: paint('38;5;178'), high: paint('38;5;167') }[
    a.band
  ];

  const L = {
    subtitle: localize(CHECK_CLI_SUBTITLE, lang),
    tagline: localize(CHECK_CLI_TAGLINE, lang),
    score: localize(CHECK_CLI_SCORE, lang),
    measured: localize(CHECK_CLI_MEASURED, lang),
    browserOnly: localize(CHECK_CLI_BROWSER_ONLY, lang),
    coverage: localize(CHECK_CLI_COVERAGE, lang),
    geo: localize(CHECK_CLI_GEO, lang),
    noteBody: localize(CHECK_CLI_NOTE, lang),
    full: localize(CHECK_CLI_FULL, lang),
    hintJson: localize(CHECK_CLI_HINT_JSON, lang),
    hintLang: localize(CHECK_CLI_HINT_LANG, lang),
    none: localize(CHECK_CLI_NONE, lang),
  };

  const home = `${SITE.replace(/\/$/, '')}${localePath(lang, '/')}`;
  const geoStr = [a.geo.country, a.geo.timezone].filter(Boolean).join(' · ') || L.none;
  const browserOnly =
    a.signals
      .filter((s) => !s.measured)
      .map((s) => s.name)
      .join(' · ') || L.none;
  const measured = a.signals
    .filter((s) => s.measured)
    .sort((x, y) => y.contribution - x.contribution);

  const bar = accent('│');
  const rule = (corner: string) => accent(corner + '─'.repeat(52));
  const badge = bandColor('●');

  const out: string[] = [];
  out.push(rule('╭'));
  out.push(`${bar}  ${accent(bold('Fuck Claude'))}  ${dim(L.subtitle)}`);
  out.push(`${bar}  ${dim(L.tagline)}`);
  out.push(bar);
  out.push(
    `${bar}  ${L.score}  ${bandColor(bold(`${a.score}/100`))}   ${badge} ${bandColor(
      t(`band.${a.band}.title`).toUpperCase(),
    )}`,
  );
  out.push(`${bar}  ${t(`band.${a.band}.desc`)}`);
  out.push(bar);
  out.push(`${bar}  ${dim(L.measured)}`);
  for (const s of measured) {
    const c = (s.contribution > 0 ? `+${s.contribution}` : `${s.contribution}`).padStart(4);
    const mark = s.contribution > 0 ? badge : dim('·');
    out.push(`${bar}    ${mark} ${dim(c)}  ${s.name}${s.value ? dim(` · ${s.value}`) : ''}`);
  }
  out.push(bar);
  out.push(`${bar}  ${dim(L.browserOnly)}`);
  out.push(`${bar}    ${dim(browserOnly)}`);
  out.push(bar);
  out.push(`${bar}  ${dim(`${L.coverage} ${a.measuredWeight}/${a.totalWeight}  ·  ${L.geo} ${geoStr}`)}`);
  out.push(`${bar}  ${dim(L.noteBody)}`);
  out.push(rule('╰'));
  out.push(`   ${accent('→')}  ${L.full}  ${accent(home)}`);
  out.push(`   ${dim(L.hintJson)}`);
  out.push(`   ${dim(L.hintLang)}`);
  out.push('');
  return out.join('\n');
}

export const GET: APIRoute = ({ request, url }) => {
  const acceptLang = parseAcceptLanguage(request.headers.get('accept-language') || '');
  const lang = pickLang(url, acceptLang);
  const analysis = analyze(request, lang);
  const vary = 'Accept, Accept-Language, User-Agent';

  if (!wantsJson(url, request)) {
    return new Response(textBody(analysis, lang, wantsColor(url, request)), {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        Vary: vary,
        ...CORS,
      },
    });
  }

  return new Response(JSON.stringify(jsonBody(analysis, lang), null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      Vary: vary,
      ...CORS,
    },
  });
};

export const OPTIONS: APIRoute = () => new Response(null, { status: 204, headers: CORS });
