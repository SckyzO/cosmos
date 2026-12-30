/**
 * What scrolls `element` up and down with the page: its nearest ancestor that scrolls that way
 * (the content of a `Shell`), or the document. `top` is where its view starts in the window.
 *
 * Internal to the package, not exported.
 */
export const pageScroller = (element: Element): { scroller: Element; top: number } => {
  const page = document.scrollingElement ?? document.documentElement;
  // The window takes the overflow of <body> for its own, unless <html> has one. Then <body> scrolls
  // only with a height: `overflow-x: hidden` on both makes it `auto` up and down too.
  const { body, documentElement: html } = document;
  const bodyScrolls =
    getComputedStyle(html).overflowY !== 'visible' && body.scrollHeight > body.clientHeight;
  for (let el = element.parentElement; el && el !== page; el = el.parentElement) {
    if (el === body && !bodyScrolls) break;
    if (/auto|scroll/.test(getComputedStyle(el).overflowY)) {
      return { scroller: el, top: el.getBoundingClientRect().top + el.clientTop };
    }
  }
  return { scroller: page, top: 0 };
};
