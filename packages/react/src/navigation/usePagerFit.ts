import { useLayoutEffect, useState, type RefObject } from 'react';

/** What the pager's room allows: whether its whole line fits, and whether the page numbers do. */
export type PagerFit = { stacked: boolean; short: boolean };

const FULL: PagerFit = { stacked: false, short: false };

// Browsers round a width to a fraction of a pixel (1/64 or 1/60): less than this is not a cut.
const ROUNDING = 0.05;

// The used width, before any transform: a dialog that opens scales what is inside it.
const px = (value: string) => parseFloat(value) || 0;
const widthOf = (element: Element) => px(getComputedStyle(element).width);

/**
 * How `nav` fits, measured on its full layout, which its `data-*` attributes are taken off for:
 * first the room the nav has, then, with `data-measuring`, the width each part takes on one line.
 */
const measureFit = (nav: HTMLElement, pages: HTMLElement | null): PagerFit => {
  const { stacked, short } = nav.dataset;
  delete nav.dataset.stacked;
  delete nav.dataset.short;
  const style = getComputedStyle(nav);
  const room =
    px(style.width) -
    px(style.paddingInlineStart) -
    px(style.paddingInlineEnd) -
    px(style.borderInlineStartWidth) -
    px(style.borderInlineEndWidth) +
    ROUNDING;
  const gap = px(style.columnGap);
  nav.dataset.measuring = '';
  const parts = [...nav.children].map(widthOf);
  const line = parts.reduce((sum, width) => sum + width, gap * (parts.length - 1));
  const fit = { stacked: line > room, short: pages !== null && widthOf(pages) > room };
  delete nav.dataset.measuring;
  if (stacked !== undefined) nav.dataset.stacked = stacked;
  if (short !== undefined) nav.dataset.short = short;
  return fit;
};

/**
 * Whether the pager has the room for its whole line, and for its row of page buttons (`pagesRef`).
 * Neither is a fixed width: they depend on the number of pages, the texts, the font and the
 * controls the app adds. Measured before the first paint, after each render, and when the nav, one
 * of its parts or any box around it changes size: in a box that sizes to its content, the short
 * form keeps that box small, and only a box further out tells that there is room again. Room that a
 * neighbour gives back in such a box is seen at the next render: give the box a width (`flex-1`) for
 * it to be seen at once. `hasInfo`
 * says whether the info is there, a part that may come after the first render. A server render and a browser without `ResizeObserver` start from the full
 * layout.
 *
 * Internal to the package, not exported.
 */
export const usePagerFit = (
  navRef: RefObject<HTMLElement | null>,
  pagesRef: RefObject<HTMLElement | null>,
  hasInfo: boolean
): PagerFit => {
  const [fit, setFit] = useState(FULL);

  const update = () => {
    const nav = navRef.current;
    // Out of the layout (a closed tab): nothing to fit, and the last answer stays.
    if (!nav || nav.clientWidth === 0) return;
    const next = measureFit(nav, pagesRef.current);
    setFit((prev) => (prev.stacked === next.stacked && prev.short === next.short ? prev : next));
  };

  // After each render: any of the texts, the page or the controls may have changed.
  useLayoutEffect(update);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    // In the next frame: the new layout changes the sizes being reported, which the browser would
    // log as an error ("ResizeObserver loop completed with undelivered notifications").
    let frame = 0;
    // Only a width counts: a list that grows on the page changes the height of the boxes around.
    const widths = new Map<Element, number>();
    const observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const { target, contentRect } of entries) {
        if (widths.get(target) !== contentRect.width) changed = true;
        widths.set(target, contentRect.width);
      }
      if (!changed) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    });
    for (const part of nav.children) observer.observe(part);
    for (let box: Element | null = nav; box; box = box.parentElement) observer.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    // `update` only reads the refs and sets the state: the first one does for every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navRef, pagesRef, hasInfo]);

  return fit;
};
