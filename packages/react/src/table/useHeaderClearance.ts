import { useLayoutEffect, type RefObject } from 'react';

/**
 * Keeps what takes the focus in a scrolling area clear of its sticky header. Two parts:
 *
 * - a `scroll-padding-top` as high as the header, so what the browser scrolls into view (Tab, Page
 *   Down, `scrollIntoView`) stops under the header and not behind it. The height follows the
 *   density, the text size and a title on two lines, hence a measure;
 * - the row of a link or a control reached with the keyboard comes into view whole: the browser
 *   only looks at the control, and the row shows the focus of its link on all its height.
 *
 * Written on the element: nothing drawn depends on it, so the table does not render again.
 * `headRowRef` is the header's row.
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
    const measure = () => {
      scroller.style.scrollPaddingTop = `${head.offsetHeight}px`;
    };
    const onFocusIn = ({ target }: FocusEvent) => {
      // Not on a click: the row would move from under the pointer.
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
