import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';
import type { LogLineId } from './types';

/** Where a line is in the scroller, its details included, in px. */
export type LineBox = { top: number; bottom: number };

/** The lines as they are laid out now: what finds the one being read when that changes. */
export type LaidOutLines = {
  /** The line at `top`, in px from the start of the scroller. */
  at: (top: number) => { id: LogLineId; box: LineBox } | null;
  /** Where the line `id` is, or `null` once it is gone. */
  boxOf: (id: LogLineId) => LineBox | null;
};

type FollowEndOptions = {
  scrollerRef: RefObject<HTMLElement | null>;
  /** What the scroller holds. It may grow after the render: a wrapped line, a row that opens. */
  contentRef: RefObject<HTMLElement | null>;
  /** Whether the log stays at its end. */
  follow: boolean;
  /** Called when the reader leaves the end (`false`) or comes back to it (`true`). */
  onFollow: (follow: boolean) => void;
  /** Whether the reader's scroll changes `follow`. Default `true`. */
  live?: boolean;
  /** The end is the bottom (default), or the top when the newest lines come first. */
  bottom?: boolean;
  rowHeight: number;
  /** Whether long lines wrap: a change lays the lines out anew. */
  wrap?: boolean;
  /** Given, the line being read stays in view when the lines are laid out anew. */
  lines?: LaidOutLines;
  /** Called once the position is set here, a frame before its scroll event. */
  onMove?: () => void;
};

/**
 * Within this many rows of the end, a paused log is read from its end. It takes in the strip of
 * "Jump to latest", which the log leaves free when it pauses.
 */
const NEAR_END = 3;

type Place = {
  /** Measured from the bottom of the view and the end of the log, not from their top. */
  fromEnd: boolean;
  /** In px, from that end of the log. */
  distance: number;
  /**
   * The line at that edge of the view, and how much of it is past the edge, in px. None near the
   * newest line, where the distance says more, nor for a log that doesn't give its `lines`.
   */
  line: { id: LogLineId; into: number } | null;
};

const sizeOf = (el: HTMLElement) => `${el.offsetWidth}x${el.offsetHeight}`;

/**
 * The end of a log that grows: it stays there while `follow` is on, and only the reader's own scroll
 * turns it on or off. The browser scrolls too, to keep the position within a log that gets shorter
 * or a viewer that gets taller. `LogViewer` and `JobLog` share it.
 */
export const useFollowEnd = ({
  scrollerRef,
  contentRef,
  follow,
  onFollow,
  live = true,
  bottom = true,
  rowHeight,
  wrap,
  lines,
  onMove,
}: FollowEndOptions) => {
  // The position as our code, a change of content or the reader left it. Its scroll event comes a
  // frame later, and the text may have grown in between (a font that loads): an event that finds
  // the position there says nothing new.
  const settledAt = useRef(0);
  const settledSize = useRef('');
  // What is being read, from the top of the view or, near the newest line at the bottom, from the
  // end. It outlives a viewer tall enough to show every line, and gives the same lines back when it
  // is short again.
  const place = useRef<Place>({ fromEnd: false, distance: 0, line: null });
  // The place was put back, and the reader has not scrolled since. Wrapped rows out of view have an
  // estimated height, and take their own as they come near it: the place is put back again.
  const held = useRef(false);
  // How the lines were laid out when `place` was taken.
  const layout = useRef({ bottom, rowHeight, wrap });
  const laidOut = useRef(lines);
  useLayoutEffect(() => {
    laidOut.current = lines;
  });
  // The reader has just left the end, and the render that pauses is still to come. The end may move
  // before it: a row grows, a line arrives.
  const leaving = useRef(false);

  /** Takes the position for what is being read: after a change of content, or a scroll of ours. */
  const settle = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const top = el.scrollTop;
    settledAt.current = top;
    settledSize.current = sizeOf(el);
    held.current = false;
    const room = el.scrollHeight - el.clientHeight;
    if (room <= 0) return;
    const nearNewest = (bottom ? room - top : top) <= NEAR_END * rowHeight;
    const fromEnd = bottom && top > 0 && nearNewest;
    const first = nearNewest ? null : laidOut.current?.at(top);
    place.current = {
      fromEnd,
      distance: fromEnd ? room - top : top,
      line: first ? { id: first.id, into: top - first.box.top } : null,
    };
  }, [scrollerRef, bottom, rowHeight]);

  /** Puts what was being read back in view. */
  const putBack = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const { fromEnd, distance, line } = place.current;
    const box = line && laidOut.current?.boxOf(line.id);
    if (line && box) {
      // A row that got shorter keeps a part in view.
      const into = Math.min(line.into, box.bottom - box.top - 1);
      el.scrollTop = fromEnd ? box.bottom - into - el.clientHeight : box.top + into;
    } else {
      el.scrollTop = fromEnd ? el.scrollHeight - el.clientHeight - distance : distance;
    }
    settledAt.current = el.scrollTop;
    settledSize.current = sizeOf(el);
    held.current = true;
    onMove?.();
  }, [scrollerRef, onMove]);

  /** Goes to the end. */
  const stick = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = bottom ? el.scrollHeight : 0;
    settle();
    place.current = { fromEnd: bottom, distance: 0, line: null };
    onMove?.();
  }, [scrollerRef, bottom, settle, onMove]);

  /** To call after each render that may move the lines: stays at the end, or on what is read. */
  const sync = useCallback(() => {
    const left = leaving.current;
    // For one render only: a host that holds `follow` on has the next one go back to the end.
    leaving.current = false;
    const was = layout.current;
    layout.current = { bottom, rowHeight, wrap };
    if (follow && !left) {
      stick();
      return;
    }
    if (was.bottom !== bottom) {
      // The lines are the other way round: what was at the top of the view goes to the bottom of it.
      place.current = { ...place.current, fromEnd: !place.current.fromEnd };
      putBack();
    } else if (was.rowHeight !== rowHeight || was.wrap !== wrap) putBack();
    else settle();
  }, [follow, bottom, rowHeight, wrap, stick, putBack, settle]);

  const atEnd = useCallback(
    (el: HTMLElement) => {
      const distance = bottom ? el.scrollHeight - el.scrollTop - el.clientHeight : el.scrollTop;
      return distance <= Math.max(24, rowHeight);
    },
    [bottom, rowHeight]
  );

  /**
   * Goes to a position of the caller's, a line to show, and says whether it is at the end. If it
   * isn't, the caller pauses at once: the next line would take the log back before the scroll event.
   */
  const goTo = useCallback(
    (top: number) => {
      const el = scrollerRef.current;
      if (!el) return true;
      el.scrollTop = Math.max(0, top);
      settle();
      onMove?.();
      return atEnd(el);
    },
    [scrollerRef, settle, onMove, atEnd]
  );

  // The end moves after the render with a wrapped line, a row that grows, or a viewer whose own
  // size changes: stay on it, or on the lines being read.
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    const content = contentRef.current;
    if (!el || !content) return;
    const observer = new ResizeObserver(() => {
      if (follow) {
        if (!leaving.current) stick();
        return;
      }
      if (held.current || sizeOf(el) !== settledSize.current) putBack();
    });
    observer.observe(el);
    observer.observe(content);
    return () => observer.disconnect();
  }, [scrollerRef, contentRef, follow, stick, putBack]);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.scrollTop === settledAt.current) return;
    // The last position is past the end now: the browser brought it back, not the reader.
    if (settledAt.current > el.scrollHeight - el.clientHeight + 1) {
      settledAt.current = el.scrollTop;
      return;
    }
    settle();
    const end = atEnd(el);
    leaving.current = live && follow && !end;
    if (live && end !== follow) onFollow(end);
  };

  return { sync, settle, goTo, onScroll };
};
