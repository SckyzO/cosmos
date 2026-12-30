import { useLayoutEffect, useRef, type RefObject } from 'react';
import { sameFilters, sameSort } from './pipeline';
import type { DataTableSort } from './types';

/** What decides which rows a DataTable shows, apart from `rows` themselves. */
export type ShownRows = {
  page: number;
  pageSize: number;
  showAll: boolean;
  sort: DataTableSort;
  searchValue: string;
  filters: Record<string, Set<string>>;
};

/**
 * Takes the scrolling area back to its first row when the page, the page size, "Show all", the
 * sort, the search or a filter changes, whoever changes it. Its place sideways stays. Compared by
 * content with what the last render saw, so new `rows` alone, or a host that builds its filters
 * again on every render, move nothing. A layout effect: no frame paints the new rows scrolled down.
 *
 * Internal to the package, not exported.
 */
export const useScrollToTopOnChange = (
  scrollerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  shown: ShownRows
) => {
  const last = useRef(shown);
  useLayoutEffect(() => {
    const seen = last.current;
    last.current = shown;
    if (
      !enabled ||
      !scrollerRef.current ||
      (seen.page === shown.page &&
        seen.pageSize === shown.pageSize &&
        seen.showAll === shown.showAll &&
        seen.searchValue === shown.searchValue &&
        sameSort(seen.sort, shown.sort) &&
        sameFilters(seen.filters, shown.filters))
    )
      return;
    scrollerRef.current.scrollTop = 0;
  });
};
