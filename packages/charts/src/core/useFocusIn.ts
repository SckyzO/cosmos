import { useCallback, useInsertionEffect, useRef, type RefObject } from 'react';

/**
 * The `ref` of the element that holds a chart's marks: `onFocusIn` hears each element inside it
 * that takes the focus, itself included. Read from the DOM, not from React's `onFocus`: an overlay
 * that closes gives the focus back while React commits, when it reports none, and the mark would
 * keep the focus with no ring. `ref` is filled with the same element.
 *
 * On an HTML element: an SVG one that listens to the focus becomes a Tab stop in Chromium.
 */
export const useFocusIn = <Root extends HTMLElement>(
  onFocusIn: (target: Element) => void,
  ref?: RefObject<Root | null>
) => {
  const latest = useRef(onFocusIn);
  useInsertionEffect(() => {
    latest.current = onFocusIn;
  });
  // Stable: a ref that changes is detached for the length of the commit, and would miss the focus.
  return useCallback(
    (root: Root | null) => {
      if (!root) return;
      if (ref) ref.current = root;
      const listen = (event: Event) => latest.current(event.target as Element);
      root.addEventListener('focusin', listen);
      return () => {
        root.removeEventListener('focusin', listen);
        if (ref) ref.current = null;
      };
    },
    [ref]
  );
};
