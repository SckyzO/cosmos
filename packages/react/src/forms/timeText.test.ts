import { describe, expect, it } from 'vitest';
import { createTimeText, localeHourCycle, optionNear, timeOptions } from './timeText';

// ICU writes a narrow no-break space before AM and PM.
const plain = (text: string) => text.replace(/[\u202f\u00a0]/g, ' ');

describe('localeHourCycle', () => {
  it("is the locale's clock: 12 hours in en-US, 24 in en-GB and fr-FR", () => {
    expect(localeHourCycle('en-US')).toBe('h12');
    expect(localeHourCycle('en-GB')).toBe('h23');
    expect(localeHourCycle('fr-FR')).toBe('h23');
  });
});

describe('format', () => {
  it('writes a 24-hour time with two digits, whatever the locale', () => {
    expect(createTimeText('en-US', 'h23').format('08:05')).toBe('08:05');
    expect(createTimeText('en-GB', 'h23').format('20:30')).toBe('20:30');
  });

  it('writes a 12-hour time with the day period of the locale', () => {
    const en = createTimeText('en-US', 'h12');
    expect(plain(en.format('08:05'))).toBe('8:05 AM');
    expect(plain(en.format('20:30'))).toBe('8:30 PM');
    expect(plain(en.format('00:00'))).toBe('12:00 AM');
    expect(plain(en.format('12:15'))).toBe('12:15 PM');
  });

  it('writes nothing for an empty or a broken value', () => {
    const fmt = createTimeText('en-US', 'h23');
    expect(fmt.format('')).toBe('');
    expect(fmt.format('25:00')).toBe('');
    expect(fmt.format('8:5')).toBe('');
  });
});

describe('parse', () => {
  const h23 = createTimeText('en-GB', 'h23');
  const h12 = createTimeText('en-US', 'h12');

  it('reads the ways a time is typed', () => {
    for (const [text, time] of [
      ['08:30', '08:30'],
      ['8:30', '08:30'],
      ['830', '08:30'],
      ['0830', '08:30'],
      ['2030', '20:30'],
      ['20h30', '20:30'],
      ['9.45', '09:45'],
      ['23:59', '23:59'],
      ['00:00', '00:00'],
    ]) {
      expect(h23.parse(text, true), text).toBe(time);
    }
  });

  it('reads a day period, in any hour cycle', () => {
    for (const fmt of [h12, h23]) {
      expect(fmt.parse('8:30 pm', true)).toBe('20:30');
      expect(fmt.parse('8:30PM', true)).toBe('20:30');
      expect(fmt.parse('8 p.m.', true)).toBe('20:00');
      expect(fmt.parse('830a', true)).toBe('08:30');
      expect(fmt.parse('12 am', true)).toBe('00:00');
      expect(fmt.parse('12:15 pm', true)).toBe('12:15');
    }
    // What the field itself writes reads back.
    expect(h12.parse(h12.format('20:30'), true)).toBe('20:30');
  });

  it("reads the locale's own day periods", () => {
    const ja = createTimeText('ja-JP', 'h12');
    expect(ja.parse(ja.format('20:30'), true)).toBe('20:30');
    expect(ja.parse(ja.format('08:30'), true)).toBe('08:30');
  });

  it('waits for the minutes while the text is typed, takes a bare hour once it is done', () => {
    expect(h23.parse('8', true)).toBeNull();
    expect(h23.parse('8:3', true)).toBeNull();
    expect(h23.parse('8', false)).toBe('08:00');
    expect(h23.parse('8:3', false)).toBe('08:03');
    // A day period says the time is done.
    expect(h23.parse('8 pm', true)).toBe('20:00');
    // Three digits that may still become four (`203` on the way to `2030`) wait, unless their
    // first two cannot be an hour.
    expect(h23.parse('203', true)).toBeNull();
    expect(h23.parse('203', false)).toBe('02:03');
    expect(h23.parse('830', true)).toBe('08:30');
  });

  it('is empty for an empty text, and nothing for what is not a time', () => {
    expect(h23.parse('', true)).toBe('');
    expect(h23.parse('   ', false)).toBe('');
    for (const text of ['24:00', '8:60', '13 pm', '0 am', '12345', '1:2:3', 'soon', ':30']) {
      expect(h23.parse(text, false), text).toBeNull();
    }
  });

  it('reads Arabic-Indic digits', () => {
    expect(h23.parse('٠٨:٣٠', true)).toBe('08:30');
  });
});

describe('timeOptions', () => {
  it('lists the day every 30 minutes for a step under 15', () => {
    const times = timeOptions(1);
    expect(times).toHaveLength(48);
    expect(times.slice(0, 3)).toEqual(['00:00', '00:30', '01:00']);
    expect(times.at(-1)).toBe('23:30');
    expect(timeOptions(5)).toHaveLength(48);
    // A multiple of a step that does not divide 30.
    expect(timeOptions(7).slice(0, 2)).toEqual(['00:00', '00:35']);
  });

  it('lists every step from 15 minutes up', () => {
    expect(timeOptions(15)).toHaveLength(96);
    expect(timeOptions(60)).toHaveLength(24);
  });

  it('keeps to min and max, counting the steps from min', () => {
    expect(timeOptions(60, '08:00', '18:00')).toHaveLength(11);
    expect(timeOptions(30, '08:10', '09:30')).toEqual(['08:10', '08:40', '09:10']);
  });

  it('runs over midnight when max comes before min', () => {
    expect(timeOptions(60, '22:00', '02:00')).toEqual([
      '22:00',
      '23:00',
      '00:00',
      '01:00',
      '02:00',
    ]);
  });
});

describe('optionNear', () => {
  it("is the time's option, else the next one", () => {
    const times = timeOptions(30, '08:00', '18:00');
    expect(times[optionNear(times, '09:00')]).toBe('09:00');
    expect(times[optionNear(times, '09:10')]).toBe('09:30');
  });

  it('takes the nearer end for a time outside the list', () => {
    const times = timeOptions(60, '08:00', '18:00');
    expect(times[optionNear(times, '07:00')]).toBe('08:00');
    expect(times[optionNear(times, '19:00')]).toBe('18:00');
  });

  it('follows a list that runs over midnight', () => {
    const times = timeOptions(30, '22:00', '02:00');
    expect(times[optionNear(times, '00:15')]).toBe('00:30');
    expect(times[optionNear(times, '23:10')]).toBe('23:30');
    expect(times[optionNear(times, '21:00')]).toBe('22:00');
  });
});
