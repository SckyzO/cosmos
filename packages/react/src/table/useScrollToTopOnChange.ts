import { useLayoutEffect, useRef, type RefObject } from 'react';
import { pageScroller } from './pageScroller';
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
 * With `pageRef` (the root of a table with `stickyHeader="page"`) it is the page that scrolls: it
 * goes back to the top of the table when that is above where the header stays, and stays put when
 * the top is in view or further down. The root's `scroll-margin-top` is the room above the header.
 *
 * Internal to the package, not exported.
 */
export const useScrollToTopOnChange = (
  scrollerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  shown: ShownRows,
  pageRef: RefObject<HTMLElement | null> | null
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
    const root = pageRef?.current;
    if (!root) {
      scrollerRef.current.scrollTop = 0;
      return;
    }
    const { scroller, top } = pageScroller(root);
    const above =
      top + parseFloat(getComputedStyle(root).scrollMarginTop) - root.getBoundingClientRect().top;
    if (above > 0) scroller.scrollTop -= above;
  });
};
