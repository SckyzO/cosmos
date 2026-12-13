import { describe, expect, it } from 'vitest';
import { showPaginationFooter } from './paginationFooter';

describe('showPaginationFooter', () => {
  it('always shows the footer with true', () => {
    expect(showPaginationFooter(true, 1, false)).toBe(true);
  });

  it('never shows it with false, whatever the pages and the page-size select', () => {
    expect(showPaginationFooter(false, 9, true)).toBe(false);
  });

  it('shows it with auto only past one page', () => {
    expect(showPaginationFooter('auto', 1, false)).toBe(false);
    expect(showPaginationFooter('auto', 2, false)).toBe(true);
  });

  it('shows it with auto when a page-size select is offered, even on one page', () => {
    expect(showPaginationFooter('auto', 1, true)).toBe(true);
  });
});
