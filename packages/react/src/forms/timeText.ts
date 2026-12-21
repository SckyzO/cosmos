// The text of TimePicker: how a time ("HH:MM", 24 hours) is written in the field, how what a
// person types is read back, and which times its list offers. Pure: no DOM, no React.
// Internal to the package, not exported.

/** The clock a time is written on: `h12` with a day period (8:30 PM), `h23` from 00 to 23. */
export type HourCycle = 'h12' | 'h23';

const DAY = 24 * 60;

/** The minutes since 00:00 of an `HH:MM` value, or `null` when it is not one. */
const toMinutes = (time: string | undefined): number | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(time ?? '');
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
};

/** The `HH:MM` value of a number of minutes since 00:00. */
const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** The clock `locale` writes its times on (the runtime's without one). */
export const localeHourCycle = (locale?: string): HourCycle => {
  const cycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle;
  return cycle === 'h11' || cycle === 'h12' ? 'h12' : 'h23';
};

// Digits other than 0-9 that a person may type: Arabic-Indic and Extended Arabic-Indic.
const toLatinDigits = (text: string) =>
  text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) & 0xf));

// A day period as it is compared: lower case, without spaces or dots ("p.m." is "pm").
const compact = (text: string) => text.toLowerCase().replace(/[\s.\u202f\u00a0]/g, '');

/**
 * How the field writes and reads a time in `locale`, on `hourCycle`'s clock. The digits are always
 * 0-9, the ones a keyboard types.
 */
export const createTimeText = (locale: string | undefined, hourCycle: HourCycle) => {
  const formatter = new Intl.DateTimeFormat(locale, {
    hour: hourCycle === 'h23' ? '2-digit' : 'numeric',
    minute: '2-digit',
    hourCycle,
    timeZone: 'UTC',
    numberingSystem: 'latn',
  });
  // The locale's words for the morning and the afternoon, read in any hour cycle, next to the
  // English ones and their first letters.
  const period = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    hourCycle: 'h12',
    timeZone: 'UTC',
  });
  const periodAt = (hour: number) =>
    compact(
      period.formatToParts(Date.UTC(2000, 0, 1, hour)).find((part) => part.type === 'dayPeriod')
        ?.value ?? ''
    );
  const markers = [
    ...[periodAt(1), 'am'].map((word) => ({ word, pm: false })),
    ...[periodAt(13), 'pm'].map((word) => ({ word, pm: true })),
  ]
    .filter(({ word }) => word !== '')
    .sort((a, b) => b.word.length - a.word.length);

  return {
    /** The time as the field writes it: `08:30` or `8:30 AM`. Empty for a value that is none. */
    format: (time: string) => {
      const minutes = toMinutes(time);
      return minutes === null
        ? ''
        : formatter.format(Date.UTC(2000, 0, 1, Math.floor(minutes / 60), minutes % 60));
    },
    /**
     * The `HH:MM` value of a typed text: `830`, `8:30`, `20h30`, `9.45`, `8:30 pm` and the locale's
     * own day periods. `''` for a blank text, `null` for one that is no time. While the person is
     * still typing (`typing`), a time needs its two minute digits or a day period: `8` is not
     * yet 08:00, but it is once the field is left.
     */
    parse: (text: string, typing: boolean): string | null => {
      const latin = toLatinDigits(text);
      if (latin.trim() === '') return '';
      // What is not a digit: a day period, separators (`:`, `h`), nothing else.
      let letters = compact(latin.replace(/\d/g, ''));
      const marker = markers.find(({ word }) => letters.includes(word));
      let pm: boolean | null = null;
      if (marker) {
        pm = marker.pm;
        letters = letters.replace(marker.word, '');
      } else if (/[ap]$/.test(letters)) {
        // A lone `a` or `p` at the end is a day period too.
        pm = letters.endsWith('p');
        letters = letters.slice(0, -1);
      }
      if (letters.replace(/[:h]/g, '') !== '') return null;
      const groups = latin.match(/\d+/g) ?? [];
      let hours: string;
      let minutes = '0';
      let withMinutes = false;
      if (groups.length === 1 && groups[0].length <= 2) {
        hours = groups[0];
      } else if (groups.length === 1 && groups[0].length <= 4) {
        hours = groups[0].slice(0, -2);
        minutes = groups[0].slice(-2);
        // Three digits may still become four while they are typed (`203` on the way to `2030`),
        // unless their first two cannot be an hour (`830`).
        withMinutes = groups[0].length === 4 || !typing || Number(groups[0].slice(0, 2)) > 23;
      } else if (groups.length === 2 && groups[0].length <= 2 && groups[1].length <= 2) {
        hours = groups[0];
        minutes = groups[1];
        withMinutes = groups[1].length === 2 || !typing;
      } else {
        return null;
      }
      if (typing && !withMinutes && pm === null) return null;
      let hour = Number(hours);
      const minute = Number(minutes);
      if (minute > 59) return null;
      if (pm === null) {
        if (hour > 23) return null;
      } else {
        if (hour < 1 || hour > 12) return null;
        hour = (hour % 12) + (pm ? 12 : 0);
      }
      return toTime(hour * 60 + minute);
    },
  };
};

/**
 * The times the list offers: every `step` minutes from 15 up, else the first multiple of `step`
 * from 30 minutes (every 30 minutes for a step of 1, the default), from `min` (or 00:00) to `max`
 * (or the end of the day). A `max` before `min` runs over midnight.
 */
export const timeOptions = (step: number, min?: string, max?: string): string[] => {
  const every = step >= 15 ? step : step * Math.ceil(30 / step);
  const from = toMinutes(min) ?? 0;
  const to = toMinutes(max) ?? DAY - 1;
  const span = to >= from ? to - from : DAY - from + to;
  const times: string[] = [];
  for (let offset = 0; offset <= span; offset += every) times.push(toTime((from + offset) % DAY));
  return times;
};

/**
 * The index in `times` (a list from `timeOptions`) of the option for `time`: its own, else the next
 * one along the list, else the nearer of the list's two ends. A list that runs over midnight is
 * followed as it runs.
 */
export const optionNear = (times: string[], time: string): number => {
  const exact = times.indexOf(time);
  if (exact !== -1) return exact;
  const at = toMinutes(time);
  const first = toMinutes(times[0]);
  if (at === null || first === null) return 0;
  // How far along the list a time is, from its first option.
  const along = (minutes: number) => (minutes - first + DAY) % DAY;
  const offset = along(at);
  const next = times.findIndex((option) => along(toMinutes(option) ?? first) >= offset);
  if (next !== -1) return next;
  const last = along(toMinutes(times[times.length - 1]) ?? first);
  return DAY - offset < offset - last ? 0 : times.length - 1;
};
