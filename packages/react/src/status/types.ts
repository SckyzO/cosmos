/** Health status — used by StatusBadge, HealthDot, and lists. */
export type HealthStatus = 'OK' | 'WARN' | 'CRIT' | 'UNKNOWN' | 'INFO';

/** Tailwind class string per status — pill background + text color. */
export const STATUS_PILL: Record<HealthStatus, string> = {
  OK: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400',
  WARN: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  CRIT: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  UNKNOWN: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  INFO: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
};

/**
 * Tailwind background class per status — the HealthDot fill, same hues as the pills.
 * A mark is not text and needs 3:1 against its surface (WCAG 1.4.11), in every theme: OK and
 * WARN take the 600 step in the light themes, where the 500 step reaches 2.2:1, and UNKNOWN
 * steps up to gray-400 in the dark ones, where gray-500 sinks into the surface.
 */
export const STATUS_DOT: Record<HealthStatus, string> = {
  OK: 'bg-green-600 dark:bg-green-500',
  WARN: 'bg-amber-600 dark:bg-amber-500',
  CRIT: 'bg-red-500',
  UNKNOWN: 'bg-gray-500 dark:bg-gray-400',
  INFO: 'bg-blue-500',
};
