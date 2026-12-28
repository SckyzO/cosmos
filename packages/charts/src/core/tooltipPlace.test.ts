import { describe, expect, it } from 'vitest';
import { placeTooltip } from './tooltipPlace';

const PAGE = { width: 390, height: 800 };
const CARD = { width: 150, height: 80 };

describe('placeTooltip', () => {
  it('opens on the right of the point and under it', () => {
    expect(placeTooltip({ x: 100, y: 200 }, CARD, PAGE)).toEqual({ x: 112, y: 212 });
  });

  it('goes to the left of the point at the right edge, still under it', () => {
    expect(placeTooltip({ x: 370, y: 200 }, CARD, PAGE)).toEqual({ x: 208, y: 212 });
  });

  it('goes above the point at the bottom, still on its right', () => {
    expect(placeTooltip({ x: 100, y: 780 }, CARD, PAGE)).toEqual({ x: 112, y: 688 });
  });

  it('keeps 8 pixels from the edge: a card that fits to the pixel does not move', () => {
    expect(placeTooltip({ x: 220, y: 200 }, CARD, PAGE).x).toBe(232);
    expect(placeTooltip({ x: 221, y: 200 }, CARD, PAGE).x).toBe(59);
  });

  it('stays inside the page when neither side has room', () => {
    expect(placeTooltip({ x: 195, y: 200 }, { width: 300, height: 80 }, PAGE)).toEqual({
      x: 82,
      y: 212,
    });
  });

  it('shows the start of a card wider than the page', () => {
    expect(placeTooltip({ x: 195, y: 200 }, { width: 500, height: 80 }, PAGE).x).toBe(8);
  });
});
