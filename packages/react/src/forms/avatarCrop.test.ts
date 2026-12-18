import { describe, expect, it } from 'vitest';
import { centerSquare, cropSide } from './avatarCrop';

describe('centerSquare', () => {
  it('takes the middle of a landscape image', () => {
    expect(centerSquare(400, 200)).toEqual({ x: 100, y: 0, side: 200 });
  });

  it('takes the middle of a portrait image', () => {
    expect(centerSquare(300, 500)).toEqual({ x: 0, y: 100, side: 300 });
  });

  it('keeps a square image whole', () => {
    expect(centerSquare(128, 128)).toEqual({ x: 0, y: 0, side: 128 });
  });

  it('keeps half pixels on an odd difference', () => {
    expect(centerSquare(101, 100)).toEqual({ x: 0.5, y: 0, side: 100 });
  });
});

describe('cropSide', () => {
  it('rounds to whole pixels', () => {
    expect(cropSide(127.6)).toBe(128);
  });

  it('never goes under one pixel', () => {
    expect(cropSide(0)).toBe(1);
    expect(cropSide(-20)).toBe(1);
  });
});
