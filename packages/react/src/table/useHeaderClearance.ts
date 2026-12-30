import { useLayoutEffect, type RefObject } from 'react';

/**
 * The classes of the scrolling area that go with `useHeaderClearance`: each row, and what it holds,
 * is scrolled into view with room for the header above it. Not the header of a table in an expanded
 * row: it stays in place in its own area, whose rows would scroll away.
 */
export const HEADER_CLEARANCE =
  '[&_tbody_tr]:scroll-mt-(--cosmos-table-head) [&_tbody_tr_*]:scroll-mt-(--cosmos-table-head) [&_tbody_tr_thead_*]:scroll-mt-0';

/**
 * Keeps what takes the focus in the rows of a scrolling area clear of its sticky header. Two parts:
 *
 * - `--cosmos-table-head`, the height of the header, which `HEADER_CLEARANCE` gives the rows as a
 *   scroll margin: what the browser scrolls into view (Tab, `scrollIntoView`) stops under the header
 *   and not behind it. The height follows the density, the text size and a title on two lines, hence
 *   a measure. Not a `scroll-padding` on the area: the header's own controls would be in the padded
 *   part, and Chromium scrolls the rows away to clear one that takes the focus;
 * - the row of a link or a control reached with the keyboard comes into view whole: the browser
 *   only looks at the control, and the row shows the focus of its link on all its height.
 *
 * Written on the element: the table does not render again. `headRowRef` is the header's row.
 *
 * Internal to the package, not exported.
 */
export const useHeaderClearance = (
  scrollerRef: RefObject<HTMLElement | null>,
  headRowRef: RefObject<HTMLElement | null>
) => {
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const head = headRowRef.current;
    if (!scroller || !head) return;
    const measure = () =>
      scroller.style.setProperty('--cosmos-table-head', `${head.offsetHeight}px`);
    const onFocusIn = ({ target }: FocusEvent) => {
      // Not on a click on a link or a button: the row would move from under the pointer. A text
      // field matches however it is reached, and its row is better whole to type in.
      if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
      const row = target.closest('tbody > tr');
      if (!row || !scroller.contains(row)) return;
      const { top, height } = row.getBoundingClientRect();
      const under = head.getBoundingClientRect().bottom - top;
      // A row higher than the room under the header stays where the browser puts its control.
      if (under > 0 && height <= scroller.clientHeight - head.offsetHeight) {
        scroller.scrollTop -= under;
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(head);
    scroller.addEventListener('focusin', onFocusIn);
    return () => {
      observer.disconnect();
      scroller.removeEventListener('focusin', onFocusIn);
    };
  }, [scrollerRef, headRowRef]);
};
