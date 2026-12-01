#!/usr/bin/env node
/**
 * Decision checks for the unweighted environment rows. Run: npm run env:check
 */
import { loadTsModule } from './i18n-sources.mjs';

const { ENV_CHECK_IDS, decideEnvCheck, envRowVerdict, isDesktopChrome } = await loadTsModule(
  'src/config/env-checks.ts',
);
const { ui } = await loadTsModule('src/i18n/ui.ts');

let failed = 0;
function fail(msg) {
  failed += 1;
  console.error(`FAIL: ${msg}`);
}
function ok(msg) {
  console.log(`ok: ${msg}`);
}
function eq(actual, expected, msg) {
  if (actual !== expected) fail(`${msg}: got ${actual}, expected ${expected}`);
}

const base = {
  webdriver: false,
  userAgent: 'Mozilla/5.0',
  brands: [],
  blink: false,
  mobile: false,
  hasChromeObject: false,
  notificationPermission: null,
  permissionsState: null,
};

eq(decideEnvCheck('webdriver', { ...base, webdriver: true }), 'hit', 'webdriver true');
eq(decideEnvCheck('webdriver', base), 'clear', 'webdriver false');
eq(decideEnvCheck('webdriver', { ...base, webdriver: false }), 'clear', 'webdriver explicit false');

eq(
  decideEnvCheck('headless-ua', { ...base, userAgent: 'Mozilla/5.0 HeadlessChrome/120.0.0.0' }),
  'hit',
  'headless in UA',
);
eq(
  decideEnvCheck('headless-ua', { ...base, brands: ['Chromium', 'HeadlessChrome'] }),
  'hit',
  'headless in brands',
);
eq(
  decideEnvCheck('headless-ua', { ...base, userAgent: 'Mozilla/5.0 Chrome/120.0.0.0' }),
  'clear',
  'ordinary Chrome UA',
);
eq(
  decideEnvCheck('headless-ua', { ...base, userAgent: 'headlesschrome' }),
  'clear',
  'lowercase token is not HeadlessChrome',
);

const desktopChrome = {
  ...base,
  blink: true,
  mobile: false,
  brands: ['Google Chrome', 'Chromium'],
  hasChromeObject: true,
};
eq(isDesktopChrome(desktopChrome), true, 'desktop Chrome');
eq(decideEnvCheck('chrome-object', desktopChrome), 'clear', 'desktop Chrome with chrome object');
eq(
  decideEnvCheck('chrome-object', { ...desktopChrome, hasChromeObject: false }),
  'hit',
  'desktop Chrome missing chrome object',
);
eq(
  decideEnvCheck('chrome-object', { ...desktopChrome, mobile: true, hasChromeObject: false }),
  'na',
  'mobile Chrome is not a failure',
);
eq(
  decideEnvCheck('chrome-object', {
    ...base,
    blink: true,
    brands: ['Microsoft Edge', 'Chromium'],
    hasChromeObject: false,
  }),
  'na',
  'Edge is not desktop Chrome',
);
eq(decideEnvCheck('chrome-object', { ...base, hasChromeObject: false }), 'na', 'Firefox is na');
eq(
  decideEnvCheck('chrome-object', {
    ...base,
    userAgent: 'Mozilla/5.0 Safari/605.1.15',
    hasChromeObject: false,
  }),
  'na',
  'Safari is na',
);

const blink = { ...base, blink: true };
eq(
  decideEnvCheck('notification-permission', {
    ...blink,
    permissionsState: 'prompt',
    notificationPermission: 'denied',
  }),
  'hit',
  'prompt and denied',
);
eq(
  decideEnvCheck('notification-permission', {
    ...blink,
    permissionsState: 'denied',
    notificationPermission: 'denied',
  }),
  'clear',
  'user denied notifications alone',
);
eq(
  decideEnvCheck('notification-permission', {
    ...blink,
    permissionsState: 'prompt',
    notificationPermission: 'default',
  }),
  'clear',
  'ordinary prompt',
);
eq(
  decideEnvCheck('notification-permission', {
    ...blink,
    permissionsState: null,
    notificationPermission: 'denied',
  }),
  'na',
  'missing permissions query is not a hit',
);
eq(decideEnvCheck('notification-permission', base), 'na', 'non-Blink notification is na');
eq(
  decideEnvCheck('notification-permission', {
    ...base,
    permissionsState: 'prompt',
    notificationPermission: 'denied',
  }),
  'na',
  'Firefox with the same pair is still na',
);

eq(envRowVerdict('hit'), 'high', 'hit colour');
eq(envRowVerdict('clear'), 'low', 'clear colour');
eq(envRowVerdict('na'), 'na', 'na is not a failure colour');

const locales = ['en', 'zh'];
for (const id of ENV_CHECK_IDS) {
  for (const lang of locales) {
    for (const suffix of ['name', 'desc']) {
      const key = `env.${id}.${suffix}`;
      if (!ui[lang][key]) fail(`${lang} missing ${key}`);
    }
  }
}
for (const key of ['env.badge', 'env.note', 'env.clear', 'env.hit', 'env.na']) {
  if (!ui.en[key] || !ui.zh[key]) fail(`missing ${key}`);
}

if (failed) {
  console.error(`${failed} failure(s)`);
  process.exit(1);
}
ok(`${ENV_CHECK_IDS.length} checks, score stays out of these decisions`);
