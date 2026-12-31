import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState, type Ref } from 'react';
import { SegmentedControl } from '../forms/SegmentedControl';
import { useControllableState } from '../hooks/useControllableState';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useTicker } from '../hooks/useTicker';
import { useLabels, useLocale } from '../labels/labelsContext';
import { Button } from '../ui/Button';
import type { Intent } from '../ui/intent';
import { SectionLabel } from '../ui/SectionLabel';
import { Tooltip } from '../ui/Tooltip';
import {
  addDays,
  createCalendarFormats,
  isoDate,
  isoWeekday,
  sameDay,
  startOfDay,
  startOfMonth,
  weekDays,
  weekStart,
} from './calendar-dates';
import {
  compareEvents,
  isAllDay,
  lastDay,
  periodStart,
  stepPeriod,
  type CalendarView,
} from './calendar-grid';
import { DayEventsPopover, EventChip } from './EventCalendarChip';
import { EventCalendarStrip } from './EventCalendarStrip';
import { EventCalendarTimeGrid } from './EventCalendarTimeGrid';
import { EVENT_CALENDAR_LABELS, type EventCalendarLabels } from './labels';
import { clockTick, nextClockDelay } from './time';
import { fromWall, toWall, wallDate } from './wallClock';

export type { CalendarView } from './calendar-grid';

/**
 * An event's color: an `Intent`, or `violet`, a category color that carries no meaning of
 * its own.
 */
export type EventCalendarIntent =
  Extract<Intent, 'brand' | 'success' | 'warning' | 'danger' | 'info'> | 'violet';

export type CalendarEvent = {
  /** Unique among the events. */
  id: string;
  /** The text of the event, in full in its tooltip. */
  title: string;
  /**
   * When the event starts. The month view uses its date and writes its time on the chip, unless
   * the event is all-day; the week and day views put it at its time in the hour grid.
   */
  start: Date;
  /**
   * An all-day event: the last day, inclusive. A timed one: the moment it ends. Omit for an event
   * that lasts no longer than its day (in the hour grid, one with no end is drawn at the
   * minimum height).
   */
  end?: Date;
  /**
   * An all-day event has a date and no time: it goes in the row above the hour grid and shows no
   * time. Left unset, it is true when `start` is at 00:00 and `end` is missing or at 00:00, so an
   * event made of dates alone stays all-day. Set it to force the answer either way (a timed event
   * that starts at midnight is `allDay: false`).
   */
  allDay?: boolean;
  /** Dot and chip colour. Defaults to `brand`. */
  intent?: EventCalendarIntent;
};

export type EventCalendarProps = {
  /** The events, in any order: the calendar sorts them by start. */
  events: CalendarEvent[];
  /** What is shown: `month` (default), `week` or `day`. Set it with `onViewChange` to control it. */
  view?: CalendarView;
  /**
   * The view shown first when `view` is not set. Defaults to `month`, or to the first of `views`
   * when they leave the month out.
   */
  defaultView?: CalendarView;
  /**
   * The views the switch offers, always in the order month, week, day. With one view there is no
   * switch: `['week']` shows the week only. Defaults to the three; an empty list counts as the three.
   * It limits the switch only: a `view` or a `defaultView` outside it is still shown.
   */
  views?: CalendarView[];
  /** Fires with the view picked in the toolbar. */
  onViewChange?: (view: CalendarView) => void;
  /** Day that sets the period shown (any day in it). Set it with `onDateChange` to control the calendar. */
  date?: Date;
  /** Day that sets the first period shown when `date` is not set. Defaults to `today`. */
  defaultDate?: Date;
  /**
   * Fires with the first day of the period reached by previous / next / Today (the 1st of a month,
   * the Monday of a week, the day itself), and by a change of view that lands on another period.
   */
  onDateChange?: (date: Date) => void;
  /**
   * The current moment. Its day is highlighted, Today goes to it, and the line of the week and day
   * views sits at its time. Defaults to now, and the line moves every minute; set it to freeze it
   * (stories, screenshots and tests).
   */
  today?: Date;
  /** Makes each event chip a button. */
  onEventClick?: (event: CalendarEvent) => void;
  /** Makes each day number a button. */
  onDayClick?: (date: Date) => void;
  /**
   * Makes the empty time slots of the week and day views interactive: a click on one, or Enter on
   * the keyboard cursor, calls it with the start of the 30-minute slot. `info.allDay` is `true`
   * for a click on the all-day row, whose start is 00:00. With it set, the hour grid is a single
   * tab stop for a cursor on the slots: the arrow keys move it a day or 30 minutes, Page Up and
   * Page Down a week (a day, in the day view), Home and End to the first and the last slot of
   * the day. Up from the first slot goes to the all-day row of that day, where Enter calls it with
   * `allDay: true` and Down comes back.
   */
  onSlotClick?: (start: Date, info: { allDay: boolean }) => void;
  /**
   * Ref to the hour grid of the week and day views: the area that scrolls the hours, which is the
   * one tab stop of the slots when `onSlotClick` is set. A dialog that a slot opens can hand it back
   * the focus with it (`returnFocus`). `null` in the month view, which has no hour grid.
   */
  gridRef?: Ref<HTMLDivElement>;
  /**
   * BCP 47 language tag (`'fr-FR'`) for the weekday names, the titles, the times and the
   * date in the accessible name of each day and of its "+N more" list. Defaults to
   * `LabelsProvider`'s `locale`, else the browser's. The grid itself stays Gregorian, weeks starting on
   * Monday, whatever the locale. The button names (Today, Previous month, Next
   * month, "+N more") are `labels`. An invalid tag throws a `RangeError`.
   */
  locale?: string;
  /**
   * The time zone it draws in, an IANA name (`'UTC'`, `'Europe/Paris'`). Each date it is given
   * (`events`, `today`, `date`, `defaultDate`) is drawn at the date and time a clock in that zone
   * shows then, and each date it gives back (`onDateChange`, `onDayClick`, `onSlotClick`) is the
   * moment that zone shows the day or the slot: an all-day event starts at 00:00 there. Defaults to
   * the browser's zone. Every hour of the zone's days has its place, even one the browser's own
   * clocks skip. An unknown zone throws a `RangeError`.
   */
  timeZone?: string;
  /**
   * The texts it writes (the view switch, the buttons, the names of the days and lists, the empty
   * lines…), over `LabelsProvider`'s `eventCalendar` and the English defaults.
   */
  labels?: Partial<EventCalendarLabels>;
  /**
   * Classes of the card. The week and day views are as tall as the card is: give it a height
   * (`h-[640px]`) and the hour grid scrolls inside it; without one the grid is 36rem tall.
   */
  className?: string;
};

// The views, in the order the switch lists them.
const VIEWS: CalendarView[] = ['month', 'week', 'day'];

// Chips beyond this go behind the "+N more" button.
const MAX_CHIPS = 3;

// The moment the calendar reads as now, to the minute: Date.now() once a minute, on the boundary.
const readMinute = (ms: number) => clockTick(ms, false);
const minuteDelay = (ms: number) => nextClockDelay(ms, false);

/** `today` when it is set, else the current moment, renewed every minute. */
const useNow = (today?: Date) => {
  const minute = useTicker(readMinute, minuteDelay, today);
  return useMemo(() => today ?? new Date(minute), [today, minute]);
};

/** Monday on or before the 1st through the Sunday on or after the last day. */
const monthGrid = (month: Date) => {
  const first = startOfMonth(month);
  const last = wallDate(first.getUTCFullYear(), first.getUTCMonth() + 1, 0);
  const end = addDays(last, 6 - isoWeekday(last));
  const days: Date[] = [];
  for (let d = addDays(first, -isoWeekday(first)); d <= end; d = addDays(d, 1)) days.push(d);
  return days;
};

/** The days a period of `view` starting at `start` shows. */
const periodDays = (start: Date, view: CalendarView) =>
  view === 'month' ? monthGrid(start) : view === 'week' ? weekDays(start) : [start];

/** Day key → events covering that day, for the shown days only: all-day first, then by start. */
const indexByDay = (events: CalendarEvent[], first: Date, last: Date) => {
  const byDay = new Map<string, CalendarEvent[]>();
  const sorted = [...events].sort(compareEvents);
  for (const event of sorted) {
    const start = startOfDay(event.start);
    const end = lastDay(event);
    const to = end < last ? end : last;
    for (let d = start < first ? first : start; d <= to; d = addDays(d, 1)) {
      const key = isoDate(d);
      const list = byDay.get(key);
      if (list) list.push(event);
      else byDay.set(key, [event]);
    }
  }
  return byDay;
};

/**
 * The events with their dates read on the clock (`wallClock.ts`), and the host's own event for each
 * of them, which is what `onEventClick` gives back. Each read event has its own `start` and `end`
 * and takes every other field from the host's, read when the calendar draws it, not copied once.
 */
const readEvents = (events: CalendarEvent[], timeZone: string | undefined) => {
  const hostEvent = new Map<CalendarEvent, CalendarEvent>();
  const read = events.map((event) => {
    // Defined, not assigned: assigning would throw on an event the host froze, whose `start` is
    // read-only all the way down to this copy.
    const onClock: CalendarEvent = Object.create(event, {
      start: { value: toWall(event.start, timeZone), enumerable: true },
      end: { value: event.end && toWall(event.end, timeZone), enumerable: true },
    });
    hostEvent.set(onClock, event);
    return onClock;
  });
  return { read, hostEvent };
};

const NAV_BUTTON = clsx(
  'h-ctrl-32 w-ctrl-32 flex items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200',
  'focus-visible:focus-indicator'
);

/**
 * EventCalendar — events in a month grid, a week of hours or a day of hours, with ISO weeks
 * (Monday first).
 *
 * The month shows up to three event chips a day (a color dot, the time and the title) and a
 * "+N more" button that lists the whole day. An all-day event has no time; a timed one writes its
 * start time before the title. An event with an `end` shows its title on its first day and a bare
 * chip on each following day. Below `sm` the weekday names shrink to a letter, the chips to their
 * dots, and picking a day lists its events under the grid.
 *
 * The week and day views draw a scrolling grid of 24 hours, 48px each, opened at 7 AM (or an hour
 * before the first event, also when the events arrive after the grid is drawn, unless the person
 * has scrolled it). All-day events sit in a row above it; timed ones are placed at their
 * time, side by side when they overlap, as many as the width allows (72px each, two at least),
 * the rest behind a "+N" button. A line marks the current time. Below `sm` a week is a strip of
 * its seven days and the grid of the picked day.
 *
 * Uncontrolled by default; pass `date` with `onDateChange`, and `view` with `onViewChange`, to
 * drive it from outside (a side MiniCalendar, or loading events per period).
 */
export const EventCalendar = ({
  events,
  view: viewProp,
  defaultView,
  views,
  onViewChange,
  date,
  defaultDate,
  onDateChange,
  today,
  onEventClick,
  onDayClick,
  onSlotClick,
  gridRef,
  locale: ownLocale,
  timeZone,
  labels: ownLabels,
  className,
}: EventCalendarProps) => {
  const labels = useLabels('eventCalendar', EVENT_CALENDAR_LABELS, ownLabels);
  // Everything below works on clock readings (`wallClock.ts`) in `timeZone`: the host's dates are
  // read on the way in, and the dates it gets back are moments again.
  const moment = useNow(today);
  const now = useMemo(() => toWall(moment, timeZone), [moment, timeZone]);
  const { read: shownEvents, hostEvent } = useMemo(
    () => readEvents(events, timeZone),
    [events, timeZone]
  );
  const offered = views?.length ? VIEWS.filter((option) => views.includes(option)) : VIEWS;
  const [view, setView] = useControllableState({
    value: viewProp,
    defaultValue: defaultView ?? (offered.includes('month') ? 'month' : offered[0]),
    onChange: onViewChange,
    name: 'EventCalendar.view',
  });
  const [currentMoment, goToMoment] = useControllableState({
    value: date,
    defaultValue: () =>
      fromWall(periodStart(defaultDate ? toWall(defaultDate, timeZone) : now, view), timeZone),
    onChange: onDateChange,
    name: 'EventCalendar.date',
  });
  const current = useMemo(() => toWall(currentMoment, timeZone), [currentMoment, timeZone]);
  const goTo = (day: Date) => goToMoment(fromWall(day, timeZone));
  const eventClick =
    onEventClick && ((event: CalendarEvent) => onEventClick(hostEvent.get(event) ?? event));
  const dayClick = onDayClick && ((day: Date) => onDayClick(fromWall(day, timeZone)));
  const slotClick =
    onSlotClick &&
    ((start: Date, info: { allDay: boolean }) => onSlotClick(fromWall(start, timeZone), info));
  const [openDay, setOpenDay] = useState<string | null>(null);
  // Below `sm` a cell has room for a dot only: the picked day's events are listed under the grid.
  const narrow = !useMediaQuery('(min-width: 40rem)', true);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const shown = periodStart(current, view);
  const shownTime = shown.getTime();
  const locale = useLocale(ownLocale);
  const fmt = useMemo(() => createCalendarFormats(locale), [locale]);

  const { days, byDay } = useMemo(() => {
    const shownDays = periodDays(periodStart(current, view), view);
    return {
      days: shownDays,
      byDay: indexByDay(shownEvents, shownDays[0], shownDays[shownDays.length - 1]),
    };
  }, [shownEvents, current, view]);
  // In the month view, the greyed days of the neighbouring months do not count.
  const isEmptyPeriod = !days.some(
    (day) =>
      (view !== 'month' || day.getUTCMonth() === shown.getUTCMonth()) && byDay.has(isoDate(day))
  );
  const isCurrentPeriod = periodStart(now, view).getTime() === shownTime;
  // The picked day if it is in the period shown, else today, else the first day.
  const pickedDay =
    days.find(
      (d) =>
        isoDate(d) === pickedKey && (view !== 'month' || d.getUTCMonth() === shown.getUTCMonth())
    ) ?? (isCurrentPeriod ? now : shown);
  const pickedEvents = byDay.get(isoDate(pickedDay)) ?? [];
  // The one column of hours the phone draws under the strip: the picked day of the week.
  const pickedIndex = Math.max(
    0,
    days.findIndex((d) => sameDay(d, pickedDay))
  );
  const pickedColumn = useMemo(() => [days[pickedIndex]], [days, pickedIndex]);
  // The start time of a timed event, on the day it starts; no time on an all-day event, nor on the
  // days it goes on.
  const timeOn = (event: CalendarEvent, day: Date) =>
    !isAllDay(event) && sameDay(event.start, day) ? fmt.time(event.start) : undefined;

  const viewOptions = offered.map((option) => ({ label: labels[option], value: option }));
  const title =
    view === 'month'
      ? fmt.monthYear(shown)
      : view === 'week'
        ? fmt.dateRange(days[0], days[days.length - 1])
        : fmt.fullDate(shown);

  // A switch from the period that holds today goes to the period of the new view that holds it
  // too; from another, to the new period that starts with the one shown (a week's month is its
  // Thursday's, as in ISO 8601).
  const changeView = (next: CalendarView) => {
    if (next === view) return;
    setView(next);
    const anchor = isCurrentPeriod
      ? now
      : view === 'week' && next === 'month'
        ? addDays(shown, 3)
        : shown;
    const target = periodStart(anchor, next);
    if (target.getTime() !== periodStart(current, next).getTime()) goTo(target);
  };

  // The keyboard cursor of the hour grid reached a day that is not drawn.
  const showDay = (target: Date) => {
    if (view === 'day') goTo(startOfDay(target));
    else if (weekStart(target).getTime() !== shownTime) goTo(weekStart(target));
    setPickedKey(isoDate(target));
  };

  // Below `sm` a week is a strip of its seven days and the grid of the picked one: seven columns
  // of hours would be 48px wide. The day is one column already.
  const stripped = view === 'week' && narrow;

  return (
    <div
      className={clsx(
        'flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
        <h3 aria-live="polite" className="text-base font-semibold text-[var(--color-text-primary)]">
          {title}
        </h3>
        <div className="flex flex-wrap items-center gap-1 max-sm:contents">
          <div className="flex items-center gap-1">
            {/* A disabled Today reads as dead: the tooltip says why. It wraps the button in both
                states, so the button is the same element when the period changes. */}
            <Tooltip
              content={isCurrentPeriod ? labels.alreadyShowing(view) : labels.backToCurrent(view)}
              position="bottom"
            >
              <Button
                variant="secondary"
                size="sm"
                onClick={() => goTo(periodStart(now, view))}
                disabled={isCurrentPeriod}
                className="me-1"
              >
                {labels.today}
              </Button>
            </Tooltip>
            <button
              type="button"
              onClick={() => goTo(stepPeriod(shown, view, -1))}
              aria-label={labels.previous(view)}
              className={NAV_BUTTON}
            >
              <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => goTo(stepPeriod(shown, view, 1))}
              aria-label={labels.next(view)}
              className={NAV_BUTTON}
            >
              <ChevronRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </button>
          </div>
          {viewOptions.length > 1 && (
            <SegmentedControl
              aria-label={labels.viewSwitch}
              size="sm"
              options={viewOptions}
              value={view}
              onChange={changeView}
              fullWidth={narrow}
              className="max-sm:order-last sm:ms-2"
            />
          )}
        </div>
      </div>

      {view === 'month' ? (
        <>
          <div
            className="grid grid-cols-7 border-y border-gray-200 dark:border-gray-800"
            aria-hidden
          >
            {fmt.weekdays.map((d, i) => (
              <SectionLabel key={i} as="span" size="md" className="py-2 text-center">
                <bdi className="max-sm:hidden">{d}</bdi>
                <span className="sm:hidden">{fmt.weekdaysNarrow[i]}</span>
              </SectionLabel>
            ))}
          </div>

          {/* -mb-px tucks the last row's bottom border under the card's own. */}
          <div className="-mb-px grid grid-cols-7">
            {days.map((day, i) => {
              const key = isoDate(day);
              const label = fmt.fullDate(day);
              const dayEvents = byDay.get(key) ?? [];
              const hidden = dayEvents.length - MAX_CHIPS;
              const outside = day.getUTCMonth() !== shown.getUTCMonth();
              const isToday = sameDay(day, now);
              const numberClass = clsx(
                'inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-medium',
                isToday
                  ? 'bg-brand-500 text-white'
                  : outside
                    ? 'text-gray-500 dark:text-gray-400'
                    : 'text-gray-700 dark:text-gray-200'
              );
              return (
                <div
                  key={key}
                  role="group"
                  aria-label={label}
                  className={clsx(
                    // A container: its chips stack the time over the title when the cell is narrow.
                    '@container min-h-20 min-w-0 border-b border-gray-200 p-1.5 sm:min-h-28 dark:border-gray-800',
                    i % 7 !== 6 && 'border-e',
                    outside && 'bg-gray-50 dark:bg-white/[0.02]'
                  )}
                >
                  {onDayClick || narrow ? (
                    <button
                      type="button"
                      aria-label={label}
                      aria-current={isToday ? 'date' : undefined}
                      aria-pressed={narrow ? sameDay(day, pickedDay) : undefined}
                      onClick={() => {
                        setPickedKey(key);
                        dayClick?.(day);
                      }}
                      className={clsx(
                        numberClass,
                        !isToday && 'hover:bg-gray-100 dark:hover:bg-white/5',
                        narrow && sameDay(day, pickedDay) && 'ring-brand-500 ring-2 ring-inset',
                        'focus-visible:focus-indicator'
                      )}
                    >
                      {fmt.dayNumber(day)}
                    </button>
                  ) : (
                    <time
                      dateTime={key}
                      aria-current={isToday ? 'date' : undefined}
                      className={numberClass}
                    >
                      {fmt.dayNumber(day)}
                    </time>
                  )}

                  {dayEvents.length > 0 && (
                    <ul className="mt-1 flex flex-wrap gap-0.5 sm:flex-col sm:flex-nowrap">
                      {dayEvents.slice(0, MAX_CHIPS).map((event) => (
                        <li key={event.id} className="min-w-0">
                          <EventChip
                            event={event}
                            time={timeOn(event, day)}
                            onClick={eventClick}
                            compact
                            // The first shown day also carries it, for an event that began before the grid.
                            continuation={!sameDay(startOfDay(event.start), day) && i > 0}
                          />
                        </li>
                      ))}
                    </ul>
                  )}

                  {hidden > 0 && !narrow && (
                    <DayEventsPopover
                      open={openDay === key}
                      onOpenChange={(open) => setOpenDay(open ? key : null)}
                      label={label}
                      labels={labels}
                      hidden={hidden}
                      events={dayEvents}
                      timeOn={(event) => timeOn(event, day)}
                      onEventClick={eventClick}
                      triggerClassName="mt-0.5 rounded-sm px-1.5 text-xs font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      <bdi>
                        +{hidden}
                        <span className="max-sm:sr-only"> {labels.more}</span>
                      </bdi>
                    </DayEventsPopover>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {stripped && (
            <EventCalendarStrip
              days={days}
              picked={pickedDay}
              now={now}
              byDay={byDay}
              fmt={fmt}
              labels={labels}
              onPick={(day) => {
                setPickedKey(isoDate(day));
                dayClick?.(day);
              }}
            />
          )}
          <EventCalendarTimeGrid
            days={stripped ? pickedColumn : days}
            events={shownEvents}
            now={now}
            fmt={fmt}
            labels={labels}
            label={labels.schedule(title)}
            periodDays={view === 'week' ? 7 : 1}
            header={!stripped}
            onEventClick={eventClick}
            onDayClick={dayClick}
            onSlotClick={slotClick}
            onShowDay={showDay}
            gridRef={gridRef}
          />
        </>
      )}

      {isEmptyPeriod && (
        <p
          role="status"
          className="border-t border-gray-200 px-4 py-3 text-center text-sm text-[var(--color-text-muted)] dark:border-gray-800"
        >
          {labels.empty(view)}
        </p>
      )}

      {view === 'month' && narrow && !isEmptyPeriod && (
        <section aria-label={labels.eventsOn(fmt.fullDate(pickedDay))} className="px-4 py-3">
          <p className="mb-2 text-xs font-semibold text-[var(--color-text-primary)]">
            {fmt.fullDate(pickedDay)}
          </p>
          {pickedEvents.length > 0 ? (
            <ul className="space-y-1">
              {pickedEvents.map((event) => (
                <li key={event.id}>
                  <EventChip event={event} time={timeOn(event, pickedDay)} onClick={eventClick} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[var(--color-text-muted)]">{labels.noEventsOnDay}</p>
          )}
        </section>
      )}
    </div>
  );
};
