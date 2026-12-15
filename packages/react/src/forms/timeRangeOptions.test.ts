import { describe, expect, it } from 'vitest';
import { frenchLabels } from '../locales/fr/frenchLabels';
import { TIME_RANGE_SELECT_LABELS } from './labels';
import { rangeParts, TIME_RANGES } from './timeRangeOptions';

describe('rangeParts', () => {
  it('takes the largest unit that divides the length', () => {
    expect(rangeParts(300_000)).toEqual({ count: 5, unit: 'minute' });
    expect(rangeParts(3_600_000)).toEqual({ count: 1, unit: 'hour' });
    expect(rangeParts(604_800_000)).toEqual({ count: 7, unit: 'day' });
    expect(rangeParts(90_000)).toEqual({ count: 90, unit: 'second' });
  });

  it('reads a single day as 24 hours, and two days as days', () => {
    expect(rangeParts(86_400_000)).toEqual({ count: 24, unit: 'hour' });
    expect(rangeParts(172_800_000)).toEqual({ count: 2, unit: 'day' });
  });
});

describe('rangeParts, off the contract', () => {
  // A window is at least one second wide: 0, a negative or a non-finite length reads "1 second"
  // rather than "0 seconds" or NaN, and a fraction rounds to the nearest second.
  it('gives a whole count of at least one second', () => {
    expect(rangeParts(0)).toEqual({ count: 1, unit: 'second' });
    expect(rangeParts(-5)).toEqual({ count: 1, unit: 'second' });
    expect(rangeParts(Number.NaN)).toEqual({ count: 1, unit: 'second' });
    expect(rangeParts(Number.POSITIVE_INFINITY)).toEqual({ count: 1, unit: 'second' });
    expect(rangeParts(1500)).toEqual({ count: 2, unit: 'second' });
  });
});

describe('TIME_RANGES', () => {
  it('lists the seven default ranges, shortest first', () => {
    expect(TIME_RANGES.map((r) => [r.value, r.ms])).toEqual([
      ['5m', 300_000],
      ['15m', 900_000],
      ['30m', 1_800_000],
      ['1h', 3_600_000],
      ['6h', 21_600_000],
      ['24h', 86_400_000],
      ['7d', 604_800_000],
    ]);
  });
});

describe('last, in English', () => {
  const { last } = TIME_RANGE_SELECT_LABELS;
  it('writes the plural and the single', () => {
    expect(last(15, 'minute')).toBe('Last 15 minutes');
    expect(last(1, 'hour')).toBe('Last hour');
    expect(last(7, 'day')).toBe('Last 7 days');
  });
});

describe('last, in French', () => {
  const { last } = frenchLabels.timeRangeSelect;
  it('agrees the article and the adjective with the unit', () => {
    expect(last(15, 'minute')).toBe('Les 15 dernières minutes');
    expect(last(1, 'hour')).toBe('La dernière heure');
    expect(last(7, 'day')).toBe('Les 7 derniers jours');
    expect(last(24, 'hour')).toBe('Les 24 dernières heures');
    expect(last(1, 'day')).toBe('Le dernier jour');
  });
});
