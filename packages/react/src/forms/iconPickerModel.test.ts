import { describe, expect, it } from 'vitest';
import {
  ICON_GRID_CAP,
  filterIconNames,
  iconQuery,
  mergeIconNames,
  moveInIconGrid,
} from './iconPickerModel';

const names = (count: number) => Array.from({ length: count }, (_, index) => `icon-${index}`);

describe('iconQuery', () => {
  it('ignores case and the spaces around, and reads a space as a hyphen', () => {
    expect(iconQuery('  Arrow Down ')).toBe('arrow-down');
    expect(iconQuery('arrow   down')).toBe('arrow-down');
    expect(iconQuery('arrow-down')).toBe('arrow-down');
    expect(iconQuery('')).toBe('');
  });
});

describe('filterIconNames', () => {
  const list = ['arrow-down', 'arrow-up', 'house', 'Server'];

  it('keeps every name, in order, for an empty search', () => {
    expect(filterIconNames(list, '')).toEqual({ shown: list, count: 4 });
    expect(filterIconNames(list, '   ')).toEqual({ shown: list, count: 4 });
  });

  it('finds a hyphenated name from words separated by a space, case ignored', () => {
    expect(filterIconNames(list, 'Arrow down').shown).toEqual(['arrow-down']);
    expect(filterIconNames(list, 'arrow-down').shown).toEqual(['arrow-down']);
    expect(filterIconNames(list, 'ARROW').shown).toEqual(['arrow-down', 'arrow-up']);
    expect(filterIconNames(list, 'server').shown).toEqual(['Server']);
  });

  it('finds nothing for a search no name holds', () => {
    expect(filterIconNames(list, 'zebra')).toEqual({ shown: [], count: 0 });
  });

  it('draws at most the cap and counts every match', () => {
    const many = names(1700);
    const all = filterIconNames(many, '');
    expect(all.shown).toHaveLength(ICON_GRID_CAP);
    expect(all.shown[0]).toBe('icon-0');
    expect(all.count).toBe(1700);
    const some = filterIconNames(many, 'icon-1');
    expect(some.shown).toHaveLength(ICON_GRID_CAP);
    expect(some.count).toBe(many.filter((name) => name.includes('icon-1')).length);
    expect(filterIconNames(names(ICON_GRID_CAP), '').shown).toHaveLength(ICON_GRID_CAP);
  });
});

describe('mergeIconNames', () => {
  it('puts the short list first, then the rest, each name once', () => {
    expect(mergeIconNames(['house', 'server'], ['activity', 'house', 'zap', 'server'])).toEqual([
      'house',
      'server',
      'activity',
      'zap',
    ]);
  });

  it('is the short list alone when nothing is loaded', () => {
    expect(mergeIconNames(['house', 'server'], undefined)).toEqual(['house', 'server']);
  });
});

describe('moveInIconGrid', () => {
  // 10 cells in rows of 4:  0 1 2 3 / 4 5 6 7 / 8 9
  const grid = { count: 10, columns: 4 };
  const ltr = { ...grid, rtl: false };
  const rtl = { ...grid, rtl: true };

  it('moves one cell along the line, the arrows flipped in right to left', () => {
    expect(moveInIconGrid(5, 'ArrowRight', ltr)).toBe(6);
    expect(moveInIconGrid(5, 'ArrowLeft', ltr)).toBe(4);
    expect(moveInIconGrid(5, 'ArrowRight', rtl)).toBe(4);
    expect(moveInIconGrid(5, 'ArrowLeft', rtl)).toBe(6);
  });

  it('runs from the end of a row to the start of the next, and stops at the ends', () => {
    expect(moveInIconGrid(3, 'ArrowRight', ltr)).toBe(4);
    expect(moveInIconGrid(4, 'ArrowLeft', ltr)).toBe(3);
    expect(moveInIconGrid(9, 'ArrowRight', ltr)).toBe(9);
    expect(moveInIconGrid(0, 'ArrowLeft', ltr)).toBe(0);
  });

  it('moves one row up and down, and stays where there is no cell', () => {
    expect(moveInIconGrid(5, 'ArrowDown', ltr)).toBe(9);
    expect(moveInIconGrid(5, 'ArrowUp', ltr)).toBe(1);
    expect(moveInIconGrid(1, 'ArrowUp', ltr)).toBe(1);
    expect(moveInIconGrid(6, 'ArrowDown', ltr)).toBe(6);
    expect(moveInIconGrid(5, 'ArrowDown', rtl)).toBe(9);
  });

  it('goes to the first and the last cell with Home and End', () => {
    expect(moveInIconGrid(5, 'Home', ltr)).toBe(0);
    expect(moveInIconGrid(5, 'End', ltr)).toBe(9);
    expect(moveInIconGrid(5, 'End', rtl)).toBe(9);
  });

  it('leaves the other keys alone', () => {
    expect(moveInIconGrid(5, 'Enter', ltr)).toBeUndefined();
    expect(moveInIconGrid(5, 'a', ltr)).toBeUndefined();
  });

  it('handles an empty grid', () => {
    expect(moveInIconGrid(0, 'ArrowRight', { count: 0, columns: 4, rtl: false })).toBeUndefined();
  });
});
