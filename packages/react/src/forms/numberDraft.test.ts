import { describe, expect, it } from 'vitest';
import { commitNumber, typedNumber } from './numberDraft';

const range = { min: 10, max: 100 };

describe('commitNumber', () => {
  it('keeps a number in range and reports a change', () => {
    expect(commitNumber('50', 20, range)).toEqual({ text: '50', value: 50, changed: true });
  });

  it('clamps a number under the minimum and over the maximum', () => {
    expect(commitNumber('5', 20, range)).toEqual({ text: '10', value: 10, changed: true });
    expect(commitNumber('500', 20, range)).toEqual({ text: '100', value: 100, changed: true });
  });

  it('gives the value back when the text holds no number', () => {
    expect(commitNumber('', 20, range)).toEqual({ text: '20', value: 20, changed: false });
    expect(commitNumber('-', 20, range)).toEqual({ text: '20', value: 20, changed: false });
  });

  it('reports no change when the commit lands on the current value', () => {
    expect(commitNumber('20', 20, range).changed).toBe(false);
    expect(commitNumber('5', 10, range)).toEqual({ text: '10', value: 10, changed: false });
    expect(commitNumber('1.', 1, { min: 0, max: 5 })).toEqual({
      text: '1',
      value: 1,
      changed: false,
    });
  });

  it('rounds a decimal in integer mode, to the nearest whole number', () => {
    const whole = { ...range, integer: true };
    expect(commitNumber('2.5', 1, { min: 0, max: 9, integer: true }).value).toBe(3);
    expect(commitNumber('20.4', 99, whole).value).toBe(20);
    expect(commitNumber('20.6', 99, whole).value).toBe(21);
  });

  it('rounds before it clamps', () => {
    const whole = { ...range, integer: true };
    expect(commitNumber('9.6', 50, whole).value).toBe(10);
    expect(commitNumber('9.4', 50, whole).value).toBe(10);
    expect(commitNumber('100.4', 50, whole).value).toBe(100);
    // A bound that is not whole is the result: the rounded 101 is clamped, not rounded again.
    expect(commitNumber('100.6', 50, { min: 10, max: 100.5, integer: true }).value).toBe(100.5);
  });

  it('leaves decimals alone outside integer mode', () => {
    expect(commitNumber('2.5', 1, { min: 0, max: 9 }).value).toBe(2.5);
  });
});

describe('typedNumber', () => {
  it('returns a number in range and nothing on the way to one', () => {
    expect(typedNumber('50', range)).toBe(50);
    expect(typedNumber('5', range)).toBeUndefined();
    expect(typedNumber('', range)).toBeUndefined();
    expect(typedNumber('-', range)).toBeUndefined();
  });

  it('refuses a decimal in integer mode and takes a whole number', () => {
    const whole = { min: 0, max: 100, integer: true };
    expect(typedNumber('2.5', whole)).toBeUndefined();
    expect(typedNumber('2.', whole)).toBe(2);
    expect(typedNumber('25', whole)).toBe(25);
    expect(typedNumber('2.5', { min: 0, max: 100 })).toBe(2.5);
  });
});
