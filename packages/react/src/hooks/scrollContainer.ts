// Internal to the package. Not exported from the barrel.

/**
 * The scroll container an element sits in: its nearest scrolling ancestor, or `null` when the
 * page scrolls on the window.
 */
export const scrollContainerOf = (element: HTMLElement): HTMLElement | null => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
};
