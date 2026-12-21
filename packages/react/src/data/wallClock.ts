// What a clock on the wall reads: a date and a time of day, with no zone. EventCalendar and
// MiniCalendar hold one as a Date whose UTC fields are that reading (`getUTCHours()` is the hour
// shown), and read and build their days with UTC fields only. UTC has no daylight saving time, so
// every reading of every day exists: a Date read through the browser's own fields cannot hold
// 02:30 on the day its clocks skip that hour, and a calendar drawn in another zone lost it.
// The components turn the host's moments into readings on the way in (`toWall`) and back on the
// way out (`fromWall`), in the browser's zone or in the one they are given.
//
// Internal to the package, not exported.

/**
 * The reading `y`-`m`-`d` `h`:`min`, month from 0 as `Date` counts it. A part out of its range
 * carries over (the 32nd of May is the 1st of June), as it does in `new Date(y, m, d)`; a year under
 * 100 stays that year.
 */
export const wallDate = (y: number, m: number, d: number, h = 0, min = 0): Date => {
  const wall = new Date(0);
  wall.setUTCFullYear(y, m, d);
  wall.setUTCHours(h, min, 0, 0);
  return wall;
};

// One formatter per zone: every part of a reading, on a 24-hour clock, in Latin digits.
const zoneFormatters = new Map<string, Intl.DateTimeFormat>();
const zoneFormatter = (timeZone: string) => {
  let formatter = zoneFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      hourCycle: 'h23',
      era: 'short',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    zoneFormatters.set(timeZone, formatter);
  }
  return formatter;
};

/**
 * What a clock reads at `moment`: in `timeZone` (an IANA name, `Europe/Paris`), or in the
 * browser's zone without one. Seconds and milliseconds are kept. A zone that does not exist throws
 * a `RangeError`.
 */
export const toWall = (moment: Date, timeZone?: string): Date => {
  if (timeZone === undefined) {
    const wall = wallDate(
      moment.getFullYear(),
      moment.getMonth(),
      moment.getDate(),
      moment.getHours(),
      moment.getMinutes()
    );
    wall.setUTCSeconds(moment.getSeconds(), moment.getMilliseconds());
    return wall;
  }
  const part: Record<string, string> = {};
  for (const { type, value } of zoneFormatter(timeZone).formatToParts(moment)) part[type] = value;
  // `era` says which side of year 1 the year is on: 1 BC is year 0.
  const year = part.era === 'BC' ? 1 - Number(part.year) : Number(part.year);
  const wall = wallDate(
    year,
    Number(part.month) - 1,
    Number(part.day),
    Number(part.hour),
    Number(part.minute)
  );
  wall.setUTCSeconds(Number(part.second), moment.getUTCMilliseconds());
  return wall;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The moment at which a clock in `timeZone` (the browser's zone without one) reads `wall`. As with
 * `new Date(y, m, d, h, min)`: a reading the clocks skip (02:30 on the night they go forward) is
 * taken as the moment one hour on, and one they read twice (the night they go back) as the first.
 */
export const fromWall = (wall: Date, timeZone?: string): Date => {
  if (timeZone === undefined) {
    // From noon, a time no clock change falls on, so the date is set before the time.
    const moment = new Date(2000, 0, 1, 12);
    moment.setFullYear(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate());
    moment.setHours(
      wall.getUTCHours(),
      wall.getUTCMinutes(),
      wall.getUTCSeconds(),
      wall.getUTCMilliseconds()
    );
    return moment;
  }
  const target = wall.getTime();
  // How far the zone's clock is ahead of UTC at a moment.
  const offsetAt = (ms: number) => toWall(new Date(ms), timeZone).getTime() - ms;
  // The offsets a day before and a day after: the zone's clock changes at most once in between.
  const before = offsetAt(target - DAY_MS);
  const after = offsetAt(target + DAY_MS);
  const readings = [target - before, target - after].filter(
    (ms) => toWall(new Date(ms), timeZone).getTime() === target
  );
  // No moment reads it: the clocks skipped it, and the offset from before the change moves it on.
  return new Date(readings.length > 0 ? Math.min(...readings) : target - before);
};
