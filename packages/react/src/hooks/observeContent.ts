/**
 * Calls `measure` when `node`, or a child it has now, changes size. With `also`, a second element
 * that shares its scroll, the same for that one, and when anything in the two changes: rows and
 * cells that come and go, a text. Something that runs out of a cell changes the size of none of
 * them, only how far they scroll. Returns what stops it.
 *
 * Internal to the package, not exported.
 */
export const observeContent = (
  node: HTMLElement,
  also: HTMLElement | null | undefined,
  measure: () => void
) => {
  const nodes = also ? [node, also] : [node];
  const sizes = new ResizeObserver(measure);
  for (const n of nodes) {
    sizes.observe(n);
    for (const child of n.children) sizes.observe(child);
  }
  if (!also) return () => sizes.disconnect();
  const changes = new MutationObserver((records) => {
    for (const { target, addedNodes, removedNodes } of records) {
      if (!nodes.some((n) => n === target)) continue;
      for (const n of removedNodes) if (n instanceof Element) sizes.unobserve(n);
      for (const n of addedNodes) if (n instanceof Element && n.isConnected) sizes.observe(n);
    }
    measure();
  });
  for (const n of nodes) {
    changes.observe(n, { childList: true, characterData: true, subtree: true });
  }
  return () => {
    sizes.disconnect();
    changes.disconnect();
  };
};
