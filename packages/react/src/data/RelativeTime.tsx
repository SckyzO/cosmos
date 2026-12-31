import { useCallback } from 'react';
import { useIsClient } from '../hooks/useIsClient';
import { useTicker } from '../hooks/useTicker';
import { useLocale } from '../labels/labelsContext';
import { TimeLabel, TimePlaceholder } from './TimeLabel';
import {
  formatRelative,
  nextRelativeDelay,
  toTimestamp,
  type DateTimeValue,
  type RelativeTimeUnitDisplay,
} from './time';

export type { RelativeTimeUnitDisplay } from './time';

export type RelativeTimeProps = {
  /** The moment to describe: a `Date`, a timestamp in milliseconds or an ISO 8601 string. */
  value: DateTimeValue;
  /**
   * How the units are written, as `Intl.RelativeTimeFormat`'s `style`: `long` (default) "15 minutes
   * ago", `short` "15 min. ago", `narrow` "15m ago". The language decides the abbreviations and
   * their dots ("15 min ago" in `en-GB`, "il y a 15 min" in French), and `now` and `yesterday` stay
   * whole.
   */
  unitDisplay?: RelativeTimeUnitDisplay;
  /** BCP 47 tag (`fr-FR`). Default `LabelsProvider`'s `locale`, else the browser's language. */
  locale?: string;
  /** IANA zone of the tooltip's full date. Default: the browser's zone. */
  timeZone?: string;
  /** Shows the full date and zone in a tooltip. Takes a tab stop, see `DateTime`. Default `false`. */
  tooltip?: boolean;
  /**
   * Freezes the component at this moment: it reads "5 minutes ago" against it and sets no timer.
   * For stories and tests; leave it unset in an app.
   */
  now?: Date | number;
  /** Classes added to the `<time>`. */
  className?: string;
};

// What the text takes while the browser's locale is unknown.
const PLACEHOLDER_WIDTH: Record<RelativeTimeUnitDisplay, string> = {
  long: '12ch',
  short: '10ch',
  narrow: '7ch',
};

/**
 * RelativeTime — "5 minutes ago", "in 2 days", "yesterday", by `Intl.RelativeTimeFormat`. It
 * refreshes itself on one timer shared by every instance, and only when its text would change:
 * every second in the first minute, every minute in the first hour, and ever less often after.
 */
export const RelativeTime = ({
  value,
  unitDisplay = 'long',
  locale: ownLocale,
  timeZone,
  tooltip = false,
  now,
  className,
}: RelativeTimeProps) => {
  const locale = useLocale(ownLocale);
  const isClient = useIsClient();
  const timestamp = toTimestamp(value);
  const read = useCallback(
    (at: number) =>
      Number.isFinite(timestamp) ? formatRelative(timestamp - at, locale, unitDisplay) : '',
    [timestamp, locale, unitDisplay]
  );
  const delay = useCallback(
    (at: number) => (Number.isFinite(timestamp) ? nextRelativeDelay(timestamp - at) : null),
    [timestamp]
  );
  const text = useTicker(read, delay, now);
  if (!isClient)
    return <TimePlaceholder width={PLACEHOLDER_WIDTH[unitDisplay]} className={className} />;
  return (
    <TimeLabel
      timestamp={timestamp}
      text={text}
      tooltip={tooltip}
      locale={locale}
      timeZone={timeZone}
      className={className}
    />
  );
};
