// What a `StaleBadge` says, decided without the DOM or a timer, so the boundary is tested in Node.

import { toTimestamp, type DateTimeValue } from '../data/time';

export type Freshness = 'fresh' | 'stale' | 'never';

/**
 * `never` for `since: null` (the source never answered), whatever `staleAfter`. With `staleAfter`
 * set, `fresh` up to and including `since + staleAfter`, `stale` one millisecond later. Without
 * it, `stale`: the host decided. A `since` that does not parse is `stale`, never `never`.
 */
export const freshnessOf = (
  since: DateTimeValue | null,
  staleAfter: number | undefined,
  now: number
): Freshness => {
  if (since === null) return 'never';
  if (staleAfter === undefined) return 'stale';
  const at = toTimestamp(since);
  return Number.isFinite(at) && now - at <= staleAfter ? 'fresh' : 'stale';
};
