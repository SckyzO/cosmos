import { describe, expect, it } from 'vitest';
import { fromWall, toWall, wallDate } from './wallClock';

// What a clock reads, as the UTC fields of a Date: `[2026, 4, 7, 9, 30]` for 7 May 2026, 09:30.
const reading = (wall: Date) => [
  wall.getUTCFullYear(),
  wall.getUTCMonth(),
  wall.getUTCDate(),
  wall.getUTCHours(),
  wall.getUTCMinutes(),
];

describe('wallDate', () => {
  it('holds the reading in its UTC fields', () => {
    expect(reading(wallDate(2026, 4, 7, 9, 30))).toEqual([2026, 4, 7, 9, 30]);
    expect(wallDate(2026, 4, 7).getUTCSeconds()).toBe(0);
    expect(wallDate(2026, 4, 7).getUTCMilliseconds()).toBe(0);
  });

  it('carries over parts out of range, as Date does', () => {
    expect(reading(wallDate(2026, 4, 32))).toEqual([2026, 5, 1, 0, 0]);
    expect(reading(wallDate(2026, 0, 1, 0, -30))).toEqual([2025, 11, 31, 23, 30]);
  });

  it('reads a year under 100 as that year, not as 19xx', () => {
    expect(wallDate(42, 0, 1).getUTCFullYear()).toBe(42);
  });
});

describe('toWall without a zone', () => {
  it("reads the browser's clock: the local fields, seconds and milliseconds included", () => {
    const moment = new Date(2026, 4, 7, 9, 30, 15, 250);
    const wall = toWall(moment);
    expect(reading(wall)).toEqual([2026, 4, 7, 9, 30]);
    expect(wall.getUTCSeconds()).toBe(15);
    expect(wall.getUTCMilliseconds()).toBe(250);
  });

  it('comes back through fromWall to the same moment', () => {
    const moment = new Date(2026, 10, 3, 23, 45);
    expect(fromWall(toWall(moment)).getTime()).toBe(moment.getTime());
  });
});

describe('toWall in a zone', () => {
  it("reads that zone's clock, whatever the browser's zone", () => {
    // 07:00 UTC is 09:00 in Paris in summer, 16:00 in Tokyo.
    const moment = new Date(Date.UTC(2026, 4, 7, 7, 0));
    expect(reading(toWall(moment, 'Europe/Paris'))).toEqual([2026, 4, 7, 9, 0]);
    expect(reading(toWall(moment, 'Asia/Tokyo'))).toEqual([2026, 4, 7, 16, 0]);
    expect(reading(toWall(moment, 'UTC'))).toEqual([2026, 4, 7, 7, 0]);
  });

  it('keeps a time that falls in an hour the browser skips', () => {
    // Paris skips 02:00-03:00 on 29 March 2026. In UTC, 02:30 that day exists: it stays 02:30,
    // which a Date read in a Paris browser's own fields could not hold.
    const moment = new Date(Date.UTC(2026, 2, 29, 2, 30));
    expect(reading(toWall(moment, 'UTC'))).toEqual([2026, 2, 29, 2, 30]);
  });

  it('keeps seconds and milliseconds, so midnight is still midnight', () => {
    const wall = toWall(new Date(Date.UTC(2026, 4, 7, 22, 0, 0, 0)), 'Europe/Paris');
    expect(reading(wall)).toEqual([2026, 4, 8, 0, 0]);
    expect(wall.getUTCSeconds()).toBe(0);
    expect(wall.getUTCMilliseconds()).toBe(0);
  });

  it('throws a RangeError on a zone that does not exist', () => {
    expect(() => toWall(new Date(), 'Mars/Olympus')).toThrow(RangeError);
  });
});

describe('fromWall in a zone', () => {
  it('finds the moment that zone reads the time', () => {
    expect(fromWall(wallDate(2026, 4, 7, 9, 0), 'Europe/Paris').getTime()).toBe(
      Date.UTC(2026, 4, 7, 7, 0)
    );
    expect(fromWall(wallDate(2026, 0, 15, 9, 0), 'America/New_York').getTime()).toBe(
      Date.UTC(2026, 0, 15, 14, 0)
    );
    expect(fromWall(wallDate(2026, 4, 7, 2, 30), 'UTC').getTime()).toBe(
      Date.UTC(2026, 4, 7, 2, 30)
    );
  });

  it('is the way back from toWall', () => {
    for (const zone of [
      'Europe/Paris',
      'America/New_York',
      'Asia/Kolkata',
      'Australia/Lord_Howe',
    ]) {
      for (const ms of [
        Date.UTC(2026, 2, 29, 0, 30),
        Date.UTC(2026, 9, 25, 3, 15),
        Date.UTC(2026, 6, 1),
      ]) {
        expect(fromWall(toWall(new Date(ms), zone), zone).getTime(), zone).toBe(ms);
      }
    }
  });

  it('takes a time the zone skips an hour later, as a local Date does', () => {
    // 02:30 does not exist in Paris on 29 March 2026: it is 03:30 summer time, 01:30 UTC.
    expect(fromWall(wallDate(2026, 2, 29, 2, 30), 'Europe/Paris').getTime()).toBe(
      Date.UTC(2026, 2, 29, 1, 30)
    );
  });

  it('takes a time the zone reads twice at its first reading, as a local Date does', () => {
    // 02:30 comes twice in Paris on 25 October 2026: first in summer time (00:30 UTC).
    expect(fromWall(wallDate(2026, 9, 25, 2, 30), 'Europe/Paris').getTime()).toBe(
      Date.UTC(2026, 9, 25, 0, 30)
    );
  });
});
