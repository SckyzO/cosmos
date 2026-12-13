import type { DataTablePagination } from './types';

/**
 * Whether a `DataTable` draws its pagination footer, given its `pagination` prop. `true` always
 * does, `false` never does, and `'auto'` does when there is more than one page or when the footer
 * holds a page-size select, which the reader may want to change on one page too.
 */
export const showPaginationFooter = (
  pagination: DataTablePagination,
  totalPages: number,
  hasPageSizeSelect: boolean
): boolean => {
  if (pagination === 'auto') return totalPages > 1 || hasPageSizeSelect;
  return pagination;
};
