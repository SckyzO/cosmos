import { useLayoutEffect, type RefObject } from 'react';
import { observeContent } from '../hooks/observeContent';

// `stickyHeader="page"` of a DataTable. Internal: not re-exported.
//
// An element that scrolls sideways is what its content sticks to, so a header in the scrolling area
// cannot stick to the page. Here the body alone scrolls sideways and the header is a scrolling area
// of its own, next to it in the same `<table>`: it sticks to the page, and follows the body. The two
// cannot share the columns of one table layout, so each row is a fixed table of its own: with the
// same widths on its cells and the same width in all, every row shares the room the same way.
//
// On paper it is an ordinary table again, whose header repeats on each page.

// A sheet of the panel's colour right behind the header, which it follows: the fade of the header's
// edges is a mask, and the rows that pass under it would show there. It takes its height back from
// the header (`PAGE_HEAD`), so it has no room of its own.
const BACKING =
  "before:sticky before:top-[calc(var(--cosmos-table-top)+var(--cosmos-table-bar,0px))] before:z-10 before:block before:h-(--cosmos-table-head-height) before:bg-[var(--color-bg-panel)] before:content-[''] print:before:hidden";

/** The classes of the `<table>`, and of its rows (not of those of a table inside a cell). */
export const PAGE_TABLE = `${BACKING} [--cosmos-table-ch:1ch] [--cosmos-table-em:1em] not-print:block print:min-w-(--cosmos-table-min) [&>*>tr]:not-print:table [&>*>tr]:not-print:w-full [&>*>tr]:not-print:min-w-(--cosmos-table-min) [&>*>tr]:not-print:table-fixed [&>*>tr]:not-print:border-separate [&>*>tr]:not-print:border-spacing-0`;

// A line of no height, as wide as the content of the other of the two when that one is wider (a
// long word that runs out of its cell): both then scroll as far. See `useSidewaysSync`.
const EXTENT =
  "after:-mt-px after:block after:h-px after:w-[var(--cosmos-table-extent,0px)] after:content-[''] print:after:hidden";

/** The header, under the selection bar. It scrolls too (a wheel over it), with no scroll bar. */
export const PAGE_HEAD = `top-[calc(var(--cosmos-table-top)+var(--cosmos-table-bar,0px))] not-print:mt-[calc(-1*var(--cosmos-table-head-height,0px))] overflow-x-auto overflow-y-hidden ${EXTENT} [scrollbar-width:none] not-print:sticky not-print:block [&::-webkit-scrollbar]:hidden print:mask-none!`;

export const PAGE_BODY = `focus-visible:focus-indicator overflow-x-auto overflow-y-hidden ${EXTENT} not-print:block focus-visible:ring-inset print:mask-none!`;

/** What takes the focus in the cards stops under the selection bar: they have no header. */
export const PAGE_CARDS =
  '[&_li]:scroll-mt-[calc(var(--cosmos-table-top)+var(--cosmos-table-bar,0px))] [&_li_*]:scroll-mt-[calc(var(--cosmos-table-top)+var(--cosmos-table-bar,0px))]';

/**
 * The width of a column as a cell states it. `em` and `ch` are those of the table, as on a `<col>`:
 * a header cell and a body cell do not have the same text size.
 */
export const cellWidth = (width: string | undefined) => {
  // One digit is enough to tell `2em` from `2rem`, and a long number costs nothing.
  const atTable = width?.replace(/(\d)(em|ch)\b/g, '$1 * var(--cosmos-table-$2)');
  return atTable === width ? width : `calc(${atTable})`;
};

/** Written out: a table that is not laid out as one can lose its roles. */
export const PAGE_ROLES = {
  table: 'table',
  rowgroup: 'rowgroup',
  row: 'row',
  columnheader: 'columnheader',
  cell: 'cell',
} as const;

/** Those of a row under another one; empty in an ordinary table. */
export type RowRoles = Partial<Pick<typeof PAGE_ROLES, 'row' | 'cell'>>;

type PageHeaderOptions = {
  enabled: boolean;
  rootRef: RefObject<HTMLElement | null>;
  /** The box of the toolbar, which holds the selection bar while `barOpen`. */
  barRef: RefObject<HTMLElement | null>;
  barOpen: boolean;
  hasFooter: boolean;
};

/**
 * Measures what the header and the bar need, written on the root as it changes, with no render:
 *
 * - `--cosmos-table-bar`, the height of the selection bar, which the header sticks under;
 * - `--cosmos-table-foot`, the height of the pager. The root gives it as a padding, which the pager
 *   moves into: what sticks in the root stops at its padding, so with the last row and not over the
 *   pager.
 */
export const usePageHeader = ({
  enabled,
  rootRef,
  barRef,
  barOpen,
  hasFooter,
}: PageHeaderOptions) => {
  useLayoutEffect(() => {
    const root = rootRef.current;
    const bar = barRef.current;
    if (!enabled || !root || !bar) return;
    // The pager is the one <nav> that is a child of the root.
    const foot = hasFooter ? root.querySelector(':scope > nav') : null;
    const height = (el: Element | null) => `${el ? el.getBoundingClientRect().height : 0}px`;
    const measure = () => {
      root.style.setProperty('--cosmos-table-bar', height(barOpen ? bar : null));
      root.style.setProperty('--cosmos-table-foot', height(foot));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    if (foot) observer.observe(foot, { box: 'border-box' });
    return () => {
      observer.disconnect();
      root.style.removeProperty('--cosmos-table-bar');
      root.style.removeProperty('--cosmos-table-foot');
    };
  }, [enabled, rootRef, barRef, barOpen, hasFooter]);
};

/** Keeps the header and the body at the same place sideways, whichever of the two scrolls. */
export const useSidewaysSync = (
  enabled: boolean,
  headRef: RefObject<HTMLElement | null>,
  bodyRef: RefObject<HTMLElement | null>
) => {
  useLayoutEffect(() => {
    const head = headRef.current;
    const body = bodyRef.current;
    if (!enabled || !head || !body) return;
    // The place last given to each. A scroll event that finds its element there is the echo of the
    // other one: sent back, it would stop a scroll that has moved on since.
    const given = new Map<Element, number>();
    // Its own, not the one of a table around this one.
    const extend = (el: HTMLElement, width: number) =>
      el.style.setProperty('--cosmos-table-extent', `${width}px`);
    const bring = (to: HTMLElement, from: HTMLElement) => {
      if (to.scrollLeft === from.scrollLeft) return;
      to.scrollLeft = from.scrollLeft;
      // Its content is narrower: it gets the room it lacks.
      if (Math.abs(to.scrollLeft - from.scrollLeft) >= 1) {
        extend(to, from.scrollWidth);
        to.scrollLeft = from.scrollLeft;
      }
      given.set(to, to.scrollLeft);
    };
    const follow = (from: HTMLElement, to: HTMLElement) => () => {
      const echo = given.get(from) === from.scrollLeft;
      given.delete(from);
      if (!echo) bring(to, from);
    };
    // Other rows or columns: each is as wide as its content again, and the wider of the two leads.
    const settle = () => {
      extend(head, 0);
      extend(body, 0);
      if (head.scrollWidth > body.scrollWidth) bring(body, head);
      else bring(head, body);
    };
    const onHead = follow(head, body);
    const onBody = follow(body, head);
    settle();
    // Before `useOverflows` and `useScrollEdges`, which measure what this leaves.
    const stop = observeContent(head, body, settle);
    head.addEventListener('scroll', onHead, { passive: true });
    body.addEventListener('scroll', onBody, { passive: true });
    return () => {
      stop();
      head.removeEventListener('scroll', onHead);
      body.removeEventListener('scroll', onBody);
    };
  }, [enabled, headRef, bodyRef]);
};
