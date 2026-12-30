/**
 * Calls `measure` when `node`, or a child it has now, changes size. With `also`, a second element
 * that shares its scroll, the same for that one, and for the children it gets and loses later: the
 * rows of a table's body, which can be other ones of the same height. Returns what stops it.
 *
 * Internal to the package, not exported.
 */
export const observeContent = (
  node: HTMLElement,
  also: HTMLElement | null | undefined,
  measure: () => void
) => {
  const sizes = new ResizeObserver(measure);
  for (const n of also ? [node, also] : [node]) {
    sizes.observe(n);
    for (const child of n.children) sizes.observe(child);
  }
  const children =
    also &&
    new MutationObserver((records) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const n of removedNodes) if (n instanceof Element) sizes.unobserve(n);
        for (const n of addedNodes) if (n instanceof Element && n.isConnected) sizes.observe(n);
      }
      measure();
    });
  if (children) children.observe(also, { childList: true });
  return () => {
    sizes.disconnect();
    if (children) children.disconnect();
  };
};
