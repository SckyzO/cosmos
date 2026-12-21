import { clsx } from 'clsx';
import { useCallback } from 'react';
import { RelativeTime } from '../data/RelativeTime';
import { toTimestamp, type DateTimeValue } from '../data/time';
import { useTicker } from '../hooks/useTicker';
import { useLabels } from '../labels/labelsContext';
import { freshnessOf } from './freshness';
import { STALE_BADGE_LABELS, type StaleBadgeLabels } from './labels';

/** `pill` is the badge; `text` is the same words as plain text, for the end of a line. */
export type StaleBadgeAppearance = 'pill' | 'text';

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
  /**
   * `pill` (default) is a badge: a gray fill, amber once stale. `text` writes the same words with no
   * fill and no padding, in the line's own size and weight: the secondary text color while fresh
   * (and with no data yet), amber once stale. For the end of a sentence or a reason ("… · Updated 20
   * seconds ago"), where a pill would take the room of the words before it.
   */
  appearance?: StaleBadgeAppearance;
  /** The text it writes, over `LabelsProvider`'s `staleBadge` and the English defaults. */
  labels?: Partial<StaleBadgeLabels>;
  className?: string;
};

const PILL = 'gap-1 rounded-md px-2 py-0.5 text-xs font-semibold';
const NEUTRAL = 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300';
const AMBER = 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
// The text form: no fill, so the amber is the one of amber text on the page: 4.5:1 on the page and
// panel surfaces of the four themes, not on an amber or sand tint.
const TEXT_NEUTRAL = 'text-(--color-text-secondary)';
const TEXT_AMBER = 'text-amber-700 dark:text-amber-400';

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
  appearance = 'pill',
  labels: ownLabels,
  className,
}: StaleBadgeProps) => {
  const labels = useLabels('staleBadge', STALE_BADGE_LABELS, ownLabels);
  // Keyed on the timestamp, so a new `Date` for the same time does not resubscribe.
  const at = since === null ? null : toTimestamp(since);
  const read = useCallback((n: number) => freshnessOf(at, staleAfter, n), [at, staleAfter]);
  // Until the moment it turns stale (one past `since + staleAfter`), then parked for good.
  const delay = useCallback(
    (n: number) =>
      at === null || staleAfter === undefined || !Number.isFinite(at) || n - at > staleAfter
        ? null
        : at + staleAfter - n + 1,
    [at, staleAfter]
  );
  const freshness = useTicker(read, delay, now);

  const time =
    since === null ? null : (
      <RelativeTime value={since} now={now} tooltip={tooltip} timeZone={timeZone} />
    );
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center whitespace-nowrap',
        appearance === 'text'
          ? freshness === 'stale'
            ? TEXT_AMBER
            : TEXT_NEUTRAL
          : [PILL, freshness === 'stale' ? AMBER : NEUTRAL],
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
