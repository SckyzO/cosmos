import { describe, expect, it } from 'vitest';
import { edgeBar, firstBar, moveBar } from './barSelect';

// Series 0 has no bar for category 1, series 1 is hidden, series 2 starts at category 1.
const BARS = [[4, 0, 6], [], [0, 2, 3]];
const at = (seriesIndex: number, categoryIndex: number) => ({ seriesIndex, categoryIndex });

describe('firstBar', () => {
  it('is the first series of the first category that has one', () => {
    expect(firstBar(BARS, 3)).toEqual(at(0, 0));
    expect(firstBar([[0, 1], [5]], 2)).toEqual(at(1, 0));
  });

  it('is nothing when no value draws a bar', () => {
    expect(firstBar([[0, Number.NaN]], 2)).toBeUndefined();
  });
});

describe('moveBar', () => {
  it('skips a category with no bar, and stays at the ends', () => {
    expect(moveBar(BARS, 3, at(0, 0), 'category', 1)).toEqual(at(0, 2));
    expect(moveBar(BARS, 3, at(0, 2), 'category', 1)).toBeUndefined();
    expect(moveBar(BARS, 3, at(2, 1), 'category', -1)).toBeUndefined();
  });

  it('skips a hidden series and one with no bar there', () => {
    expect(moveBar(BARS, 3, at(0, 2), 'series', 1)).toEqual(at(2, 2));
    expect(moveBar(BARS, 3, at(2, 2), 'series', -1)).toEqual(at(0, 2));
    expect(moveBar(BARS, 3, at(2, 1), 'series', -1)).toBeUndefined();
  });
});

describe('edgeBar', () => {
  it('is the first or the last bar of a series', () => {
    expect(edgeBar(BARS, 3, 2, false)).toEqual(at(2, 1));
    expect(edgeBar(BARS, 3, 0, true)).toEqual(at(0, 2));
  });
});
