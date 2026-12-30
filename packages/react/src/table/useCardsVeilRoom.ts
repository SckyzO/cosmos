import { useLayoutEffect, useState, type RefObject } from 'react';

/**
 * The classes of the table's box while `useCardsVeilRoom` is true. `clip` cuts the corners as
 * `hidden` does, and is no scroll container. The minimum width is the one of `overflow-hidden`,
 * which lets the table be narrower than its content in a flex or grid parent; at no specificity, so
 * that a class of the app's wins.
 */
export const CARDS_VEIL_ROOM = 'max-sm:overflow-clip max-sm:[:where(&)]:min-w-0';

/**
 * Whether the box of the table can stop being a scroll container while its cards `reload`, so that
 * the spinner over them holds to the middle of what scrolls: the page, when the table is as high as
 * its cards. Not a box that cuts its cards (a height set by the app or by a flex parent), nor one
 * the app made scroll: the middle of that box is what the spinner has to hold to. Measured
 * once, when the reload starts.
 *
 * Internal to the package, not exported.
 */
export const useCardsVeilRoom = (rootRef: RefObject<HTMLElement | null>, reload: boolean) => {
  const [room, setRoom] = useState(false);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!reload || !root) return;
    const whole = root.scrollHeight - root.clientHeight <= 1;
    setRoom(whole && getComputedStyle(root).overflow === 'hidden');
    return () => setRoom(false);
  }, [rootRef, reload]);
  return room;
};
