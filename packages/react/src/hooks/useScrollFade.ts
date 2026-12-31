import type { CSSProperties, RefObject } from 'react';
import { useScrollEdges } from './useScrollEdges';

/** How far in from an edge the fade reaches, for what has to stay clear of it. */
export const FADE_REM = 1.5;
const EDGE = `${FADE_REM}rem`;

/**
 * The style that fades the edges of a horizontally scrolling element, on the side that has more
 * to scroll to: a hint that the content goes on. The start edge is the right-hand one where the
 * element reads right to left. `undefined` while it all fits, and until the
 * first measure. `start: false` or `end: false` leaves that edge alone (a column pinned there).
 * Measured by `useScrollEdges`, which takes `also`.
 *
 * Internal to the package, not exported.
 */
export const useScrollFade = (
  ref: RefObject<HTMLElement | null>,
  {
    start: fadeStart = true,
    end: fadeEnd = true,
    also,
  }: { start?: boolean; end?: boolean; also?: RefObject<HTMLElement | null> } = {}
): CSSProperties | undefined => {
  const edges = useScrollEdges(ref, also);
  const start = fadeStart && edges.start;
  const end = fadeEnd && edges.end;
  if (!start && !end) return undefined;
  const mask = `linear-gradient(to ${edges.direction === 'rtl' ? 'left' : 'right'}, ${start ? 'transparent' : '#000'}, #000 ${EDGE}, #000 calc(100% - ${EDGE}), ${end ? 'transparent' : '#000'})`;
  return { maskImage: mask, WebkitMaskImage: mask };
};
