import { useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';
import { directionOf, type Direction } from './direction';

/** Side of the anchor a floating panel opens on, as the screen sees it. */
export type AnchorSide = 'top' | 'right' | 'bottom' | 'left';

/**
 * The side a placement asks for: a physical one, or `start` and `end`, which follow the anchor's
 * reading direction (`end` is the right of the anchor, and its left under `dir="rtl"`).
 */
export type PlacementSide = AnchorSide | 'start' | 'end';

/**
 * Alignment with the anchor for the `top` and `bottom` sides: the edges the text starts at
 * (`start`: left edges, right edges under `dir="rtl"`), centers, or the edges it ends at (`end`).
 * The `left`, `right`, `start` and `end` sides always center the panel vertically.
 */
export type AnchorAlign = 'start' | 'center' | 'end';

export type AnchorPlacement = {
  /** Default `bottom`. */
  side?: PlacementSide;
  /** Default `center`. */
  align?: AnchorAlign;
  /** Gap between the anchor and the panel, in px. Default 0. */
  offset?: number;
  /** Give the panel the anchor's width, as a listbox under its field. */
  matchWidth?: boolean;
  /**
   * Never move the panel over the anchor, for a field the user types in while its list is open.
   * `--anchor-room` then says how tall the panel can be on its side, and the panel's content
   * holds itself to it (`FIELD_LISTBOX_HEIGHT`).
   */
  keepClear?: boolean;
};

/** The part of a `DOMRect` a placement reads. */
export type AnchorRect = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left' | 'width' | 'height'>;

export type BoxSize = { width: number; height: number };

/** What collision handling needs: the panel's size, once it is on screen, and the viewport's. */
export type AnchorBounds = { panel: BoxSize; viewport: BoxSize };

// Gap kept between the screen edge and a panel moved back inside it, or an `end`-aligned one.
const VIEWPORT_MARGIN = 16;

const OPPOSITE: Record<AnchorSide, AnchorSide> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
};

// `start` and `end` seen from the other side of the line, for `rtl`.
const SWAPPED = { start: 'end', end: 'start' } as const;

/** `side` as the screen sees it, for an anchor read in `direction`. */
const physicalSide = (side: PlacementSide, direction: Direction): AnchorSide => {
  if (side === 'start') return direction === 'rtl' ? 'right' : 'left';
  if (side === 'end') return direction === 'rtl' ? 'left' : 'right';
  return side;
};

const isVertical = (side: AnchorSide) => side === 'top' || side === 'bottom';

// Room between the anchor, offset included, and the edge of the viewport on `side`.
const roomOn = (side: AnchorSide, rect: AnchorRect, offset: number, viewport: BoxSize) => {
  if (side === 'top') return rect.top - offset;
  if (side === 'bottom') return viewport.height - rect.bottom - offset;
  if (side === 'left') return rect.left - offset;
  return viewport.width - rect.right - offset;
};

/**
 * The side a panel opens on: `placement.side`, unless the viewport would cut the panel there
 * and the opposite side has more room. Without `bounds`, always `placement.side`.
 */
export function resolveSide(
  rect: AnchorRect,
  { side: requested = 'bottom', offset = 0 }: AnchorPlacement = {},
  bounds?: AnchorBounds,
  direction: Direction = 'ltr'
): AnchorSide {
  const side = physicalSide(requested, direction);
  if (!bounds) return side;
  const needed = isVertical(side) ? bounds.panel.height : bounds.panel.width;
  const room = roomOn(side, rect, offset, bounds.viewport);
  if (needed <= room) return side;
  const opposite = OPPOSITE[side];
  return roomOn(opposite, rect, offset, bounds.viewport) > room ? opposite : side;
}

// How far to move a panel spanning `start` to `start + size` on an axis of `length`: nothing
// while it is all in view, else enough to bring it 16px inside, its start edge first when it
// is longer than the viewport.
const clampShift = (start: number, size: number, length: number) => {
  if (start >= 0 && start + size <= length) return 0;
  const clamped = Math.max(VIEWPORT_MARGIN, Math.min(start, length - VIEWPORT_MARGIN - size));
  return clamped - start;
};

const withShift = (style: CSSProperties, shift: number): CSSProperties =>
  shift ? ({ ...style, '--anchor-shift': `${shift}px` } as CSSProperties) : style;

/**
 * The `position: fixed` style that puts a panel on `side` of an anchor whose viewport rect is
 * `rect`. A panel aligned to the right edges (`end`, or `start` in `rtl`) also gets a `maxWidth`
 * that keeps it 16px from the left of the screen. Any other, once measured as wide as the screen
 * less 16px on each side, gets that width as its `maxWidth`, unless it matches the anchor's
 * width. The style sets `--anchor-width` too, for a part of the panel that points at the anchor
 * (an arrow).
 *
 * With `bounds`, collisions with the viewport: the panel flips to the opposite side when the
 * viewport would cut it on its own (`resolveSide`), and one the viewport cuts on the other
 * axis moves back inside, 16px from the edge. A panel that is all in view stays where its
 * placement puts it. A moved panel's style sets `--anchor-shift`, how far it moved along
 * the anchor, so an arrow can keep pointing at the anchor.
 *
 * A panel that fits neither above nor below its anchor moves back inside along the height too,
 * over the anchor, unless `keepClear`. One as tall as the screen less 16px on each side is held
 * to that height and scrolls. Neither keeps its arrow, which would point at nothing or scroll
 * away: `--anchor-arrow` (`none`) hides it.
 *
 * `direction` is the anchor's: in `rtl` the `start` and `end` sides and alignments swap.
 */
export function anchoredStyle(
  rect: AnchorRect,
  placement: AnchorPlacement = {},
  bounds?: AnchorBounds,
  direction: Direction = 'ltr'
): CSSProperties {
  const { align: logicalAlign = 'center', offset = 0, matchWidth = false } = placement;
  const align =
    direction === 'rtl' && logicalAlign !== 'center' ? SWAPPED[logicalAlign] : logicalAlign;
  const side = resolveSide(rect, placement, bounds, direction);
  const style = { '--anchor-width': `${rect.width}px` } as CSSProperties;
  if (matchWidth) style.width = rect.width;
  if (bounds) {
    // `>=`: a panel already held to the screen keeps its maxHeight on the next measure.
    const screen = bounds.viewport.height - 2 * VIEWPORT_MARGIN;
    if (bounds.panel.height >= screen) {
      style.maxHeight = screen;
      style.overflowY = 'auto';
      // The arrow sticks out of the panel: it would scroll with the content, half cut.
      Object.assign(style, { '--anchor-arrow': 'none' });
    }
  }

  if (!isVertical(side)) {
    const centerY = rect.top + rect.height / 2;
    const shift = bounds
      ? clampShift(centerY - bounds.panel.height / 2, bounds.panel.height, bounds.viewport.height)
      : 0;
    style.top = centerY + shift;
    if (side === 'right') {
      style.left = rect.right + offset;
      style.transform = 'translateY(-50%)';
    } else {
      style.left = rect.left - offset;
      style.transform = 'translate(-100%, -50%)';
    }
    return withShift(style, shift);
  }

  const shiftX = align === 'end' ? '-100%' : align === 'center' ? '-50%' : '0';
  const left =
    align === 'end' ? rect.right : align === 'center' ? rect.left + rect.width / 2 : rect.left;
  let shift = 0;
  if (bounds) {
    const width = bounds.panel.width;
    const start = align === 'end' ? left - width : align === 'center' ? left - width / 2 : left;
    shift = clampShift(start, width, bounds.viewport.width);
  }
  style.left = left + shift;
  if (align === 'end') style.maxWidth = rect.right - VIEWPORT_MARGIN;
  else if (bounds && !matchWidth) {
    // `>=`: a panel already narrowed to the screen keeps its maxWidth on the next measure.
    const screen = bounds.viewport.width - 2 * VIEWPORT_MARGIN;
    if (bounds.panel.width >= screen) style.maxWidth = screen;
  }
  let top = side === 'top' ? rect.top - offset : rect.bottom + offset;
  if (bounds) {
    const { panel, viewport } = bounds;
    const room = roomOn(side, rect, offset, viewport);
    if (placement.keepClear) {
      // Whole pixels, as the panel is measured: a fraction would let it grow back and flip.
      Object.assign(style, { '--anchor-room': `${Math.floor(room)}px` });
    } else if (panel.height > room) {
      // `resolveSide` picked the side with more room, so it fits on neither.
      top += clampShift(side === 'top' ? top - panel.height : top, panel.height, viewport.height);
      Object.assign(style, { '--anchor-arrow': 'none' });
    }
  }
  style.top = top;
  if (side === 'top') style.transform = `translate(${shiftX}, -100%)`;
  else if (shiftX !== '0') style.transform = `translateX(${shiftX})`;
  return withShift(style, shift);
}

type Point = { x: number; y: number };

type Place = { anchor: AnchorRect; viewport: BoxSize };

type Measures = Place & {
  panel: BoxSize | null;
  origin: Point;
  direction: Direction;
};

const placeOf = (anchor: HTMLElement): Place => ({
  anchor: anchor.getBoundingClientRect(),
  // The box fixed elements are laid out in: the viewport without its scrollbars.
  viewport: {
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  },
});

const sameSize = (a: BoxSize | null, b: BoxSize | null) =>
  a === b || (!!a && !!b && a.width === b.width && a.height === b.height);

// The anchor has not moved, in a viewport that has not changed.
const samePlace = (a: Place, b: Place) =>
  a.anchor.top === b.anchor.top &&
  a.anchor.left === b.anchor.left &&
  sameSize(a.anchor, b.anchor) &&
  sameSize(a.viewport, b.viewport);

const sameMeasures = (a: Measures | null, b: Measures) =>
  !!a &&
  samePlace(a, b) &&
  sameSize(a.panel, b.panel) &&
  a.origin.x === b.origin.x &&
  a.origin.y === b.origin.y &&
  a.direction === b.direction;

// A callback at each hundredth of the anchor that comes into sight or leaves it.
const EVERY_STEP = Array.from({ length: 101 }, (_, step) => step / 100);

/**
 * Calls `onMove`, once, when `anchor` has moved from `place` by a pixel or more (a hundredth of
 * its size for one its scroller cuts), whatever moved it, then watches no more: the caller watches
 * the new place. The browser does the comparing, so an anchor that stays costs nothing. Returns
 * the cleanup.
 *
 * It watches how much of the anchor shows in a box drawn around `place`, which any move out of it
 * changes, and how much shows on the screen, for an anchor its scroller cuts: one that comes
 * further into view shows as much of itself in the box as before.
 */
const watchPlace = (anchor: HTMLElement, place: Place, onMove: () => void) => {
  // Without one (an app's tests in jsdom), the panel still opens, but does not follow a move.
  if (typeof IntersectionObserver === 'undefined') return undefined;
  const { anchor: box, viewport } = place;
  // Whole pixels, outwards: a box a fraction too small would never hold the anchor.
  const around = [box.top, viewport.width - box.right, viewport.height - box.bottom, box.left]
    .map((inset) => `${-Math.floor(inset)}px`)
    .join(' ');
  let stopped = false;
  const stop = () => {
    stopped = true;
    observers.forEach((observer) => observer.disconnect());
  };
  const check = () => {
    if (stopped || samePlace(place, placeOf(anchor))) return;
    stop();
    onMove();
  };
  const observers = [around, '0px'].map(
    (rootMargin) =>
      new IntersectionObserver(check, { root: document, rootMargin, threshold: EVERY_STEP })
  );
  observers.forEach((observer) => observer.observe(anchor));
  return stop;
};

// The viewport point the fixed position of a panel in `container` is relative to: the
// container's padding box (its border doesn't count), or the viewport's own origin.
const originOf = (container: HTMLElement | undefined): Point => {
  if (!container) return { x: 0, y: 0 };
  const rect = container.getBoundingClientRect();
  return { x: rect.left + container.clientLeft, y: rect.top + container.clientTop };
};

// `style`, placed in the viewport, moved to the same spot relative to `origin`.
const fromOrigin = (style: CSSProperties, origin: Point): CSSProperties =>
  origin.x || origin.y
    ? {
        ...style,
        left: (style.left as number) - origin.x,
        top: (style.top as number) - origin.y,
      }
    : style;

export type AnchorPosition = {
  /** The panel's fixed-position style (see `anchoredStyle`), or `null` before the first measure. */
  style: CSSProperties | null;
  /** The side the panel opens on, once flipped (see `resolveSide`). */
  side: AnchorSide;
  /** The anchor's direction, for the panel to take (it is portaled out of the anchor's subtree). */
  direction: Direction;
  /** Callback ref for the panel, measured for the collision handling. */
  panelRef: (panel: HTMLElement | null) => void;
};

/**
 * Keeps a floating panel in place next to its anchor. While `open`, measures the anchor and
 * the panel, and measures them again on a window resize, on any scroll (capture phase, so a
 * scrolling container counts as much as the page) and when either changes size (a web font
 * swap, a new label, a filtered list): a border-box `ResizeObserver`, since the default
 * content box misses padding changes. An anchor that moves and keeps its size, pushed by an error
 * message that arrives above it, is measured again too, whichever component moved it
 * (`watchPlace`).
 *
 * The panel opens where `placement` says, then, once measured, flips or moves to stay in the
 * viewport (see `anchoredStyle`). Closed, it keeps the last position, so a panel fading out
 * stays in place. It measures in a layout effect, so the panel is placed before the browser
 * paints it. Pass another ref object to anchor the panel to another element.
 *
 * `anchorRef` may point at another element while the panel stays open (a tooltip that follows
 * the focus from one mark to the next): the hook reads it after every commit, and measures the
 * new element before the browser paints. Whoever moves the ref re-renders the panel's component
 * in the same update, which is what makes the hook look again.
 *
 * Before its first measure the hook gives the anchor's `direction` and the `side` that follows
 * from it, as read at mount, so a panel kept mounted while hidden already waits on the side it
 * will open on (not yet flipped: that needs the measures).
 *
 * A panel rendered in `container`, the element of a modal dialog (`usePortalContainer`), is
 * placed relative to that element's origin rather than the viewport's, which is what its
 * fixed position means once the container has a transform (the sliding Drawer panel).
 *
 * Internal to the package, not exported.
 */
export function useAnchorPosition(
  anchorRef: RefObject<HTMLElement | null>,
  open: boolean,
  placement: AnchorPlacement,
  container?: HTMLElement | null
): AnchorPosition {
  const [measures, setMeasures] = useState<Measures | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  // Set when the anchor wasn't attached yet: a compound component's trigger written after
  // its panel gets its ref after the panel's layout effect ran. Re-runs the effect once.
  const [missed, setMissed] = useState(false);
  // The element the ref points at, read after every commit while open: the ref is a mutable box
  // the host can move to another element, which re-renders this panel but changes none of the
  // effect's other dependencies. The state moves only with the element, so this does not loop.
  const [followed, setFollowed] = useState<HTMLElement | null>(null);
  // After every commit on purpose, as `useParentDirection` does.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (open) setFollowed(anchorRef.current);
  });
  // The anchor's direction before the first measure, read when the hook mounts (and when it is
  // given another ref): from the first open on, `measures` carries it. A panel kept mounted
  // while hidden (the tooltip) has a side before it ever opens, and in `rtl` the `start` and
  // `end` sides are the other way round.
  const [restDirection, setRestDirection] = useState<Direction>('ltr');
  useLayoutEffect(() => {
    const element = anchorRef.current;
    if (element) setRestDirection(directionOf(element));
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!open) return;
    const anchor = anchorRef.current;
    if (!anchor) {
      setMissed(true);
      return;
    }
    let watched: Measures | undefined;
    let unwatch: (() => void) | undefined;
    const measure = () => {
      const next: Measures = {
        ...placeOf(anchor),
        // Layout size, which the panel's own translate doesn't change.
        panel: panel && { width: panel.offsetWidth, height: panel.offsetHeight },
        origin: originOf(container ?? undefined),
        direction: directionOf(anchor),
      };
      // Most scrolls happen in containers the anchor isn't in: don't re-render for nothing.
      setMeasures((prev) => (sameMeasures(prev, next) ? prev : next));
      if (!watched || !samePlace(watched, next)) {
        unwatch?.();
        watched = next;
        unwatch = watchPlace(anchor, next, measure);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    const observer = new ResizeObserver(measure);
    observer.observe(anchor, { box: 'border-box' });
    if (panel) observer.observe(panel, { box: 'border-box' });
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      observer.disconnect();
      unwatch?.();
    };
  }, [open, anchorRef, followed, missed, panel, container]);

  if (!measures) {
    return {
      style: null,
      side: physicalSide(placement.side ?? 'bottom', restDirection),
      direction: restDirection,
      panelRef: setPanel,
    };
  }
  const bounds = measures.panel
    ? { panel: measures.panel, viewport: measures.viewport }
    : undefined;
  return {
    style: fromOrigin(
      anchoredStyle(measures.anchor, placement, bounds, measures.direction),
      measures.origin
    ),
    side: resolveSide(measures.anchor, placement, bounds, measures.direction),
    direction: measures.direction,
    panelRef: setPanel,
  };
}
