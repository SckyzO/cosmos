import { describe, expect, it } from 'vitest';
import { canAddRow, reconcileKeys } from './repeaterModel';

const counter = () => (index: number) => `at${index}`;

describe('reconcileKeys', () => {
  it('keeps the keys of the rows that stay', () => {
    expect(reconcileKeys(['a', 'b', 'c'], 3, counter())).toEqual(['a', 'b', 'c']);
  });

  it('makes a key for each row that came in', () => {
    expect(reconcileKeys(['a'], 3, counter())).toEqual(['a', 'at1', 'at2']);
  });

  it('cuts the keys of the rows that went', () => {
    expect(reconcileKeys(['a', 'b', 'c'], 1, counter())).toEqual(['a']);
  });

  it('never gives two rows one key', () => {
    // `at1` moved to the front when the first row was removed; the row that comes in second
    // can't take it.
    expect(reconcileKeys(['at1'], 3, counter())).toEqual(['at1', 'at1-1', 'at2']);
  });

  it('starts from nothing', () => {
    expect(reconcileKeys([], 2, counter())).toEqual(['at0', 'at1']);
  });
});

describe('canAddRow', () => {
  it('has no limit without max', () => {
    expect(canAddRow(1000)).toBe(true);
  });

  it('stops at max', () => {
    expect(canAddRow(4, 5)).toBe(true);
    expect(canAddRow(5, 5)).toBe(false);
    expect(canAddRow(6, 5)).toBe(false);
  });
});
