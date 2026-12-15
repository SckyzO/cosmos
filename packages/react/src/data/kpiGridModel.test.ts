import { describe, expect, it } from 'vitest';
import {
  KPI_CELL_CLASSES,
  KPI_GRID_CLASSES,
  KPI_GRID_STEPS,
  kpiGridLayout,
  kpiGridRows,
} from './kpiGridModel';

describe('KPI_GRID_STEPS', () => {
  it('fits two columns from 30rem and one more every 15rem, to six', () => {
    expect(KPI_GRID_STEPS).toEqual([
      { minRem: 30, columns: 2 },
      { minRem: 45, columns: 3 },
      { minRem: 60, columns: 4 },
      { minRem: 75, columns: 5 },
      { minRem: 90, columns: 6 },
    ]);
  });
});

describe('kpiGridRows', () => {
  // The spec's table: cards by columns that fit.
  const table: Record<number, Record<number, number[]>> = {
    3: { 2: [2, 1], 3: [3], 4: [3], 5: [3], 6: [3] },
    4: { 2: [2, 2], 3: [2, 2], 4: [4], 5: [4], 6: [4] },
    5: { 2: [2, 2, 1], 3: [3, 2], 4: [3, 2], 5: [5], 6: [5] },
    6: { 2: [2, 2, 2], 3: [3, 3], 4: [3, 3], 5: [3, 3], 6: [6] },
    7: { 2: [2, 2, 2, 1], 3: [3, 2, 2], 4: [4, 3], 5: [4, 3], 6: [4, 3] },
  };
  for (const [count, byColumns] of Object.entries(table))
    for (const [columns, rows] of Object.entries(byColumns))
      it(`${count} cards in ${columns} columns make ${rows.join(' + ')}`, () => {
        expect(kpiGridRows(Number(count), Number(columns))).toEqual(rows);
      });

  it('keeps one card on one row at any width', () => {
    for (let n = 1; n <= 6; n++) expect(kpiGridRows(1, n)).toEqual([1]);
  });

  it('balances twelve cards and never holds more than six to a row', () => {
    expect(kpiGridRows(12, 6)).toEqual([6, 6]);
    expect(kpiGridRows(13, 6)).toEqual([5, 4, 4]);
    for (let count = 1; count <= 40; count++)
      for (let columns = 1; columns <= 6; columns++) {
        const rows = kpiGridRows(count, columns);
        expect(rows.reduce((a, b) => a + b, 0)).toBe(count);
        expect(Math.max(...rows)).toBeLessThanOrEqual(columns);
        expect(Math.max(...rows) - Math.min(...rows)).toBeLessThanOrEqual(1);
      }
  });

  it('is empty with no card', () => {
    expect(kpiGridRows(0, 3)).toEqual([]);
  });
});

describe('kpiGridLayout', () => {
  it('gives each card the share of its row on a grid of the rows common multiple', () => {
    expect(kpiGridLayout(5, 3)).toEqual({ gridColumns: 6, spans: [2, 2, 2, 3, 3] });
    expect(kpiGridLayout(7, 6)).toEqual({ gridColumns: 12, spans: [3, 3, 3, 3, 4, 4, 4] });
  });

  it('uses one cell per card on a full row', () => {
    expect(kpiGridLayout(4, 4)).toEqual({ gridColumns: 4, spans: [1, 1, 1, 1] });
    expect(kpiGridLayout(2, 1)).toEqual({ gridColumns: 1, spans: [1, 1] });
  });

  it('fills every row of the grid, with no hole', () => {
    for (let count = 1; count <= 30; count++)
      for (let columns = 1; columns <= 6; columns++) {
        const { gridColumns, spans } = kpiGridLayout(count, columns);
        expect(spans).toHaveLength(count);
        const rows = kpiGridRows(count, columns);
        let at = 0;
        for (const size of rows) {
          const row = spans.slice(at, at + size);
          expect(row.reduce((a, b) => a + b, 0)).toBe(gridColumns);
          at += size;
        }
      }
  });
});

describe('the class strings', () => {
  // Tailwind reads the classes as written, so they stay literal: this keeps them with the steps.
  it('write the threshold and the column count of each step', () => {
    expect(KPI_GRID_CLASSES).toHaveLength(KPI_GRID_STEPS.length);
    expect(KPI_CELL_CLASSES).toHaveLength(KPI_GRID_STEPS.length);
    KPI_GRID_STEPS.forEach(({ minRem, columns }, i) => {
      expect(KPI_GRID_CLASSES[i]).toContain(`@min-[${minRem}rem]:`);
      expect(KPI_GRID_CLASSES[i]).toContain(`-${columns})`);
      expect(KPI_CELL_CLASSES[i]).toContain(`@min-[${minRem}rem]:`);
      expect(KPI_CELL_CLASSES[i]).toContain(`-${columns})`);
    });
  });
});
