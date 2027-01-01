import { describe, expect, it } from 'vitest';
import { pickPoint, type PlotPoint } from './pointSelect';

const at = (seriesIndex: number, categoryIndex: number, y: number): PlotPoint => ({
  seriesIndex,
  categoryIndex,
  x: 100 * categoryIndex,
  y,
});
const COLUMNS = [0, 100, 200];
// Screen coordinates: a smaller y is higher. Series 0 has no value for category 1.
const POINTS = [at(0, 0, 80), at(1, 0, 20), at(1, 1, 50), at(0, 2, 60), at(1, 2, 60)];
const pick = (x: number, y: number, stacked = false) =>
  pickPoint(POINTS, COLUMNS, { x, y }, stacked);
const chosen = (seriesIndex: number, categoryIndex: number) => ({ seriesIndex, categoryIndex });

describe('pickPoint', () => {
  it('takes the category from x and the nearest series from y', () => {
    expect(pick(10, 99)).toEqual(chosen(0, 0));
    expect(pick(40, 0)).toEqual(chosen(1, 0));
    expect(pick(210, 5)).toEqual(chosen(0, 2));
  });

  it('takes the first series of two points at the same height', () => {
    expect(pick(200, 60)).toEqual(chosen(0, 2));
  });

  it('takes the nearest present value of a category with a missing one', () => {
    expect(pick(100, 99)).toEqual(chosen(1, 1));
  });

  it('is nothing in a category with no value, even next to one that has some', () => {
    expect(pickPoint([at(0, 0, 10)], COLUMNS, { x: 100, y: 10 }, false)).toBeUndefined();
  });

  it('takes the band that holds the click when stacked', () => {
    // Category 0: series 0 fills from y 80 down, series 1 from y 20 to y 80.
    expect(pick(0, 90, true)).toEqual(chosen(0, 0));
    // Nearer to the top of series 0, and still inside the band of series 1.
    expect(pick(0, 75, true)).toEqual(chosen(1, 0));
    expect(pick(0, 30, true)).toEqual(chosen(1, 0));
  });

  it('takes the top series above a stack, and the first of two tops at one height', () => {
    expect(pick(0, 5, true)).toEqual(chosen(1, 0));
    // A value of 0 on top of a stack adds no band.
    expect(pick(200, 5, true)).toEqual(chosen(0, 2));
    expect(pick(200, 99, true)).toEqual(chosen(0, 2));
  });
});
