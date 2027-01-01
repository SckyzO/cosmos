import { useEffect, useState, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

/**
 * Whether the element scrolls down and holds nothing a keyboard can reach: it then takes the tab
 * stop itself, or its content could not be scrolled without a mouse.
 *
 * Internal to the package, not exported.
 */
export const useScrollTabStop = (ref: RefObject<HTMLElement | null>) => {
  const [tabStop, setTabStop] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () =>
      setTabStop(node.scrollHeight > node.clientHeight && !node.querySelector(FOCUSABLE));
    update();
    // The element resizes with the window, its content grows and gains or loses buttons.
    const resize = new ResizeObserver(update);
    resize.observe(node);
    const mutation = new MutationObserver(update);
    mutation.observe(node, { childList: true, subtree: true, attributes: true });
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [ref]);
  return tabStop;
};
