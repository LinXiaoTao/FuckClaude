import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { GET, POST, STATS_GET_CACHE_CONTROL } from './stats.ts';

const REDIS_ENV = [
  'KV_REST_API_URL',
  'KV_REST_API_TOKEN',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
] as const;

const savedEnv = new Map<string, string | undefined>();

function clearRedisEnv() {
  for (const key of REDIS_ENV) {
    savedEnv.set(key, process.env[key]);
    delete process.env[key];
  }
}

function restoreRedisEnv() {
  for (const key of REDIS_ENV) {
    const previous = savedEnv.get(key);
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
  savedEnv.clear();
}

describe('STATS_GET_CACHE_CONTROL', () => {
  it('caches GET snapshots at the CDN for 5 minutes with a 10 minute stale window', () => {
    assert.equal(
      STATS_GET_CACHE_CONTROL,
      'public, s-maxage=300, stale-while-revalidate=600',
    );
  });
});

describe('GET /api/stats', () => {
  beforeEach(clearRedisEnv);
  afterEach(restoreRedisEnv);

  it('returns the lengthened CDN cache header and JSON content type', async () => {
    const res = await GET({} as Parameters<typeof GET>[0]);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Cache-Control'), STATS_GET_CACHE_CONTROL);
    assert.equal(res.headers.get('Content-Type'), 'application/json; charset=utf-8');
    const body = (await res.json()) as { enabled: boolean };
    assert.equal(body.enabled, false);
  });
});

describe('POST /api/stats', () => {
  it('keeps write responses uncached', async () => {
    const res = await POST({
      request: new Request('https://fuck-claude.vercel.app/api/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'nope' }),
      }),
    } as Parameters<typeof POST>[0]);
    assert.equal(res.status, 400);
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
    assert.equal(res.headers.get('Content-Type'), 'application/json; charset=utf-8');
  });
});
