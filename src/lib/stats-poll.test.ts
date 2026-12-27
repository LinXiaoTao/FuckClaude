import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { STATS_POLL_MS, shouldFetchStats } from './stats-poll.ts';

describe('STATS_POLL_MS', () => {
  it('polls GET /api/stats every 5 minutes while the tab is visible', () => {
    assert.equal(STATS_POLL_MS, 300_000);
  });
});

describe('shouldFetchStats', () => {
  const now = 1_000_000;

  it('skips hidden tabs even when the last fetch is stale', () => {
    assert.equal(
      shouldFetchStats({
        visibilityState: 'hidden',
        lastFetchAt: now - STATS_POLL_MS,
        now,
      }),
      false,
    );
  });

  it('allows the first visible fetch when nothing has been requested yet', () => {
    assert.equal(
      shouldFetchStats({
        visibilityState: 'visible',
        lastFetchAt: 0,
        now,
      }),
      true,
    );
  });

  it('skips a visibility return when a recent fetch already happened', () => {
    assert.equal(
      shouldFetchStats({
        visibilityState: 'visible',
        lastFetchAt: now - 1_000,
        now,
      }),
      false,
    );
    assert.equal(
      shouldFetchStats({
        visibilityState: 'visible',
        lastFetchAt: now - (STATS_POLL_MS - 1),
        now,
      }),
      false,
    );
  });

  it('allows a visible refresh once the poll interval has elapsed', () => {
    assert.equal(
      shouldFetchStats({
        visibilityState: 'visible',
        lastFetchAt: now - STATS_POLL_MS,
        now,
      }),
      true,
    );
  });
});
