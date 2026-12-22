import { describe, expect, it } from 'vitest';
import { averaged } from './average';

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

describe('averaged', () => {
  it('averages consecutive groups', () => {
    expect(averaged([1, 3, 5, 7, 9, 11], 3)).toEqual([2, 6, 10]);
  });

  it('counts every value once, in groups that differ by one at most', () => {
    for (const [length, buckets] of [
      [360, 30],
      [31, 30],
      [7, 3],
      [100, 7],
    ]) {
      // Averages of 0, 1, 2… give each group's middle, so its size is read from its neighbours.
      const middles = averaged(upTo(length), buckets);
      expect(middles).toHaveLength(buckets);
      let start = 0;
      for (const middle of middles) {
        const size = 2 * (middle - start) + 1;
        expect([Math.floor(length / buckets), Math.ceil(length / buckets)]).toContain(size);
        start += size;
      }
      expect(start).toBe(length);
    }
  });

  it('keeps a series that already fits', () => {
    const values = [4, 8, 15];
    expect(averaged(values, 3)).toBe(values);
    expect(averaged(values, 30)).toBe(values);
    expect(averaged([], 30)).toEqual([]);
  });

  it('keeps the series when there is no usable number of groups', () => {
    const values = [4, 8, 15];
    for (const buckets of [undefined, 0, -2, 0.5, NaN, Infinity]) {
      expect(averaged(values, buckets)).toBe(values);
    }
  });

  it('rounds a fraction of a group down', () => {
    expect(averaged([1, 3, 5, 7], 2.9)).toEqual([2, 6]);
  });

  it('leaves a missing value out of its average, and a group of them missing', () => {
    expect(averaged([2, NaN, 4, 6, NaN, NaN], 3)).toEqual([2, 5, NaN]);
  });
});
