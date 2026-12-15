import { clsx } from 'clsx';
import { useEffect, useState } from 'react';
import { RelativeTime } from '../data/RelativeTime';
import { MAX_TIMEOUT, toTimestamp, type DateTimeValue } from '../data/time';
import { useLabels } from '../labels/labelsContext';
import { freshnessOf } from './freshness';
import { STALE_BADGE_LABELS, type StaleBadgeLabels } from './labels';

export type StaleBadgeProps = {
  /** When the last data came in. `null`: the source never answered. */
  since: DateTimeValue | null;
  /**
   * After how long the data is stale, in ms. Set: the badge says "fresh" until
   * `since + staleAfter`, "stale" after, on one timer. Unset: "stale", the host having decided.
   */
  staleAfter?: number;
  /** Freezes the badge at this moment, with no timer. For stories and tests. */
  now?: Date | number;
  /** IANA zone of the full time in the tooltip. Default: the browser's zone. */
  timeZone?: string;
  /** Shows the full time of the data in a tooltip, as `RelativeTime`'s `tooltip`. Default `false`. */
  tooltip?: boolean;
  /** The text it writes, over `LabelsProvider`'s `staleBadge` and the English defaults. */
  labels?: Partial<StaleBadgeLabels>;
  className?: string;
};

const NEUTRAL = 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300';
const AMBER = 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';

/**
 * The mark of data that may have stopped coming in. Three states: "Updated 12 seconds ago"
 * (fresh), "Stale · 4 minutes ago" (amber) and "No data yet" (`since: null`). The words carry the
 * state; the color only repeats it. The components that take `stale` draw it, always stale.
 */
export const StaleBadge = ({
  since,
  staleAfter,
  now,
  timeZone,
  tooltip,
  labels: ownLabels,
  className,
}: StaleBadgeProps) => {
  const labels = useLabels('staleBadge', STALE_BADGE_LABELS, ownLabels);
  // The clock the badge reads when `now` is unset: taken at mount, then again by the timer.
  const [clock, setClock] = useState(() => Date.now());
  const freshness = freshnessOf(since, staleAfter, now === undefined ? clock : toTimestamp(now));

  useEffect(() => {
    if (now !== undefined || freshness !== 'fresh' || since === null || staleAfter === undefined) {
      return;
    }
    const delay = toTimestamp(since) + staleAfter - Date.now();
    const timer = setTimeout(
      () => setClock(Date.now()),
      Math.min(Math.max(delay, 0) + 1, MAX_TIMEOUT)
    );
    return () => clearTimeout(timer);
  }, [now, freshness, since, staleAfter, clock]);

  const time =
    since === null ? null : (
      <RelativeTime value={since} now={now} tooltip={tooltip} timeZone={timeZone} />
    );
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
        freshness === 'stale' ? AMBER : NEUTRAL,
        className
      )}
    >
      <bdi>
        {freshness === 'never'
          ? labels.never
          : freshness === 'fresh'
            ? labels.fresh(time)
            : labels.stale(time)}
      </bdi>
    </span>
  );
};
