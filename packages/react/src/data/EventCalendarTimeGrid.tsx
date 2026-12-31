import { clsx } from 'clsx';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { directionOf } from '../hooks/direction';
import { useElementWidth } from '../hooks/useElementWidth';
import { mergeRefs } from '../ui/mergeRefs';
import { isoDate, isoWeekday, sameDay, startOfDay, type CalendarFormats } from './calendar-dates';
import {
  DAY_MINUTES,
  HOUR_HEIGHT,
  MIN_EVENT_HEIGHT,
  SLOT_MINUTES,
  columnsFitting,
  compareEvents,
  firstStart,
  isAllDay,
  lastDay,
  layoutAllDay,
  layoutDay,
  minutesOfDay,
  minutesToPx,
  moveCursor,
  openHour,
  segmentOn,
  slotAt,
  type CursorKey,
  type DaySegment,
  type SlotCursor,
} from './calendar-grid';
import type { CalendarEvent } from './EventCalendar';
import type { EventCalendarLabels } from './labels';
import { wallDate } from './wallClock';
import {
  DayEventsPopover,
  EventChip,
  INTENT_CHIP,
  INTENT_CHIP_HOVER,
  INTENT_EDGE,
} from './EventCalendarChip';

// The week and day views: a grid of hours, one column per day, with a row for all-day events above
// it. Internal: EventCalendar draws it.

/** The gutter of hours, then one column per day. A week has seven columns, a day one. */
const COLUMNS: Record<number, string> = {
  1: 'grid-cols-[3.5rem_minmax(0,1fr)]',
  7: 'grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]',
};

const GRID_HEIGHT = (DAY_MINUTES / 60) * HOUR_HEIGHT;
const HALF = HOUR_HEIGHT / 2;
// A line at every hour and a fainter one at every half hour, in the color the column is set to.
const GRID_LINES = [
  `repeating-linear-gradient(to bottom, currentColor 0, currentColor 1px, transparent 1px, transparent ${HOUR_HEIGHT}px)`,
  `repeating-linear-gradient(to bottom, transparent 0, transparent ${HALF - 1}px, color-mix(in srgb, currentColor 55%, transparent) ${HALF - 1}px, color-mix(in srgb, currentColor 55%, transparent) ${HALF}px, transparent ${HALF}px, transparent ${HOUR_HEIGHT}px)`,
].join(', ');

// Room left on the end side of a group that has hidden events, for its "+N" button.
const MORE_ROOM = 32;
// An event shorter than this has no room for a second line: the title and the time share one.
const ONE_LINE_BELOW = 38;
// A line of a block's text (`text-xs`, `leading-snug`) and the block's padding, in px, at the
// default text size: what the title of a taller block may take, once the time has its line.
const BLOCK_LINE = 16.5;
const BLOCK_PADDING = 4;
const SLOT_HEIGHT = minutesToPx(SLOT_MINUTES);

const CURSOR_KEYS = new Set<string>([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
]);

const slotStart = (day: Date, minutes: number) =>
  wallDate(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 0, minutes);

const ROUND = { none: 'rounded-md', before: 'rounded-b-md', after: 'rounded-t-md', both: '' };

/** One timed event, drawn to fill its box in the grid. */
const TimedEvent = ({
  event,
  segment,
  height,
  fmt,
  labels,
  onClick,
}: {
  event: CalendarEvent;
  segment: DaySegment;
  height: number;
  fmt: CalendarFormats;
  labels: EventCalendarLabels;
  onClick?: (event: CalendarEvent) => void;
}) => {
  const intent = event.intent ?? 'brand';
  const oneLine = height < ONE_LINE_BELOW;
  // The title wraps over the lines the block has, the last one left to the time.
  const titleLines = Math.max(1, Math.floor((height - BLOCK_PADDING) / BLOCK_LINE) - 1);
  const start = fmt.time(event.start);
  const range = event.end ? fmt.timeRange(event.start, event.end) : start;
  const className = clsx(
    'flex h-full w-full min-w-0 overflow-hidden border-s-[3px] px-1.5 text-start text-xs text-gray-700 dark:text-gray-200',
    ROUND[segment.before ? (segment.after ? 'both' : 'before') : segment.after ? 'after' : 'none'],
    INTENT_CHIP[intent],
    INTENT_EDGE[intent],
    oneLine ? 'items-center gap-1.5' : 'flex-col py-0.5 leading-snug'
  );
  const content = (
    <>
      <span
        className={clsx(
          'font-medium',
          oneLine
            ? 'min-w-0 truncate'
            : // A block narrower than 6rem (events side by side) wraps at spaces only: cutting
              // its words would leave a letter or two on a line of their own.
              'line-clamp-(--title-lines) min-h-0 @min-[6rem]:break-words'
        )}
        style={oneLine ? undefined : ({ '--title-lines': titleLines } as CSSProperties)}
      >
        <bdi>{event.title}</bdi>
      </span>
      <span
        className={clsx(
          'text-2xs shrink-0 truncate text-gray-600 tabular-nums dark:text-gray-300',
          oneLine && '@max-[6rem]:hidden'
        )}
      >
        <bdi>{oneLine ? start : range}</bdi>
      </span>
      {segment.before && <span className="sr-only">{labels.continuedFrom}</span>}
      {segment.after && <span className="sr-only">{labels.continuesOn}</span>}
    </>
  );
  if (!onClick) {
    return (
      <div data-calendar-hit title={event.title} className={className}>
        {content}
      </div>
    );
  }
  return (
    <button
      type="button"
      data-calendar-hit
      title={event.title}
      onClick={() => onClick(event)}
      // `ring-inset`: the calendar clips what is drawn around an event.
      className={clsx(
        className,
        INTENT_CHIP_HOVER[intent],
        'focus-visible:focus-indicator focus-visible:ring-inset'
      )}
    >
      {content}
    </button>
  );
};

export type EventCalendarTimeGridProps = {
  /**
   * The days to draw, consecutive, at 00:00: seven for a week, one for a day. Every date the grid
   * takes and gives is a clock reading (`wallClock.ts`).
   */
  days: Date[];
  events: CalendarEvent[];
  /** The current moment: the line sits at its time, on its day. */
  now: Date;
  fmt: CalendarFormats;
  labels: EventCalendarLabels;
  /** Names the scrolling area. */
  label: string;
  /** Days that PageUp and PageDown move the keyboard cursor by. */
  periodDays: number;
  /** Draws the weekday and date above each column. The phone's strip of days does it there. */
  header?: boolean;
  onEventClick?: (event: CalendarEvent) => void;
  onDayClick?: (date: Date) => void;
  onSlotClick?: (start: Date, info: { allDay: boolean }) => void;
  /** The keyboard cursor went to a day that is not drawn: show it. */
  onShowDay: (date: Date) => void;
  /** The area that scrolls the hours, the grid's one tab stop. */
  gridRef?: Ref<HTMLDivElement>;
};

export const EventCalendarTimeGrid = ({
  days,
  events,
  now,
  fmt,
  labels,
  label,
  periodDays,
  header = true,
  onEventClick,
  onDayClick,
  onSlotClick,
  onShowDay,
  gridRef,
}: EventCalendarTimeGridProps) => {
  const scroller = useRef<HTMLDivElement>(null);
  const scrollerRef = useMemo(() => mergeRefs(scroller, gridRef), [gridRef]);
  const top = useRef<HTMLDivElement>(null);
  const firstColumn = useRef<HTMLDivElement>(null);
  const cursorBox = useRef<HTMLDivElement>(null);
  const maxColumns = columnsFitting(useElementWidth(firstColumn));
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [cursor, setCursor] = useState<SlotCursor | null>(null);
  const [active, setActive] = useState(false);
  const [hover, setHover] = useState<{ key: string; minutes: number } | null>(null);
  // The pointer moving inside one slot is no change: the same object keeps the grid from drawing.
  const hoverSlot = (next: { key: string; minutes: number } | null) =>
    setHover((current) =>
      current?.key === next?.key && current?.minutes === next?.minutes ? current : next
    );
  const interactive = onSlotClick !== undefined;
  const count = days.length;

  const columns = useMemo(
    () =>
      days.map((day) => {
        const segments = events
          .flatMap((event) => {
            const segment = segmentOn(event, day);
            return segment ? [{ event, ...segment }] : [];
          })
          .sort(
            (a, b) => a.startMin - b.startMin || b.endMin - b.startMin - (a.endMin - a.startMin)
          );
        const dayEvents = events
          .filter((event) => startOfDay(event.start) <= day && day <= lastDay(event))
          .sort(compareEvents);
        return { day, segments, dayEvents, layout: layoutDay(segments, maxColumns) };
      }),
    [days, events, maxColumns]
  );
  const bars = useMemo(() => layoutAllDay(events, days), [events, days]);

  // Opens on 7 AM, or the hour before the first event. When the grid appears, and when the events
  // of the days it shows arrive or change after that (a fetch's answer) as long as the person has
  // not scrolled it themselves. Moving on to another week keeps the scroll.
  const opensAt = openHour(firstStart(events, days));
  const period = `${isoDate(days[0])}/${days.length}`;
  const opened = useRef<{ period: string; hour: number } | null>(null);
  // The scroll position the grid put itself at, to tell the scroll event it causes from a person's.
  const placed = useRef<number | null>(null);
  const takenOver = useRef(false);
  useLayoutEffect(() => {
    const last = opened.current;
    opened.current = { period, hour: opensAt };
    const box = scroller.current;
    const follows =
      last === null || (last.period === period && last.hour !== opensAt && !takenOver.current);
    if (!box || !follows) return;
    box.scrollTop = opensAt * HOUR_HEIGHT;
    placed.current = box.scrollTop;
  }, [opensAt, period]);
  const onScroll = () => {
    if (scroller.current?.scrollTop !== placed.current) takenOver.current = true;
  };

  const shownCursor = cursor && days.some((day) => sameDay(day, cursor.date)) ? cursor : null;
  useEffect(() => {
    const box = cursorBox.current;
    if (!active || !box) return;
    // The sticky header covers the top of the area: keep the cursor out from under it.
    box.style.scrollMarginTop = `${top.current?.offsetHeight ?? 0}px`;
    box.scrollIntoView({ block: 'nearest' });
  }, [active, cursor]);

  const timeOn = (event: CalendarEvent, day: Date) =>
    !isAllDay(event) && sameDay(event.start, day) ? fmt.time(event.start) : undefined;

  // Where the area is looking now: the first slot under the sticky header.
  const showCursor = () => {
    setActive(true);
    if (shownCursor) return;
    const first = slotAt((scroller.current?.scrollTop ?? 0) + (top.current?.offsetHeight ?? 0));
    setCursor({ date: days.find((day) => sameDay(day, now)) ?? days[0], minutes: first });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey) return;
    // A click focused the area without showing the cursor: the first key shows it.
    if (!active && (e.key === 'Enter' || e.key === ' ' || CURSOR_KEYS.has(e.key))) {
      e.preventDefault();
      showCursor();
      return;
    }
    if (!shownCursor) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (shownCursor.allDay) onSlotClick(startOfDay(shownCursor.date), { allDay: true });
      else onSlotClick(slotStart(shownCursor.date, shownCursor.minutes), { allDay: false });
      return;
    }
    if (!CURSOR_KEYS.has(e.key)) return;
    e.preventDefault();
    const next = moveCursor(shownCursor, e.key as CursorKey, {
      periodDays,
      rtl: directionOf(e.currentTarget) === 'rtl',
      allDayRow: true,
    });
    setCursor(next);
    if (!days.some((day) => sameDay(day, next.date))) onShowDay(next.date);
  };

  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    if (!interactive || e.target !== e.currentTarget) return;
    // A click on a slot focuses the area too, and would draw a ring on another slot: only the
    // keyboard shows the cursor.
    if (e.currentTarget.matches(':focus-visible')) showCursor();
  };

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) setActive(false);
  };

  // A pointer over an event or a "+N" button, or inside a list that opened in a portal (it
  // bubbles through React, not through the DOM), is not over a slot.
  const overSlot = (e: { target: EventTarget; currentTarget: HTMLElement }) => {
    const target = e.target as Element;
    return e.currentTarget.contains(target) && !target.closest('[data-calendar-hit]');
  };
  const slotUnder = (e: { clientY: number; currentTarget: HTMLElement }) =>
    slotAt(e.clientY - e.currentTarget.getBoundingClientRect().top);

  const nowMinutes = minutesOfDay(now);
  const nowInView = days.some((day) => sameDay(day, now));
  const status =
    active && shownCursor
      ? shownCursor.allDay
        ? labels.cursorOnDay(fmt.fullDate(shownCursor.date))
        : labels.cursorOnSlot(
            fmt.fullDate(shownCursor.date),
            fmt.time(slotStart(shownCursor.date, shownCursor.minutes))
          )
      : '';

  return (
    <>
      <div
        ref={scrollerRef}
        role="group"
        aria-label={label}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        className="focus-visible:focus-indicator min-h-0 shrink grow basis-[36rem] overflow-auto border-t border-gray-200 focus-visible:ring-inset dark:border-gray-800"
      >
        <div ref={top} className="sticky top-0 z-30 bg-white dark:bg-gray-900">
          {header && (
            <div className={clsx('grid', COLUMNS[count])}>
              <div />
              {days.map((day) => {
                const isToday = sameDay(day, now);
                const dayLabel = fmt.fullDate(day);
                const numberClass = clsx(
                  'inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-medium',
                  isToday ? 'bg-brand-500 text-white' : 'text-gray-700 dark:text-gray-200'
                );
                return (
                  <div
                    key={isoDate(day)}
                    aria-hidden={onDayClick ? undefined : true}
                    className="flex flex-col items-center gap-0.5 border-s border-gray-200 pt-2 pb-1.5 dark:border-gray-800"
                  >
                    <span
                      className={clsx(
                        'text-2xs font-semibold tracking-wider uppercase',
                        isToday
                          ? 'text-brand-600 dark:text-brand-400'
                          : 'text-gray-500 dark:text-gray-400'
                      )}
                    >
                      <bdi>{fmt.weekdays[isoWeekday(day)]}</bdi>
                    </span>
                    {onDayClick ? (
                      <button
                        type="button"
                        aria-label={dayLabel}
                        aria-current={isToday ? 'date' : undefined}
                        onClick={() => onDayClick(day)}
                        className={clsx(
                          numberClass,
                          !isToday && 'hover:bg-gray-100 dark:hover:bg-white/5',
                          'focus-visible:focus-indicator'
                        )}
                      >
                        {fmt.dayNumber(day)}
                      </button>
                    ) : (
                      <span className={numberClass}>{fmt.dayNumber(day)}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {(bars.length > 0 || interactive) && (
            <div
              role="group"
              aria-label={labels.allDayEvents}
              className="relative border-y border-gray-200 py-1 dark:border-gray-800"
            >
              <div aria-hidden className={clsx('absolute inset-0 grid', COLUMNS[count])}>
                <span className="text-2xs pe-2 pt-1 text-end text-gray-500 dark:text-gray-400">
                  {labels.allDay}
                </span>
                {days.map((day) => (
                  <div
                    key={isoDate(day)}
                    onClick={
                      onSlotClick ? () => onSlotClick(startOfDay(day), { allDay: true }) : undefined
                    }
                    className={clsx(
                      'border-s border-gray-200 dark:border-gray-800',
                      onSlotClick && 'hover:bg-brand-500/10',
                      // The keyboard cursor on the all-day row of this day.
                      active &&
                        shownCursor?.allDay &&
                        sameDay(shownCursor.date, day) &&
                        'ring-brand-500 ring-2 ring-inset'
                    )}
                  />
                ))}
              </div>
              <ul
                className={clsx(
                  'pointer-events-none relative m-0 grid list-none gap-y-0.5 p-0',
                  COLUMNS[count]
                )}
                // A lane is as tall as the tallest title in it, one line at least.
                style={{ gridAutoRows: 'minmax(22px, auto)', minHeight: 22 }}
              >
                {bars.map((bar) => {
                  const event = events[bar.index];
                  const lastShown = lastDay(event);
                  return (
                    <li
                      key={event.id}
                      className="pointer-events-auto min-w-0 px-0.5"
                      style={{
                        gridColumn: `${bar.column + 2} / span ${bar.span}`,
                        gridRow: bar.lane + 1,
                      }}
                    >
                      <EventChip
                        event={event}
                        onClick={onEventClick}
                        flat={bar.before ? 'start' : bar.after ? 'end' : undefined}
                        description={
                          sameDay(startOfDay(event.start), lastShown)
                            ? undefined
                            : fmt.dateRange(event.start, lastShown)
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className={clsx('relative grid', COLUMNS[count])}>
          <div aria-hidden className="relative" style={{ height: GRID_HEIGHT }}>
            {Array.from({ length: 23 }, (_, i) => (
              <span
                key={i}
                className="text-2xs absolute end-2 -translate-y-1/2 whitespace-nowrap text-gray-500 tabular-nums dark:text-gray-400"
                style={{ top: minutesToPx((i + 1) * 60) }}
              >
                {fmt.hour(i + 1)}
              </span>
            ))}
            {nowInView && (
              <span
                className="text-3xs bg-brand-500 absolute end-0.5 z-20 -translate-y-1/2 rounded-full px-1 font-semibold whitespace-nowrap text-white tabular-nums"
                style={{ top: minutesToPx(nowMinutes) }}
              >
                {fmt.time(now)}
              </span>
            )}
          </div>

          {columns.map(({ day, segments, dayEvents, layout }, i) => {
            const key = isoDate(day);
            const dayLabel = fmt.fullDate(day);
            const isToday = sameDay(day, now);
            return (
              <div
                key={i}
                ref={i === 0 ? firstColumn : undefined}
                role="group"
                aria-label={dayLabel}
                onPointerMove={
                  interactive
                    ? (e) => {
                        if (e.pointerType !== 'mouse') return;
                        hoverSlot(overSlot(e) ? { key, minutes: slotUnder(e) } : null);
                      }
                    : undefined
                }
                onPointerLeave={interactive ? () => hoverSlot(null) : undefined}
                onClick={
                  onSlotClick
                    ? (e) => {
                        if (overSlot(e))
                          onSlotClick(slotStart(day, slotUnder(e)), { allDay: false });
                      }
                    : undefined
                }
                className={clsx(
                  'relative border-s border-gray-200 text-gray-200 dark:border-gray-800 dark:text-gray-800',
                  isToday && 'bg-brand-500/5'
                )}
                style={{ height: GRID_HEIGHT, backgroundImage: GRID_LINES }}
              >
                <ul className="m-0 list-none p-0">
                  {layout.placed.map((placed) => {
                    const { event, startMin, endMin, ...edges } = segments[placed.index];
                    const topPx = minutesToPx(startMin);
                    const height = Math.max(minutesToPx(endMin) - topPx - 2, MIN_EVENT_HEIGHT);
                    const room = placed.reserved ? `(100% - ${MORE_ROOM}px)` : '100%';
                    return (
                      <li
                        key={event.id}
                        className="@container absolute min-w-0"
                        style={{
                          top: topPx,
                          height,
                          insetInlineStart: `calc(${room} / ${placed.columns} * ${placed.column})`,
                          width: `calc(${room} / ${placed.columns} - 2px)`,
                        }}
                      >
                        <TimedEvent
                          event={event}
                          segment={{ startMin, endMin, ...edges }}
                          height={height}
                          fmt={fmt}
                          labels={labels}
                          onClick={onEventClick}
                        />
                      </li>
                    );
                  })}
                </ul>

                {layout.overflow.map((group) => {
                  const moreKey = `${key}:${group.startMin}`;
                  return (
                    <DayEventsPopover
                      key={moreKey}
                      open={openKey === moreKey}
                      onOpenChange={(open) => setOpenKey(open ? moreKey : null)}
                      label={dayLabel}
                      labels={labels}
                      hidden={group.indices.length}
                      events={dayEvents}
                      timeOn={(event) => timeOn(event, day)}
                      onEventClick={onEventClick}
                      triggerClassName="text-2xs h-ctrl-28 min-w-ctrl-28 absolute z-10 rounded-full border border-gray-200 bg-gray-100 px-1 font-semibold text-gray-700 hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                      triggerStyle={{ top: minutesToPx(group.startMin) + 2, insetInlineEnd: 1 }}
                    >
                      <bdi>+{group.indices.length}</bdi>
                    </DayEventsPopover>
                  );
                })}

                {isToday && (
                  <div
                    aria-hidden
                    data-calendar-now
                    className="bg-brand-500 before:bg-brand-500 pointer-events-none absolute inset-x-0 z-20 h-0.5 before:absolute before:-start-[5px] before:-top-1 before:h-2.5 before:w-2.5 before:rounded-full before:content-['']"
                    style={{ top: minutesToPx(nowMinutes) - 1 }}
                  />
                )}
                {hover?.key === key && (
                  <div
                    aria-hidden
                    className="bg-brand-500/10 text-2xs text-brand-600 dark:text-brand-400 pointer-events-none absolute inset-x-0.5 rounded-sm px-1.5 font-medium"
                    style={{
                      top: minutesToPx(hover.minutes),
                      height: SLOT_HEIGHT,
                      lineHeight: `${SLOT_HEIGHT}px`,
                    }}
                  >
                    {fmt.time(slotStart(day, hover.minutes))}
                  </div>
                )}
                {active && shownCursor && !shownCursor.allDay && sameDay(shownCursor.date, day) && (
                  <div
                    ref={cursorBox}
                    aria-hidden
                    className="ring-brand-500 pointer-events-none absolute inset-x-0.5 z-10 rounded-sm ring-2 ring-inset"
                    style={{ top: minutesToPx(shownCursor.minutes), height: SLOT_HEIGHT }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
      {interactive && (
        <p
          role="status"
          className={clsx(
            status
              ? 'border-t border-gray-200 px-4 py-2 text-xs text-[var(--color-text-muted)] dark:border-gray-800'
              : 'sr-only'
          )}
        >
          {status}
        </p>
      )}
    </>
  );
};
