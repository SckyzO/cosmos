import type { DateTimeValue } from '../data/time';
import { UPTIME_LABELS } from './labels';

/**
 * What one check of a monitor found. `maintenance` is a planned window, `pending` a check
 * that has not run or has not answered yet.
 */
export type BeatStatus = 'up' | 'down' | 'degraded' | 'maintenance' | 'pending';

/** One check of a monitor: when it ran and what it found. */
export type Beat = {
  /** When the check ran: a `Date`, a timestamp in milliseconds or an ISO 8601 string. */
  time: DateTimeValue;
  /** What it found: the color and the shape of its mark. */
  status: BeatStatus;
  /** How long the answer took, in milliseconds. */
  latency?: number;
  /** Why, in the tooltip of the beat: a timeout, an HTTP status. */
  message?: string;
};

/** One day of history. */
export type UptimeDay = {
  /**
   * The day: a `Date`, a timestamp or an ISO string. A bare `YYYY-MM-DD` names that calendar day
   * whatever the time zone of the reader.
   */
  date: DateTimeValue;
  /**
   * A share from 0 to 1 (0.9995 is 99.95%), or `null` for a day with no data: the monitor did not
   * exist yet, or was paused.
   */
  uptime: number | null;
  /** How many incidents the day had, written in its tooltip. */
  incidents?: number;
};

/** The limits that colour an uptime, as shares from 0 to 1. */
export type UptimeThresholds = {
  /** The lowest uptime drawn in green. Default `0.999` (99.9%). */
  good: number;
  /**
   * The lowest uptime drawn in amber: below it, red. Held to `good` at most. Default `0.99` (99%).
   */
  warning: number;
};

/** What a threshold makes of an uptime. `none` is a day with no data. */
export type UptimeLevel = 'good' | 'warning' | 'bad' | 'none';

/** Every status of a beat: from the best result to the worst, then the two that are no result. */
export const BEAT_STATUSES: readonly BeatStatus[] = [
  'up',
  'degraded',
  'down',
  'maintenance',
  'pending',
];

/**
 * The English reading of each status, for names, tooltips and legends. The components read it from
 * the `uptime` labels, which an app translates.
 */
export const BEAT_NAME: Record<BeatStatus, string> = {
  up: UPTIME_LABELS.up,
  down: UPTIME_LABELS.down,
  degraded: UPTIME_LABELS.degraded,
  maintenance: UPTIME_LABELS.maintenance,
  pending: UPTIME_LABELS.pending,
};
