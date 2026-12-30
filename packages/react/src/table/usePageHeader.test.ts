import { describe, expect, it } from 'vitest';
import { cellWidth } from './usePageHeader';

describe('cellWidth', () => {
  it('leaves what does not depend on the text size of the cell', () => {
    for (const width of [undefined, '', '120px', '20%', '10rem', '1.5rem', 'calc(100% - 2rem)']) {
      expect(cellWidth(width)).toBe(width);
    }
  });

  it('gives em and ch the size of the table', () => {
    expect(cellWidth('12em')).toBe('calc(12 * var(--cosmos-table-em))');
    expect(cellWidth('.5ch')).toBe('calc(.5 * var(--cosmos-table-ch))');
    expect(cellWidth('calc(4em + 2rem)')).toBe('calc(calc(4 * var(--cosmos-table-em) + 2rem))');
  });

  it('takes no longer on a very long number', () => {
    const start = performance.now();
    cellWidth('0'.repeat(200_000));
    expect(performance.now() - start).toBeLessThan(200);
  });
});
