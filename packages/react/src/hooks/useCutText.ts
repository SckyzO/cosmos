import { useLayoutEffect, useState } from 'react';

/**
 * Whether the one line of `text` in an element is cut by an ellipsis: a ref to put on the element
 * that truncates, and the answer. Measured before the first paint, then when the element changes
 * size, when `text` does and when a font arrives, which move the cut in a box of the same width.
 * An element laid out inline, as one that wraps can be, is never cut: its `clientWidth` is 0, and
 * the CSSOM lets its `scrollWidth` be the width of its text.
 *
 * Internal to the package, not exported.
 */
export const useCutText = (text: string) => {
  // The node in state, not a ref object: an element mounted anew in another wrapper is measured too.
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [cut, setCut] = useState(false);
  useLayoutEffect(() => {
    if (!node) return;
    const measure = () => setCut(node.clientWidth > 0 && node.scrollWidth > node.clientWidth);
    measure();
    // Some test environments have neither `ResizeObserver` nor `document.fonts`.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);
    document.fonts?.addEventListener('loadingdone', measure);
    return () => {
      observer?.disconnect();
      document.fonts?.removeEventListener('loadingdone', measure);
    };
  }, [node, text]);
  return [setNode, cut] as const;
};
