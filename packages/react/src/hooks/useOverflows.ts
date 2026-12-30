import { useLayoutEffect, useState, type RefObject } from 'react';

/**
 * Whether the element's content overflows its box, so that it scrolls. Measured before the first
 * paint, then whenever the element, or a child it has at mount, changes size: a region that
 * scrolls is keyboard-reachable from its first frame (axe's `scrollable-region-focusable`).
 * `also` is a second element that shares its scroll: one of the two that overflows is enough.
 *
 * Internal to the package, not exported.
 */
export const useOverflows = (
  ref: RefObject<HTMLElement | null>,
  also?: RefObject<HTMLElement | null>
) => {
  const [overflows, setOverflows] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const nodes = also?.current ? [node, also.current] : [node];
    const measure = () =>
      setOverflows(
        nodes.some((n) => n.scrollHeight > n.clientHeight || n.scrollWidth > n.clientWidth)
      );
    // The ResizeObserver's first report comes after paint; measure now so the first frame is right.
    measure();
    const observer = new ResizeObserver(measure);
    for (const n of nodes) {
      observer.observe(n);
      for (const child of n.children) observer.observe(child);
    }
    return () => observer.disconnect();
  }, [ref, also]);
  return overflows;
};
