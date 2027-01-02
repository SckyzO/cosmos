import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';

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
  /** Called once the position is set here, a frame before its scroll event. */
  onMove?: () => void;
};

/**
 * Within this many rows of the end, a paused log is read from its end. It takes in the strip of
 * "Jump to latest", which the log leaves free when it pauses.
 */
const NEAR_END = 3;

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
  onMove,
}: FollowEndOptions) => {
  // The position as our code, a change of content or the reader left it. Its scroll event comes a
  // frame later, and the text may have grown in between (a font that loads): an event that finds
  // the position there says nothing new.
  const settledAt = useRef(0);
  const settledHeight = useRef(0);
  // What is being read: the distance from the end near it, from the start elsewhere. It outlives a
  // viewer tall enough to show every line, and gives the same lines back when it is short again.
  const place = useRef({ fromEnd: false, distance: 0 });
  // The reader has just left the end, and the render that pauses is still to come. The end may move
  // before it: a row grows, a line arrives.
  const leaving = useRef(false);

  /** Takes the position for what is being read: after a change of content, or a scroll of ours. */
  const settle = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const top = el.scrollTop;
    settledAt.current = top;
    settledHeight.current = el.offsetHeight;
    const room = el.scrollHeight - el.clientHeight;
    if (room <= 0) return;
    const fromEnd = bottom && top > 0 && room - top <= NEAR_END * rowHeight;
    place.current = { fromEnd, distance: fromEnd ? room - top : top };
  }, [scrollerRef, bottom, rowHeight]);

  /** Goes to the end. */
  const stick = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = bottom ? el.scrollHeight : 0;
    settle();
    place.current = { fromEnd: bottom, distance: 0 };
    onMove?.();
  }, [scrollerRef, bottom, settle, onMove]);

  /** To call after each render that may move the lines: stays at the end, or where the log is. */
  const sync = useCallback(() => {
    const left = leaving.current;
    // For one render only: a host that holds `follow` on has the next one go back to the end.
    leaving.current = false;
    if (follow && !left) stick();
    else settle();
  }, [follow, stick, settle]);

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
  // height changes: stay on it, or on the lines being read.
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    const content = contentRef.current;
    if (!el || !content) return;
    const observer = new ResizeObserver(() => {
      if (follow) {
        if (!leaving.current) stick();
        return;
      }
      if (el.offsetHeight === settledHeight.current) return;
      settledHeight.current = el.offsetHeight;
      const { fromEnd, distance } = place.current;
      el.scrollTop = fromEnd ? el.scrollHeight - el.clientHeight - distance : distance;
      settledAt.current = el.scrollTop;
      onMove?.();
    });
    observer.observe(el);
    observer.observe(content);
    return () => observer.disconnect();
  }, [scrollerRef, contentRef, follow, stick, onMove]);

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
