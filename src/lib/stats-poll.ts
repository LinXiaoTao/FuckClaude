/**
 * Client polling for GET /api/stats.
 *
 * The homepage smash/scan counters refresh on a timer while the tab is
 * visible. A visibility return only refetches when the last attempt is at
 * least STATS_POLL_MS old, so tab switching cannot burst the origin.
 */

/** How often a visible homepage tab re-reads GET /api/stats. */
export const STATS_POLL_MS = 300_000;

export function shouldFetchStats(opts: {
  visibilityState: string;
  lastFetchAt: number;
  now: number;
  minIntervalMs?: number;
}): boolean {
  if (opts.visibilityState !== 'visible') return false;
  const minIntervalMs = opts.minIntervalMs ?? STATS_POLL_MS;
  if (opts.lastFetchAt <= 0) return true;
  return opts.now - opts.lastFetchAt >= minIntervalMs;
}
