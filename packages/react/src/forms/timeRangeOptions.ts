export type TimeRangeOption = {
  /** What `value` holds, and what a URL can carry: `'15m'`. */
  value: string;
  /** Its length, in ms. */
  ms: number;
  /** The text of the option. Default `labels.last(count, unit)`, from `ms`: "Last 15 minutes". */
  label?: string;
};

/** 5, 15 and 30 minutes, 1, 6 and 24 hours, 7 days. */
export const TIME_RANGES: readonly TimeRangeOption[] = [
  { value: '5m', ms: 300_000 },
  { value: '15m', ms: 900_000 },
  { value: '30m', ms: 1_800_000 },
  { value: '1h', ms: 3_600_000 },
  { value: '6h', ms: 21_600_000 },
  { value: '24h', ms: 86_400_000 },
  { value: '7d', ms: 604_800_000 },
];

export type TimeRangeUnit = 'second' | 'minute' | 'hour' | 'day';

const UNITS: readonly (readonly [TimeRangeUnit, number])[] = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
  ['second', 1000],
];

/**
 * A length as a count of the largest unit that divides it: 90 000 ms is 90 seconds, a week is 7
 * days. A single day reads as 24 hours, so "Last day" never shows. `ms` should be a positive
 * duration: 0, a negative or a non-finite length reads as 1 second, and a fraction of a second
 * rounds to a whole one.
 */
export const rangeParts = (ms: number): { count: number; unit: TimeRangeUnit } => {
  if (ms === 86_400_000) return { count: 24, unit: 'hour' };
  for (const [unit, size] of UNITS) {
    if (ms >= size && ms % size === 0) return { count: ms / size, unit };
  }
  return { count: Number.isFinite(ms) ? Math.max(1, Math.round(ms / 1000)) : 1, unit: 'second' };
};
