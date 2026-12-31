import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type RefObject } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { Modal } from '../ui/Modal';
import { EventCalendar, type CalendarEvent, type EventCalendarProps } from './EventCalendar';
import type { EventCalendarLabels } from './labels';
import {
  bothDirections,
  directionBox,
  expectFocusRing,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectReadsLeftToRight,
  keyToEnd,
  mobileViewport,
  startEdge,
  startOffset,
} from '../storybook-helpers';

// Thursday, May 7, 2026, 10:42: the day is the one the month highlights, the time is the one of the
// line in the week and day views.
const TODAY = new Date(2026, 4, 7, 10, 42);

const EVENTS: CalendarEvent[] = [
  {
    id: 'dc',
    title: 'Datacenter migration',
    start: new Date(2026, 3, 29),
    end: new Date(2026, 4, 1),
    intent: 'violet',
  },
  { id: 'planning', title: 'Sprint planning', start: new Date(2026, 4, 4) },
  {
    id: 'patching',
    title: 'Kernel patching, rack A',
    start: new Date(2026, 4, 5),
    intent: 'warning',
  },
  { id: 'release', title: 'Release 2.4', start: new Date(2026, 4, 7, 9), intent: 'success' },
  {
    id: 'postmortem',
    title: 'Postmortem: API latency',
    start: new Date(2026, 4, 7, 11),
    intent: 'danger',
  },
  { id: 'one-on-one', title: '1:1 with Sarah', start: new Date(2026, 4, 7, 14), intent: 'violet' },
  { id: 'vendor', title: 'Vendor call', start: new Date(2026, 4, 7, 15), intent: 'info' },
  { id: 'backup', title: 'Backup audit', start: new Date(2026, 4, 7, 16), intent: 'warning' },
  {
    id: 'kubecon',
    title: 'KubeCon trip',
    start: new Date(2026, 4, 9),
    end: new Date(2026, 4, 12),
    intent: 'info',
  },
  { id: 'grafana', title: 'Grafana upgrade', start: new Date(2026, 4, 14) },
  { id: 'capacity', title: 'Capacity review', start: new Date(2026, 4, 19) },
  { id: 'handover', title: 'On-call handover', start: new Date(2026, 4, 21), intent: 'violet' },
  {
    id: 'pentest',
    title: 'Pen test window',
    start: new Date(2026, 4, 25),
    end: new Date(2026, 4, 26),
    intent: 'danger',
  },
  { id: 'report', title: 'Quarterly report', start: new Date(2026, 4, 28), intent: 'success' },
];

const meta = {
  title: 'Data/Event Calendar',
  component: EventCalendar,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  // Dates don't survive the JSON controls: keep them out of the panel.
  argTypes: {
    events: { control: false },
    date: { control: false },
    defaultDate: { control: false },
    today: { control: false },
  },
  args: {
    events: EVENTS,
    today: TODAY,
    onEventClick: fn(),
    onDayClick: fn(),
    onDateChange: fn(),
    onViewChange: fn(),
    // The stories read English names: pin the locale rather than follow the browser's.
    locale: 'en-US',
  },
} satisfies Meta<typeof EventCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { events: [] },
};

export const EmptyChecks: Story = {
  ...Empty,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('No events this month');
  },
};

/** The message is a label, and a month with events shows none. */
export const EmptyMessageOnlyWhenEmpty: Story = {
  tags: ['!dev', '!autodocs'],
  args: { events: [], labels: { empty: () => 'Nothing planned' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Nothing planned');
    // June 2026 has no event either; the greyed days of May do not count for it.
    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(canvas.getByRole('status')).toBeVisible();
  },
};

export const MonthWithEventsHasNoEmptyMessage: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('status')).toBeNull();
  },
};

/** The Today button is disabled on the current month: a tooltip says why. */
export const TodayTooltipExplainsDisabled: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const today = canvas.getByRole('button', { name: 'Today' });
    await expect(today).toBeDisabled();
    const tip = () => within(document.body).getByRole('tooltip', { hidden: true });
    await expect(tip()).toHaveTextContent('Already showing the current month');
    await expect(today).toHaveAccessibleDescription('Already showing the current month');
    await userEvent.hover(today.parentElement!);
    await expect(tip()).toHaveClass('opacity-100');
    // Away from the current month the button is live, with its own tooltip.
    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(canvas.getByRole('button', { name: 'Today' })).toBeEnabled();
    await expect(tip()).toHaveTextContent('Back to the current month');
  },
};

/**
 * `locale` (a BCP 47 tag) sets the language of the weekday names, the month title and the date in
 * each day's accessible name. Omit it to follow the browser's. The grid stays Gregorian, Monday
 * first, and the button labels stay English.
 */
export const French: Story = {
  args: { locale: 'fr-FR' },
};

/** Without `onEventClick` and `onDayClick`, chips and day numbers are plain text. */
export const ReadOnly: Story = {
  args: { onEventClick: undefined, onDayClick: undefined },
};

export const ReadOnlyChecks: Story = {
  ...ReadOnly,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Grafana upgrade')[0].closest('button')).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Thursday, May 14, 2026' })).toBeNull();
  },
};

export const WeeksStartOnMonday: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const days = canvas.getAllByRole('group');
    // May 2026 starts on a Friday and ends on a Sunday: five full ISO weeks.
    await expect(days).toHaveLength(35);
    await expect(days[0]).toHaveAccessibleName('Monday, April 27, 2026');
    await expect(days[34]).toHaveAccessibleName('Sunday, May 31, 2026');
    const today = canvas.getByRole('button', { name: 'Thursday, May 7, 2026' });
    await expect(today).toHaveAttribute('aria-current', 'date');
  },
};

export const MultiDayEventRepeats: Story = {
  tags: ['!dev'],
  play: async ({ canvas }) => {
    // Saturday to Tuesday, across a week boundary: the title is written once, on the
    // first day; the other days keep a bare chip that still names the event.
    const title = (day: string) =>
      // The text sits in a `<bdi>` inside the span that hides or shows it.
      within(canvas.getByRole('group', { name: day })).getByText('KubeCon trip').parentElement!;
    for (const day of ['Sunday, May 10, 2026', 'Monday, May 11, 2026', 'Tuesday, May 12, 2026']) {
      await expect(title(day)).toHaveClass('sr-only');
    }
    await expect(title('Saturday, May 9, 2026')).not.toHaveClass('sr-only');
    await expect(canvas.getAllByText('KubeCon trip')).toHaveLength(4);
    // Starts in April: its first shown day, a greyed one, carries the title.
    await expect(
      within(canvas.getByRole('group', { name: 'Wednesday, April 29, 2026' })).getByText(
        'Datacenter migration'
      ).parentElement
    ).not.toHaveClass('sr-only');
    await expect(
      within(canvas.getByRole('group', { name: 'Thursday, April 30, 2026' })).getByText(
        'Datacenter migration'
      ).parentElement
    ).toHaveClass('sr-only');
  },
};

export const BusyDayOpensMore: Story = {
  tags: ['!dev'],
  play: async ({ args, canvas, canvasElement }) => {
    const day = within(canvas.getByRole('group', { name: 'Thursday, May 7, 2026' }));
    await expect(day.getAllByRole('listitem')).toHaveLength(3);
    await expect(day.queryByText('Vendor call')).toBeNull();

    await userEvent.click(day.getByRole('button', { name: '+2 more on Thursday, May 7, 2026' }));
    const body = within(canvasElement.ownerDocument.body);
    const dialog = within(body.getByRole('dialog', { name: 'Events on Thursday, May 7, 2026' }));
    await expect(dialog.getAllByRole('listitem')).toHaveLength(5);

    await userEvent.click(dialog.getByRole('button', { name: /Backup audit/ }));
    await expect(args.onEventClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'backup' }));
    await expect(body.queryByRole('dialog')).toBeNull();
  },
};

export const ClicksFireCallbacks: Story = {
  tags: ['!dev'],
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Thursday, May 14, 2026' }));
    await expect(args.onDayClick).toHaveBeenCalledWith(new Date(2026, 4, 14));
    await userEvent.click(canvas.getByRole('button', { name: 'Grafana upgrade' }));
    await expect(args.onEventClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'grafana' })
    );
  },
};

export const MonthNavigation: Story = {};

export const MonthNavigationChecks: Story = {
  ...MonthNavigation,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    const todayButton = canvas.getByRole('button', { name: 'Today' });
    await expect(canvas.getByRole('heading', { name: 'May 2026' })).toBeVisible();
    await expect(todayButton).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(canvas.getByRole('heading', { name: 'June 2026' })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(new Date(2026, 5, 1));
    // June 2026 starts on a Monday: no greyed days before the 1st.
    await expect(canvas.getAllByRole('group')[0]).toHaveAccessibleName('Monday, June 1, 2026');

    await userEvent.click(todayButton);
    await expect(canvas.getByRole('heading', { name: 'May 2026' })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(new Date(2026, 4, 1));
  },
};

/** `locale="fr-FR"`: French weekday names, month title and day names; the grid does not move. */
export const LocaleNamesTheDatesInFrench: Story = {
  tags: ['!dev', '!autodocs'],
  args: { locale: 'fr-FR' },
  play: async ({ args, canvas, canvasElement }) => {
    // The abbreviations carry a trailing dot in CLDR: `lun.`.
    for (const name of ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'])
      await expect(canvas.getByText(new RegExp(`^${name}\\.?$`))).toBeVisible();
    await expect(canvas.queryByText('Mon')).toBeNull();

    await expect(canvas.getByRole('heading', { name: 'mai 2026' })).toBeVisible();
    // Still Monday first: the same 35 days as in English, from April 27th to May 31st.
    const days = canvas.getAllByRole('group');
    await expect(days).toHaveLength(35);
    await expect(days[0]).toHaveAccessibleName('lundi 27 avril 2026');
    await expect(days[34]).toHaveAccessibleName('dimanche 31 mai 2026');
    const today = canvas.getByRole('button', { name: 'jeudi 7 mai 2026' });
    await expect(today).toHaveTextContent(/^7$/);
    await expect(today).toHaveAttribute('aria-current', 'date');

    // The date inside the "+N more" label and in the list it opens.
    const day = within(canvas.getByRole('group', { name: 'jeudi 7 mai 2026' }));
    await userEvent.click(day.getByRole('button', { name: '+2 more on jeudi 7 mai 2026' }));
    const body = within(canvasElement.ownerDocument.body);
    const dialog = within(body.getByRole('dialog', { name: 'Events on jeudi 7 mai 2026' }));
    await expect(dialog.getByText('jeudi 7 mai 2026')).toBeVisible();
    await userEvent.click(dialog.getByRole('button', { name: /Backup audit/ }));
    await expect(args.onEventClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'backup' }));

    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(canvas.getByRole('heading', { name: 'juin 2026' })).toBeVisible();
    await expect(canvas.getAllByRole('group')[0]).toHaveAccessibleName('lundi 1 juin 2026');
  },
};

// The default locale as the runtime resolves it, to build what the component must show.
const browserFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(new Intl.DateTimeFormat().resolvedOptions().locale, {
    ...options,
    calendar: 'gregory',
  });

/** Without `locale`, the names follow the browser's locale, whatever it is. */
export const DefaultLocaleFollowsTheBrowser: Story = {
  tags: ['!dev', '!autodocs'],
  // The stories pin en-US: lift it, the default is what this story is about.
  args: { locale: undefined },
  play: async ({ args, canvas }) => {
    await expect(args.locale).toBeUndefined();
    const monday = new Date(2026, 3, 27);
    await expect(
      canvas.getByText(browserFormat({ weekday: 'short' }).format(monday))
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', {
        name: browserFormat({ month: 'long', year: 'numeric' }).format(TODAY),
      })
    ).toBeVisible();
    const fullDate = browserFormat({
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    await expect(canvas.getAllByRole('group')[0]).toHaveAccessibleName(fullDate.format(monday));
    await expect(canvas.getByRole('button', { name: fullDate.format(TODAY) })).toHaveAttribute(
      'aria-current',
      'date'
    );
  },
};

const CHIP_COLORS = {
  brand: ['bg-brand-50', 'bg-brand-500'],
  success: ['bg-green-50', 'bg-green-500'],
  warning: ['bg-amber-50', 'bg-amber-500'],
  danger: ['bg-red-50', 'bg-red-500'],
  info: ['bg-blue-50', 'bg-blue-500'],
  violet: ['bg-violet-50', 'bg-violet-500'],
} as const;

/** `intent` colors an event's chip and dot, `brand` by default; `violet` is a category color. */
export const IntentColorsTheEvent: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    // One event a day, so that no day folds its chips behind "+N more".
    events: [
      ...(Object.keys(CHIP_COLORS) as (keyof typeof CHIP_COLORS)[]).map((intent, i) => ({
        id: intent,
        title: `${intent} event`,
        start: new Date(2026, 4, 4 + i),
        intent,
      })),
      { id: 'default', title: 'default event', start: new Date(2026, 4, 11) },
    ],
  },
  play: async ({ canvas }) => {
    const chip = (title: string) => canvas.getByTitle(title);
    for (const [intent, [bg, dot]] of Object.entries(CHIP_COLORS)) {
      await expect(chip(`${intent} event`)).toHaveClass(bg);
      await expect(chip(`${intent} event`).querySelector('span[aria-hidden]')).toHaveClass(dot);
    }
    await expect(chip('default event')).toHaveClass('bg-brand-50');
    await expect(chip('default event').querySelector('span[aria-hidden]')).toHaveClass(
      'bg-brand-500'
    );
  },
};

/**
 * A timed event writes its start time before its title; an all-day one, a date with no time,
 * writes none. `allDay` forces the answer: a meeting at midnight is `allDay: false`.
 */
export const TimeShownOnTimedEventsOnly: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    events: [
      { id: 'timed', title: 'Release 2.4', start: new Date(2026, 4, 7, 9, 30) },
      { id: 'date', title: 'Grafana upgrade', start: new Date(2026, 4, 7) },
      { id: 'forced', title: 'Offsite', start: new Date(2026, 4, 8, 14), allDay: true },
      { id: 'midnight', title: 'Batch window', start: new Date(2026, 4, 9), allDay: false },
      {
        id: 'run',
        title: 'KubeCon trip',
        start: new Date(2026, 4, 11, 8),
        end: new Date(2026, 4, 13, 18),
      },
    ],
  },
  play: async ({ canvas }) => {
    const chip = (title: string, day: string) =>
      within(canvas.getByRole('group', { name: day })).getByTitle(title);
    // Newer ICU writes a narrow no-break space before AM and PM.
    const text = (el: HTMLElement) => el.textContent!.replace(/\u202f/g, ' ');
    await expect(text(chip('Release 2.4', 'Thursday, May 7, 2026'))).toBe('9:30 AMRelease 2.4');
    await expect(text(chip('Grafana upgrade', 'Thursday, May 7, 2026'))).toBe('Grafana upgrade');
    await expect(text(chip('Offsite', 'Friday, May 8, 2026'))).toBe('Offsite');
    await expect(text(chip('Batch window', 'Saturday, May 9, 2026'))).toBe('12:00 AMBatch window');
    // A timed event over several days has its time on its first day only.
    await expect(text(chip('KubeCon trip', 'Monday, May 11, 2026'))).toBe('8:00 AMKubeCon trip');
    await expect(text(chip('KubeCon trip', 'Tuesday, May 12, 2026'))).toBe('KubeCon trip');
    await expect(text(chip('KubeCon trip', 'Wednesday, May 13, 2026'))).toBe('KubeCon trip');
  },
};

// ── Narrow screens (#291) ────────────────────────────────────────────────────

/**
 * Below `sm` the weekday names shrink to one letter, the chips to dots, and the picked day (today
 * to begin with) lists its events under the grid.
 */
const mobile: Story = {
  globals: mobileViewport,
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    expectNoHorizontalOverflow();
    await expect(canvas.queryByText('Mon')).not.toBeVisible();
    const letters = canvas.getAllByText('M');
    await expect(letters.some((el) => el.checkVisibility())).toBe(true);

    const today = within(canvas.getByRole('region', { name: 'Events on Thursday, May 7, 2026' }));
    await expect(today.getAllByRole('listitem')).toHaveLength(5);
    // No "+N more" popover: the list under the grid shows everything.
    await expect(canvas.queryByRole('button', { name: /more on/ })).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: 'Monday, May 4, 2026' }));
    await expect(args.onDayClick).toHaveBeenCalledWith(new Date(2026, 4, 4));
    const monday = within(canvas.getByRole('region', { name: 'Events on Monday, May 4, 2026' }));
    await expect(monday.getByText('Sprint planning')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Monday, May 4, 2026' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Wednesday, May 13, 2026' }));
    await expect(canvas.getByText('No events')).toBeVisible();
  },
};

/**
 * The picked day keeps a ring of its own inside its edge: the focus ring is a second one, outside.
 * Here it is today too, filled with the accent.
 */
export const PickedDayFocusRingIsOutside: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const day = canvas.getByRole('button', { name: 'Thursday, May 7, 2026' });
    await expect(day).toHaveAttribute('aria-pressed', 'true');
    await expectFocusRing(day);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The previous month is at the start with a chevron that points to it, the week starts at the
 * start edge, and a day cell keeps its divider on the side the next day is on.
 */
export const MonthNavigationAndWeekMirrorInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => bothDirections(() => <EventCalendar {...args} />),
  play: async ({ canvasElement }) => {
    const button = (box: HTMLElement, name: string) => within(box).getByRole('button', { name });
    expectMirrored(canvasElement, (box) => button(box, 'Previous month'));
    expectMirrored(canvasElement, (box) => button(box, 'Next month'));
    // Monday, the first weekday, and the first cell of the grid, at the start.
    expectMirrored(canvasElement, (box) => box.querySelector('[aria-hidden] > span'));
    const monday = (box: HTMLElement) =>
      within(box).getByRole('group', { name: 'Monday, April 27, 2026' });
    expectMirrored(canvasElement, monday);
    for (const [dir, scale] of [
      ['ltr', 'none'],
      ['rtl', '-1 1'],
    ] as const) {
      const box = directionBox(canvasElement, dir);
      const previous = button(box, 'Previous month');
      const next = button(box, 'Next month');
      expect(startOffset(previous, box)).toBeLessThan(startOffset(next, box));
      // Both chevrons are turned around in right to left, so each still points at its month.
      expect(previous.querySelector('svg')).toHaveClass('lucide-chevron-left');
      expect(next.querySelector('svg')).toHaveClass('lucide-chevron-right');
      for (const control of [previous, next])
        expect(getComputedStyle(control.querySelector('svg')!).scale).toBe(scale);
      // The divider is on the end side of every day but the last of a week.
      expect(getComputedStyle(monday(box)).borderInlineEndWidth).toBe('1px');
      expect(
        getComputedStyle(within(box).getByRole('group', { name: 'Sunday, May 3, 2026' }))
          .borderInlineEndWidth
      ).toBe('0px');
      await userEvent.click(previous);
      await expect(within(box).getByRole('heading', { name: 'April 2026' })).toBeVisible();
    }
  },
};

/** A weekday name the locale abbreviates with a dot (`lun.`) keeps the dot at its end. */
export const WeekdayNamesKeepTheirOrderInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  args: { locale: 'fr-FR' },
  render: (args) => bothDirections(() => <EventCalendar {...args} />),
  play: ({ canvasElement }) => {
    for (const box of canvasElement.querySelectorAll<HTMLElement>('[data-direction]'))
      expectReadsLeftToRight(within(box).getByText('lun.'));
  },
};

// ── Week and day views (#557) ───────────────────────────────────────────────

const laptop = { viewport: { value: 'laptop', isRotated: false } } as const;
const tablet = { viewport: { value: 'tablet', isRotated: false } } as const;
const at = (day: number, hour: number, minute = 0) => new Date(2026, 4, day, hour, minute);
// ICU writes thin and narrow no-break spaces around a dash and before AM and PM.
const plain = (text: string | null) => (text ?? '').replace(/[\u202f\u2009\u00a0]/g, ' ');

/**
 * A day cell is about 100px wide on a tablet: a timed chip's time and title do not share a line
 * there, so the title goes under the time and still reads, instead of being cut to a few pixels.
 * A bare chip of a multi-day event is meant to be a dot: its title is for screen readers.
 */
export const MonthChipsKeepTheirTitleOnATablet: Story = {
  tags: ['!dev', '!autodocs'],
  globals: tablet,
  play: async ({ canvas }) => {
    const day = canvas.getByRole('group', { name: 'Thursday, May 7, 2026' });
    const titles = [...day.querySelectorAll<HTMLElement>('li span.break-words')];
    await expect(titles).toHaveLength(3);
    for (const title of titles) {
      await expect(title.getBoundingClientRect().width, title.textContent!).toBeGreaterThanOrEqual(
        48
      );
    }
    // Under the time, not beside it.
    const chip = titles[0]!.parentElement!;
    const time = chip.querySelector<HTMLElement>('span.tabular-nums')!;
    await expect(titles[0]!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      time.getBoundingClientRect().bottom - 1
    );
  },
};

/** With the room, the time and the title stay on one line. */
export const MonthChipsStayOnOneLineWithRoom: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  play: async ({ canvas }) => {
    const day = canvas.getByRole('group', { name: 'Thursday, May 7, 2026' });
    const chip = day.querySelector<HTMLElement>('li span.break-words')!.parentElement!;
    const title = chip.querySelector<HTMLElement>('span.break-words')!;
    const time = chip.querySelector<HTMLElement>('span.tabular-nums')!;
    await expect(
      Math.abs(title.getBoundingClientRect().top - time.getBoundingClientRect().top)
    ).toBeLessThan(4);
  },
};

// A title longer than a chip or a block is wide.
const LONG_TITLE = 'Rack r02 firmware upgrade, 32 nodes drained, by mlefevre';
const LONG_EVENTS: CalendarEvent[] = [
  { id: 'firmware', title: LONG_TITLE, start: at(7, 9), end: at(7, 12), intent: 'warning' },
  {
    id: 'switch',
    title: 'Core switch reboot, row B, both fabrics',
    start: at(5, 14),
    end: at(5, 15),
  },
];

/** A long title wraps: the month's chip grows to hold it, the week's block wraps it in its height. */
export const LongTitlesWrap: Story = {
  args: { events: LONG_EVENTS, className: 'h-[640px]' },
  globals: laptop,
};

/** In the month, a long title wraps over several lines of its chip, whole, the dot on its first. */
export const LongTitlesWrapInTheMonth: Story = {
  ...LongTitlesWrap,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const chip = canvas.getByRole('button', { name: new RegExp(LONG_TITLE) });
    const title = within(chip).getByText(LONG_TITLE).parentElement!;
    const line = parseFloat(getComputedStyle(title).lineHeight);
    await expect(title.getBoundingClientRect().height).toBeGreaterThan(1.5 * line);
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
    const dot = chip.querySelector<HTMLElement>('span.rounded-full')!;
    const dotCenter = (dot.getBoundingClientRect().top + dot.getBoundingClientRect().bottom) / 2;
    await expect(dotCenter - title.getBoundingClientRect().top).toBeLessThan(line);
  },
};

/**
 * In the week, a block's title wraps over the lines its height gives, and the time keeps the last
 * one: three hours hold the whole title, one hour a line of it.
 */
export const LongTitlesWrapInTheWeek: Story = {
  ...LongTitlesWrap,
  tags: ['!dev', '!autodocs'],
  args: { ...LongTitlesWrap.args, defaultView: 'week' },
  play: async ({ canvas }) => {
    for (const [name, lines] of [
      [LONG_TITLE, 'several'],
      ['Core switch reboot', 'one'],
    ] as const) {
      const block = canvas.getByRole('button', { name: new RegExp(`^${name}`) });
      const [title, time] = [...block.children] as HTMLElement[];
      const line = parseFloat(getComputedStyle(title).lineHeight);
      if (lines === 'several') {
        await expect(title.getBoundingClientRect().height, name).toBeGreaterThan(1.5 * line);
        // Whole: nothing of it is clamped away.
        await expect(title.scrollHeight, name).toBeLessThanOrEqual(title.clientHeight + 1);
      } else {
        await expect(title.getBoundingClientRect().height, name).toBeLessThan(1.5 * line);
      }
      await expect(time.getBoundingClientRect().bottom, name).toBeLessThanOrEqual(
        block.getBoundingClientRect().bottom + 0.5
      );
    }
  },
};

// The week of May 4 to 10, 2026, as `today` (Thursday, 10:42) sees it: a standup each morning, a busy
// Thursday afternoon, an event over midnight on Friday, and three events above the grid.
const WEEK_EVENTS: CalendarEvent[] = [
  { id: 'leave', title: 'Maya on leave', start: at(4, 0), end: at(5, 0), intent: 'info' },
  { id: 'lisbon', title: 'Offsite: Lisbon', start: at(6, 0), end: at(8, 0), intent: 'violet' },
  { id: 'close', title: 'Quarter close', start: at(8, 0), intent: 'warning' },
  { id: 'planning', title: 'Sprint planning', start: at(4, 9, 30), end: at(4, 10, 30) },
  { id: 'design', title: 'Design review', start: at(4, 11), end: at(4, 12), intent: 'violet' },
  {
    id: 'lunch-maya',
    title: 'Lunch with Maya',
    start: at(4, 12, 30),
    end: at(4, 13, 30),
    intent: 'info',
  },
  { id: 'sync', title: 'Capacity sync', start: at(4, 15), end: at(4, 16) },
  { id: 'standup-tue', title: 'Standup', start: at(5, 9), end: at(5, 9, 15) },
  { id: 'vendor-call', title: 'Vendor call', start: at(5, 10), end: at(5, 11), intent: 'info' },
  { id: 'kernel', title: 'Kernel patching', start: at(5, 13), end: at(5, 17), intent: 'warning' },
  { id: 'one-sam', title: '1:1 with Sam', start: at(5, 14), end: at(5, 14, 45), intent: 'violet' },
  { id: 'standup-wed', title: 'Standup', start: at(6, 9), end: at(6, 9, 15) },
  {
    id: 'roadmap',
    title: 'Roadmap workshop',
    start: at(6, 10),
    end: at(6, 12, 30),
    intent: 'success',
  },
  {
    id: 'interview',
    title: 'Candidate interview',
    start: at(6, 11),
    end: at(6, 12),
    intent: 'violet',
  },
  { id: 'intro', title: 'Intro call', start: at(6, 11, 30), end: at(6, 12), intent: 'info' },
  { id: 'handover', title: 'On-call handover', start: at(6, 17), end: at(6, 17, 30) },
  { id: 'standup-thu', title: 'Standup', start: at(7, 9), end: at(7, 9, 15) },
  { id: 'release', title: 'Release 2.4', start: at(7, 9, 30), end: at(7, 11), intent: 'success' },
  {
    id: 'postmortem',
    title: 'Postmortem: API latency',
    start: at(7, 11),
    end: at(7, 12),
    intent: 'danger',
  },
  {
    id: 'team-lunch',
    title: 'Team lunch',
    start: at(7, 12, 30),
    end: at(7, 13, 30),
    intent: 'info',
  },
  {
    id: 'pentest',
    title: 'Pen test window',
    start: at(7, 14),
    end: at(7, 16, 30),
    intent: 'danger',
  },
  { id: 'backup', title: 'Backup audit', start: at(7, 14), end: at(7, 15), intent: 'warning' },
  { id: 'capacity', title: 'Capacity review', start: at(7, 14, 30), end: at(7, 15, 30) },
  { id: 'vendor-sync', title: 'Vendor sync', start: at(7, 14, 30), end: at(7, 15), intent: 'info' },
  { id: 'retro', title: 'Retro', start: at(7, 14, 45), end: at(7, 15, 30), intent: 'violet' },
  { id: 'crit', title: 'Design crit', start: at(8, 10), end: at(8, 11), intent: 'violet' },
  { id: 'demo', title: 'Demo day', start: at(8, 15), end: at(8, 16, 30), intent: 'success' },
  { id: 'dinner', title: 'Offsite dinner', start: at(8, 19), end: at(8, 21), intent: 'info' },
  {
    id: 'cutover',
    title: 'Datacenter cutover',
    start: at(8, 22),
    end: at(9, 1, 30),
    intent: 'danger',
  },
  { id: 'run', title: 'Long run', start: at(10, 9), end: at(10, 11), intent: 'success' },
];

// The hour grid scrolls inside the card: the card's height is the caller's.
const gridArgs = { events: WEEK_EVENTS, className: 'h-[640px]' };

/**
 * The week: a grid of 24 hours that scrolls, opened at 7 AM, one column a day, a row of all-day events
 * above it and a line at the current time. Events that overlap sit side by side, as many as the
 * width allows, the rest behind a "+N" button.
 */
export const Week: Story = {
  args: { ...gridArgs, defaultView: 'week' },
  globals: laptop,
};

/** The same grid, one column. The five events of Thursday afternoon fit side by side. */
export const Day: Story = {
  args: { ...gridArgs, defaultView: 'day' },
  globals: laptop,
};

/**
 * With `onSlotClick`, a click on an empty slot gives the start of its 30-minute slot (a click on the
 * all-day row says `allDay`), and the grid takes one tab stop for a cursor: arrow keys move it, Enter
 * picks the slot.
 */
export const WeekWithSlots: Story = {
  args: { ...gridArgs, defaultView: 'week', onSlotClick: fn() },
  globals: laptop,
};

/** The week in French: the title, the weekdays and the times come from `locale`. */
export const FrenchWeek: Story = {
  args: { ...gridArgs, defaultView: 'week', locale: 'fr-FR' },
  globals: laptop,
};

export const WeekEmpty: Story = {
  args: { ...gridArgs, defaultView: 'week', events: [] },
  globals: laptop,
};

export const WeekChecks: Story = {
  ...Week,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { name: /^May 4\s*–\s*10, 2026$/ })).toBeVisible();
    await expect(canvas.getByRole('radiogroup', { name: 'Calendar view' })).toBeVisible();
    await expect(canvas.getByRole('radio', { name: 'Week' })).toBeChecked();
    await expect(canvas.getByRole('button', { name: 'Today' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Previous week' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Next week' })).toBeVisible();

    // One group a day, Monday first, and one for the all-day events.
    const days = canvas.getAllByRole('group', { name: /^\w+, May \d+, 2026$/ });
    await expect(days).toHaveLength(7);
    await expect(days[0]).toHaveAccessibleName('Monday, May 4, 2026');
    await expect(days[6]).toHaveAccessibleName('Sunday, May 10, 2026');
    const allDay = within(canvas.getByRole('group', { name: 'All-day events' }));
    await expect(allDay.getAllByRole('listitem')).toHaveLength(3);
    await expect(
      allDay.getByRole('button', { name: /^Offsite: Lisbon\s*,\s*May 6\s*–\s*8, 2026$/ })
    ).toBeVisible();
    await expect(allDay.getByRole('button', { name: 'Quarter close' })).toBeVisible();

    // Timed events are listed under their day, in time order; all-day ones are not.
    const thursday = within(canvas.getByRole('group', { name: 'Thursday, May 7, 2026' }));
    await expect(thursday.queryByText('Offsite: Lisbon')).toBeNull();
    const titles = thursday
      .getAllByRole('listitem')
      .map((item) => item.querySelector('bdi')!.textContent);
    await expect(titles).toEqual([
      'Standup',
      'Release 2.4',
      'Postmortem: API latency',
      'Team lunch',
      'Pen test window',
      'Backup audit',
    ]);
    await expect(
      thursday.getByRole('button', { name: /^Release 2\.4\s*9:30\s*–\s*11:00\s*AM$/ })
    ).toBeVisible();

    // The line is at 10:42, in today's column, and says so in the gutter.
    const line = canvasElement.querySelector<HTMLElement>('[data-calendar-now]')!;
    await expect(canvasElement.querySelectorAll('[data-calendar-now]')).toHaveLength(1);
    await expect(canvas.getByRole('group', { name: 'Thursday, May 7, 2026' }).contains(line)).toBe(
      true
    );
    await expect(parseFloat(line.style.top)).toBeCloseTo((642 / 60) * 48 - 1, 1);
    await expect(plain(canvas.getByText(/^10:42/).textContent)).toBe('10:42 AM');

    // Opens at 7 AM: nothing starts before 9, so there is no earlier hour to show.
    const area = canvas.getByRole('group', { name: /^Schedule for/ });
    await expect(area.scrollTop).toBe(7 * 48);
  },
};

/** The grid that scrolls the hours and the all-day row clip an event's ring: it is drawn inside. */
export const EventFocusRingIsInside: Story = {
  ...Week,
  tags: ['!dev', '!autodocs'],
  args: { ...Week.args, onEventClick: fn() },
  play: async ({ canvas }) => {
    await expectFocusRing(canvas.getByRole('button', { name: /^Maya on leave/ }), { inset: true });
    await expectFocusRing(canvas.getByRole('button', { name: /^Sprint planning/ }), {
      inset: true,
    });
  },
};

export const DayChecks: Story = {
  ...Day,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Thursday, May 7, 2026' })).toBeVisible();
    await expect(canvas.getByRole('radio', { name: 'Day' })).toBeChecked();
    await expect(canvas.getByRole('button', { name: 'Previous day' })).toBeVisible();
    await expect(canvas.getAllByRole('group', { name: /^\w+, May \d+, 2026$/ })).toHaveLength(1);

    const group = canvas.getByRole('group', { name: 'Thursday, May 7, 2026' });
    const items = within(group).getAllByRole('listitem');
    await expect(items.map((item) => item.querySelector('bdi')!.textContent)).toEqual([
      'Standup',
      'Release 2.4',
      'Postmortem: API latency',
      'Team lunch',
      'Pen test window',
      'Backup audit',
      'Capacity review',
      'Vendor sync',
      'Retro',
    ]);
    // Everything fits, so there is no "+N".
    await expect(within(group).queryByRole('button', { name: /more on/ })).toBeNull();

    // 48px an hour: Release 2.4 runs from 9:30 to 11:00, minus a 2px gap under it.
    const release = items[1];
    await expect(getComputedStyle(release).top).toBe(`${9.5 * 48}px`);
    await expect(getComputedStyle(release).height).toBe(`${1.5 * 48 - 2}px`);
    // A 15-minute event keeps the height of a line.
    await expect(getComputedStyle(items[0]).height).toBe('20px');

    // The five of the afternoon share the width without touching.
    const afternoon = items.slice(4).map((item) => item.getBoundingClientRect());
    for (const [i, a] of afternoon.entries())
      for (const b of afternoon.slice(i + 1))
        await expect(a.right <= b.left + 0.5 || b.right <= a.left + 0.5).toBe(true);
    await expect(afternoon[0].width).toBeGreaterThan(72);
  },
};

/** Past what the width holds (72px a column, two at least), the rest of the group is a "+N". */
export const WeekOverlapChecks: Story = {
  ...Week,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas, canvasElement }) => {
    const group = canvas.getByRole('group', { name: 'Thursday, May 7, 2026' });
    const thursday = within(group);
    // Five events overlap from 2 PM: two columns fit, so three are behind the button.
    const [pentest, backup] = ['Pen test window', 'Backup audit'].map(
      (name) => thursday.getByRole('button', { name: new RegExp(`^${name}`) }).parentElement!
    );
    const a = pentest.getBoundingClientRect();
    const b = backup.getBoundingClientRect();
    await expect(a.right <= b.left + 0.5 || b.right <= a.left + 0.5).toBe(true);
    await expect(Math.min(a.width, b.width)).toBeGreaterThanOrEqual(72 - 2);
    await expect(thursday.queryByText('Retro')).toBeNull();

    const more = thursday.getByRole('button', { name: '+3 more on Thursday, May 7, 2026' });
    await expect(more).toHaveTextContent('+3');
    await userEvent.click(more);
    const body = within(canvasElement.ownerDocument.body);
    const dialog = within(body.getByRole('dialog', { name: 'Events on Thursday, May 7, 2026' }));
    // The list is the whole day, all-day events included: nine timed and one all-day.
    await expect(dialog.getAllByRole('listitem')).toHaveLength(10);
    await userEvent.click(dialog.getByRole('button', { name: /^2:45\s*PM\s*Retro/ }));
    await expect(args.onEventClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'retro' }));
    await expect(body.queryByRole('dialog')).toBeNull();
  },
};

/** The "+N" button is a target of at least 24px, in every density. */
export const WeekMoreButtonIsATarget: Story = {
  ...Week,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const more = canvas
      .getByRole('group', { name: 'Thursday, May 7, 2026' })
      .querySelector<HTMLElement>('[aria-label^="+3 more"]')!;
    const root = document.documentElement;
    const before = root.dataset.density;
    try {
      for (const density of ['compact', 'default', 'comfortable']) {
        root.dataset.density = density;
        const { width, height } = more.getBoundingClientRect();
        await expect(Math.min(width, height), density).toBeGreaterThanOrEqual(24);
      }
    } finally {
      if (before === undefined) delete root.dataset.density;
      else root.dataset.density = before;
    }
  },
};

// An event that counts how many times its title is read: only a draw of the chip reads it.
let titleReads = 0;
const COUNTED: CalendarEvent[] = [
  {
    id: 'counted',
    get title() {
      titleReads += 1;
      return 'Standup';
    },
    start: at(7, 9),
    end: at(7, 9, 15),
  },
];

/** The pointer moving inside one slot is not a change: the grid does not draw its events again. */
export const WeekHoverInOneSlotDrawsOnce: Story = {
  ...WeekWithSlots,
  args: { ...WeekWithSlots.args, events: COUNTED },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const wednesday = canvas.getByRole('group', { name: 'Wednesday, May 6, 2026' });
    const rect = wednesday.getBoundingClientRect();
    const move = (minutes: number) =>
      userEvent.pointer({
        target: wednesday,
        coords: { clientX: rect.left + 8, clientY: rect.top + (minutes / 60) * 48 },
      });
    await move(8 * 60 + 5);
    // The 8:00 slot is shown under the pointer.
    await expect(wednesday.querySelector('.bg-brand-500\\/10')).not.toBeNull();
    // Let what that move set going settle, then count from here.
    await new Promise((resolve) => setTimeout(resolve, 100));
    titleReads = 0;
    await move(8 * 60 + 10);
    await move(8 * 60 + 25);
    await expect(titleReads).toBe(0);
    // Another slot is a change, and draws.
    await move(9 * 60 + 10);
    await expect(titleReads).toBeGreaterThan(0);
  },
};

/** An event over midnight is cut at 24:00 and picks up at 00:00, square where it was cut. */
export const WeekMidnightChecks: Story = {
  ...Week,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const friday = within(canvas.getByRole('group', { name: 'Friday, May 8, 2026' }));
    const saturday = within(canvas.getByRole('group', { name: 'Saturday, May 9, 2026' }));
    const first = friday.getByRole('button', { name: /^Datacenter cutover/ });
    const second = saturday.getByRole('button', { name: /^Datacenter cutover/ });
    await expect(plain(first.textContent)).toMatch(/10:00 PM – 1:30 AM, continues on the next day/);
    await expect(plain(second.textContent)).toMatch(/, continued from the previous day/);
    // 22:00 to midnight on Friday, midnight to 1:30 on Saturday.
    await expect(getComputedStyle(first.parentElement!).top).toBe(`${22 * 48}px`);
    await expect(getComputedStyle(first.parentElement!).height).toBe(`${2 * 48 - 2}px`);
    await expect(getComputedStyle(second.parentElement!).top).toBe('0px');
    await expect(getComputedStyle(second.parentElement!).height).toBe(`${1.5 * 48 - 2}px`);
    // Square at the cut, round at the other end.
    await expect(getComputedStyle(first).borderBottomLeftRadius).toBe('0px');
    await expect(getComputedStyle(first).borderTopRightRadius).not.toBe('0px');
    await expect(getComputedStyle(second).borderTopLeftRadius).toBe('0px');
    await expect(getComputedStyle(second).borderBottomRightRadius).not.toBe('0px');
  },
};

/** The grid opens an hour before the first event when that is earlier than 8 AM. */
export const WeekOpensBeforeAnEarlyEvent: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...gridArgs,
    defaultView: 'week',
    events: [
      { id: 'flight', title: 'Flight to Lisbon', start: at(7, 6, 30), end: at(7, 9) },
      { id: 'late', title: 'Dinner', start: at(7, 20), end: at(7, 22) },
    ],
  },
  play: async ({ canvas }) => {
    // 6:30 is in the hour of 6, so it opens on 5.
    await expect(canvas.getByRole('group', { name: /^Schedule for/ }).scrollTop).toBe(5 * 48);
  },
};

// Events that load after the grid is drawn arrive in a later render, as a fetch's answer would.
const LoadsLater = (args: EventCalendarProps) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  return (
    <>
      <button
        type="button"
        onClick={() =>
          setEvents([
            { id: 'flight', title: 'Flight to Lisbon', start: at(7, 5, 30), end: at(7, 7) },
          ])
        }
      >
        Load events
      </button>
      <EventCalendar {...args} events={events} />
    </>
  );
};

/**
 * Events that arrive after the grid is drawn bring it to the first one, as if it had opened with
 * them: 5:30 is in the hour of 5, so the hours open on 4. Moving on to another period keeps them.
 */
export const WeekFollowsEventsThatArriveLate: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...gridArgs, defaultView: 'week' },
  render: (args) => <LoadsLater {...args} />,
  play: async ({ canvas }) => {
    const area = canvas.getByRole('group', { name: /^Schedule for/ });
    await expect(area.scrollTop).toBe(7 * 48);
    await userEvent.click(canvas.getByRole('button', { name: 'Load events' }));
    await waitFor(() => expect(area.scrollTop).toBe(4 * 48));
    await userEvent.click(canvas.getByRole('button', { name: 'Next week' }));
    await expect(canvas.getByRole('heading', { name: /^May 11\s*–\s*17, 2026$/ })).toBeVisible();
    await expect(area.scrollTop).toBe(4 * 48);
  },
};

/** The day is the same grid. */
export const DayFollowsEventsThatArriveLate: Story = {
  ...WeekFollowsEventsThatArriveLate,
  tags: ['!dev', '!autodocs'],
  args: { ...gridArgs, defaultView: 'day' },
  play: async ({ canvas }) => {
    const area = canvas.getByRole('group', { name: /^Schedule for/ });
    await expect(area.scrollTop).toBe(7 * 48);
    await userEvent.click(canvas.getByRole('button', { name: 'Load events' }));
    await waitFor(() => expect(area.scrollTop).toBe(4 * 48));
  },
};

/** A person who already scrolled keeps their place: late events do not pull the grid back. */
export const WeekLeavesAScrolledGridAlone: Story = {
  ...WeekFollowsEventsThatArriveLate,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const area = canvas.getByRole('group', { name: /^Schedule for/ });
    area.scrollTop = 600;
    // The scroll event comes with the next frame; let it be heard.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(area.scrollTop).toBe(600);
    await userEvent.click(canvas.getByRole('button', { name: 'Load events' }));
    await expect(canvas.getByRole('button', { name: /^Flight to Lisbon/ })).toBeVisible();
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(area.scrollTop).toBe(600);
  },
};

export const WeekEmptyChecks: Story = {
  ...WeekEmpty,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('No events this week');
    // Seven columns of hours are still drawn, with the line in today's.
    await expect(canvas.getAllByRole('group', { name: /^\w+, May \d+, 2026$/ })).toHaveLength(7);
    await userEvent.click(canvas.getByRole('radio', { name: 'Day' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('No events this day');
  },
};

/** The toolbar moves by the period of the view, and a view switch keeps to the current period. */
export const ViewsAndNavigationChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: gridArgs,
  play: async ({ args, canvas }) => {
    // From the current month to the current week, then the current day.
    await userEvent.click(canvas.getByRole('radio', { name: 'Week' }));
    await expect(args.onViewChange).toHaveBeenLastCalledWith('week');
    await expect(canvas.getByRole('heading', { name: /^May 4\s*–\s*10, 2026$/ })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(at(4, 0));
    await userEvent.click(canvas.getByRole('radio', { name: 'Day' }));
    await expect(canvas.getByRole('heading', { name: 'Thursday, May 7, 2026' })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(at(7, 0));

    await userEvent.click(canvas.getByRole('button', { name: 'Next day' }));
    await expect(canvas.getByRole('heading', { name: 'Friday, May 8, 2026' })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(at(8, 0));
    await expect(canvas.getByRole('button', { name: 'Today' })).toBeEnabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Today' }));
    await expect(canvas.getByRole('heading', { name: 'Thursday, May 7, 2026' })).toBeVisible();

    // Weeks: forward, back past the start, back to today.
    await userEvent.click(canvas.getByRole('radio', { name: 'Week' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next week' }));
    await expect(canvas.getByRole('heading', { name: /^May 11\s*–\s*17, 2026$/ })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(at(11, 0));
    await expect(canvas.queryByRole('group', { name: 'Monday, May 4, 2026' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Previous week' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Previous week' }));
    await expect(canvas.getByRole('heading', { name: /^Apr 27\s*–\s*May 3, 2026$/ })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(new Date(2026, 3, 27));

    // From a week that is not the current one, the month is the one its Thursday is in.
    await userEvent.click(canvas.getByRole('radio', { name: 'Month' }));
    await expect(canvas.getByRole('heading', { name: 'April 2026' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Today' }));
    await expect(canvas.getByRole('heading', { name: 'May 2026' })).toBeVisible();
  },
};

/** With `view` set and no host to follow it, the toolbar reports the pick and the view stays. */
export const ControlledViewChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...gridArgs, view: 'week' },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Day' }));
    await expect(args.onViewChange).toHaveBeenCalledWith('day');
    await expect(canvas.getByRole('heading', { name: /^May 4\s*–\s*10, 2026$/ })).toBeVisible();
  },
};

/** `views={['week']}`: the week alone, with no switch. */
export const WeekOnly: Story = {
  args: { ...gridArgs, views: ['week'] },
  globals: laptop,
};

/** The switch offers the views of `views`, and the first of them opens when the month is not one. */
export const ViewsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...gridArgs, views: ['day', 'week'] },
  play: async ({ args, canvas }) => {
    const views = canvas.getByRole('radiogroup', { name: 'Calendar view' });
    // In the switch's own order, whatever the order given.
    await expect(
      within(views)
        .getAllByRole('radio')
        .map((option) => option.textContent)
    ).toEqual(['Week', 'Day']);
    await expect(within(views).getByRole('radio', { name: 'Week' })).toBeChecked();
    await expect(canvas.getByRole('heading', { name: /^May 4\s*–\s*10, 2026$/ })).toBeVisible();
    await userEvent.click(within(views).getByRole('radio', { name: 'Day' }));
    await expect(args.onViewChange).toHaveBeenLastCalledWith('day');
  },
};

/** One view: no switch at all. */
export const WeekOnlyChecks: Story = {
  ...WeekOnly,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('radiogroup')).toBeNull();
    await expect(canvas.getByRole('heading', { name: /^May 4\s*–\s*10, 2026$/ })).toBeVisible();
  },
};

/** An empty `views` offers the three views, the month first. */
export const EmptyViewsOfferTheThree: Story = {
  tags: ['!dev', '!autodocs'],
  args: { views: [] },
  play: async ({ canvas }) => {
    const views = canvas.getByRole('radiogroup', { name: 'Calendar view' });
    await expect(within(views).getAllByRole('radio')).toHaveLength(3);
    await expect(within(views).getByRole('radio', { name: 'Month' })).toBeChecked();
  },
};

/**
 * One time format in every view: in en-GB the month's chip writes `09:00`, as the week's block
 * writes `09:00–10:30`, not `9:00` next to it.
 */
export const OneTimeFormatInEveryView: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  args: {
    className: 'h-[640px]',
    locale: 'en-GB',
    events: [{ id: 'release', title: 'Release', start: at(7, 9), end: at(7, 10, 30) }],
  },
  play: async ({ canvas }) => {
    await expect(plain(canvas.getByRole('button', { name: /Release/ }).textContent)).toMatch(
      /^09:00/
    );
    await userEvent.click(canvas.getByRole('radio', { name: 'Week' }));
    await expect(plain(canvas.getByRole('button', { name: /Release/ }).textContent)).toMatch(
      /09:00\s*[–-]\s*10:30/
    );
  },
};

/** The week in French: titles, weekdays, hours and times are `locale`'s, the grid does not move. */
export const FrenchWeekChecks: Story = {
  ...FrenchWeek,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: /^4\s*[–-]\s*10 mai 2026$/ })).toBeVisible();
    const days = canvas.getAllByRole('group', { name: /^[a-zé]+ \d+ [a-zé]+ 2026$/ });
    await expect(days[0]).toHaveAccessibleName('lundi 4 mai 2026');
    await expect(days[6]).toHaveAccessibleName('dimanche 10 mai 2026');
    await expect(canvas.getAllByText(/^lun\.?$/)[0]).toBeVisible();
    const thursday = within(canvas.getByRole('group', { name: 'jeudi 7 mai 2026' }));
    await expect(
      thursday.getByRole('button', { name: /^Release 2\.4\s*09:30\s*[–-]\s*11:00$/ })
    ).toBeVisible();
    await expect(canvas.getByText(/^09\s*h$/)).toBeVisible();
  },
};

export const WeekSlotClickChecks: Story = {
  ...WeekWithSlots,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    // A pointer press at a minute of the day, in an empty part of its column.
    const press = async (group: HTMLElement, minutes: number) => {
      const rect = group.getBoundingClientRect();
      await userEvent.pointer({
        keys: '[MouseLeft]',
        target: group,
        coords: { clientX: rect.left + 8, clientY: rect.top + (minutes / 60) * 48 },
      });
    };
    const wednesday = canvas.getByRole('group', { name: 'Wednesday, May 6, 2026' });
    await press(wednesday, 8 * 60 + 15);
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(at(6, 8, 0), { allDay: false });
    await press(wednesday, 8 * 60 + 45);
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(at(6, 8, 30), { allDay: false });
    await press(wednesday, 23 * 60 + 59);
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(at(6, 23, 30), { allDay: false });
    await expect(args.onSlotClick).toHaveBeenCalledTimes(3);

    // An event takes its own click: no slot is chosen under it.
    await userEvent.click(canvas.getByRole('button', { name: /^Roadmap workshop/ }));
    await expect(args.onEventClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'roadmap' })
    );
    await expect(args.onSlotClick).toHaveBeenCalledTimes(3);

    // A click in the all-day row, in a day with no event there: the day, flagged all-day.
    const saturday = canvas
      .getByRole('group', { name: 'Saturday, May 9, 2026' })
      .getBoundingClientRect();
    const row = canvas.getByRole('group', { name: 'All-day events' }).getBoundingClientRect();
    const cell = document.elementFromPoint(
      saturday.left + saturday.width / 2,
      row.top + row.height / 2
    )!;
    await userEvent.click(cell);
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(at(9, 0), { allDay: true });
  },
};

/** One tab stop for a cursor on the slots; the status line says where it is. */
export const WeekKeyboardCursorChecks: Story = {
  ...WeekWithSlots,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    const grid = canvas.getByRole('group', { name: /^Schedule for/ });
    const status = canvas.getByRole('status');
    await expect(status.textContent).toBe('');
    // A focus the test gives by hand is not inside the `act` of a user event: let React draw it.
    grid.focus();
    await waitFor(() => expect(status).toHaveTextContent(/^Thursday, May 7, 2026, .*Press Enter/));

    await userEvent.keyboard('{Home}');
    await expect(plain(status.textContent)).toMatch(/^Thursday, May 7, 2026, 12:00 AM\./);
    await userEvent.keyboard('{ArrowDown}');
    await expect(plain(status.textContent)).toMatch(/12:30 AM\./);
    // The next day is the arrow toward the end of the line, whichever way the page reads.
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(plain(status.textContent)).toMatch(/^Friday, May 8, 2026, 12:30 AM\./);
    await userEvent.keyboard('{Enter}');
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(at(8, 0, 30), { allDay: false });
    await userEvent.keyboard('{End}');
    await expect(plain(status.textContent)).toMatch(/11:30 PM\./);
    await userEvent.keyboard('{ArrowUp}');
    await expect(plain(status.textContent)).toMatch(/11:00 PM\./);

    // Past the last day of the week, the next week comes up with the cursor on its first day.
    await userEvent.keyboard(`{${keyToEnd()}}{${keyToEnd()}}`);
    await expect(plain(status.textContent)).toMatch(/^Sunday, May 10, 2026, 11:00 PM\./);
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('heading', { name: /^May 11\s*–\s*17, 2026$/ })).toBeVisible();
    await expect(args.onDateChange).toHaveBeenLastCalledWith(at(11, 0));
    await expect(plain(status.textContent)).toMatch(/^Monday, May 11, 2026, 11:00 PM\./);
    await userEvent.keyboard('{PageUp}');
    await expect(canvas.getByRole('heading', { name: /^May 4\s*–\s*10, 2026$/ })).toBeVisible();
    await expect(plain(status.textContent)).toMatch(/^Monday, May 4, 2026, 11:00 PM\./);

    // The slot is drawn where the status says it is, and the grid sits still when it leaves.
    await expect(grid.querySelector('[class*="ring-2"]')).not.toBeNull();
    grid.blur();
    await waitFor(() => expect(status.textContent).toBe(''));
    await expect(grid.querySelector('[class*="ring-2"]')).toBeNull();
  },
};

/**
 * The grid is a group, not an application: the status line says where the cursor is. Up from the
 * first slot of a day goes to the all-day row, along it the arrows go from day to day, Enter picks
 * the day as `allDay`, and Down comes back to the first slot.
 */
export const WeekKeyboardCursorReachesTheAllDayRow: Story = {
  ...WeekWithSlots,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole('application')).toBeNull();
    const grid = canvas.getByRole('group', { name: /^Schedule for/ });
    const status = canvas.getByRole('status');
    const ring = () =>
      canvas.getByRole('group', { name: 'All-day events' }).querySelector('[class*="ring-2"]');
    grid.focus();
    await waitFor(() => expect(status).toHaveTextContent(/Press Enter/));
    await userEvent.keyboard('{Home}');
    await expect(plain(status.textContent)).toMatch(/^Thursday, May 7, 2026, 12:00 AM\./);
    await expect(ring()).toBeNull();

    await userEvent.keyboard('{ArrowUp}');
    await expect(plain(status.textContent)).toMatch(
      /^Thursday, May 7, 2026, all-day\. Press Enter/
    );
    await expect(ring()).not.toBeNull();
    // Along the row it is a day at a time, and Up has nowhere further to go.
    await userEvent.keyboard(`{${keyToEnd()}}{ArrowUp}`);
    await expect(plain(status.textContent)).toMatch(/^Friday, May 8, 2026, all-day\./);
    await userEvent.keyboard('{Enter}');
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(at(8, 0), { allDay: true });

    // Down is the first slot of the day, and the ring leaves the row.
    await userEvent.keyboard('{ArrowDown}');
    await expect(plain(status.textContent)).toMatch(/^Friday, May 8, 2026, 12:00 AM\./);
    await expect(ring()).toBeNull();
    // Home and End from the row are the first and last slots of the day, as everywhere.
    await userEvent.keyboard('{ArrowUp}{End}');
    await expect(plain(status.textContent)).toMatch(/^Friday, May 8, 2026, 11:30 PM\./);
  },
};

/** A click on a slot focuses the grid without starting the keyboard cursor: no ring, no status row. A key then shows it. */
export const WeekPointerFocusKeepsTheCursorHidden: Story = {
  ...WeekWithSlots,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    const grid = canvas.getByRole('group', { name: /^Schedule for/ });
    const status = canvas.getByRole('status');
    const ring = () => grid.querySelector('[class*="ring-2"]');
    // The status line is visually hidden (1px) until the cursor shows.
    const rowHeight = () => status.getBoundingClientRect().height;
    await expect(rowHeight()).toBeLessThanOrEqual(1);

    // The focus a person's click gives: a click made by a test is scripted, and Chromium counts
    // its focus as the keyboard's.
    grid.focus({ focusVisible: false } as FocusOptions);
    await expect(grid).toHaveFocus();
    await expect(grid.matches(':focus-visible')).toBe(false);
    const wednesday = canvas.getByRole('group', { name: 'Wednesday, May 6, 2026' });
    const rect = wednesday.getBoundingClientRect();
    await userEvent.pointer({
      keys: '[MouseLeft]',
      target: wednesday,
      coords: { clientX: rect.left + 8, clientY: rect.top + ((8 * 60 + 15) / 60) * 48 },
    });
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(at(6, 8, 0), { allDay: false });
    // Let React draw what the focus would have started.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(ring()).toBeNull();
    await expect(status.textContent).toBe('');
    await expect(rowHeight()).toBeLessThanOrEqual(1);

    // The first key shows the cursor where the keyboard would have started, the next ones move it.
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(status).toHaveTextContent(/^Thursday, May 7, 2026, .*Press Enter/));
    await expect(ring()).not.toBeNull();
    await expect(rowHeight()).toBeGreaterThan(1);
    await expect(args.onSlotClick).toHaveBeenCalledTimes(1);
    const first = plain(status.textContent);
    await userEvent.keyboard('{ArrowDown}');
    await expect(plain(status.textContent)).not.toBe(first);

    // Focus from the keyboard shows it at once.
    grid.blur();
    await waitFor(() => expect(status.textContent).toBe(''));
    await expect(ring()).toBeNull();
    grid.focus();
    await expect(grid.matches(':focus-visible')).toBe(true);
    await waitFor(() => expect(status).toHaveTextContent(/Press Enter/));
    await expect(ring()).not.toBeNull();
  },
};

/** Without `onSlotClick` the grid is a region you can scroll with the keyboard, and nothing else. */
export const WeekWithoutSlotsChecks: Story = {
  ...Week,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('application')).toBeNull();
    const region = canvas.getByRole('group', { name: /^Schedule for/ });
    await expect(region).toHaveAttribute('tabindex', '0');
    // Only the events and the toolbar are the other stops: no status line.
    await expect(canvas.queryByRole('status')).toBeNull();
  },
};

/** The columns read from the end side, the hours are on the start side, events start at the start. */
export const WeekMirrorsInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...gridArgs, defaultView: 'week' },
  globals: laptop,
  render: (args) => bothDirections(() => <EventCalendar {...args} />),
  play: async ({ canvasElement }) => {
    const group = (box: HTMLElement, name: string) => within(box).getByRole('group', { name });
    // Monday first, at the start edge; the hours too.
    expectMirrored(canvasElement, (box) => group(box, 'Monday, May 4, 2026'));
    expectMirrored(canvasElement, (box) => within(box).getAllByText(/^9\s*AM$/)[0]);
    expectMirrored(canvasElement, (box) => group(box, 'All-day events'));
    // An event keeps to the start side of its column.
    expectMirrored(canvasElement, (box) =>
      within(group(box, 'Thursday, May 7, 2026')).getByRole('button', { name: /^Release 2\.4/ })
    );
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const monday = group(box, 'Monday, May 4, 2026').getBoundingClientRect();
      const sunday = group(box, 'Sunday, May 10, 2026').getBoundingClientRect();
      expect(startEdge(monday, box)).toBeLessThan(startEdge(sunday, box));
    }
  },
};

// ── The hour grid's ref (#747) ──────────────────────────────────────────────

// The ref the stories below give `gridRef`, read back by their checks.
const slotGrid: RefObject<HTMLDivElement | null> = { current: null };

// A week whose slots open a dialog that gives the focus back to the hour grid when it closes.
const SlotOpensADialog = (args: EventCalendarProps) => {
  const [slot, setSlot] = useState<Date | null>(null);
  return (
    <>
      <EventCalendar
        {...args}
        gridRef={slotGrid}
        onSlotClick={(start, info) => {
          args.onSlotClick?.(start, info);
          setSlot(start);
        }}
      />
      <Modal open={slot !== null} onClose={() => setSlot(null)} returnFocus={slotGrid}>
        <Modal.Header title="New plan" />
        <Modal.Body>
          Starts {slot?.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
        </Modal.Body>
      </Modal>
    </>
  );
};

/**
 * `gridRef` points at the hour grid, the one tab stop of the slots: a dialog that a slot opens
 * names it as its `returnFocus`, and the focus goes back to the grid when it closes.
 */
export const WeekSlotOpensADialog: Story = {
  args: { ...gridArgs, defaultView: 'week', onSlotClick: fn() },
  globals: laptop,
  render: (args) => <SlotOpensADialog {...args} />,
};

/** From the keyboard: Enter on a slot opens the dialog, Escape closes it on the hour grid. */
export const WeekSlotDialogGivesTheFocusBack: Story = {
  ...WeekSlotOpensADialog,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    const grid = canvas.getByRole('group', { name: /^Schedule for/ });
    await expect(slotGrid.current).toBe(grid);
    grid.focus({ preventScroll: true });
    // The first key shows the cursor, the second picks its slot.
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{Enter}');
    await expect(args.onSlotClick).toHaveBeenCalledTimes(1);
    const dialog = await within(document.body).findByRole('dialog', { name: 'New plan' });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(grid).toHaveFocus();
  },
};

/** The month has no hour grid: `gridRef` is `null` there, and the grid once the week shows. */
export const GridRefFollowsTheView: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...gridArgs },
  render: (args) => <EventCalendar {...args} gridRef={slotGrid} />,
  play: async ({ canvas }) => {
    await expect(slotGrid.current).toBeNull();
    await userEvent.click(canvas.getByRole('radio', { name: 'Week' }));
    await expect(slotGrid.current).toBe(canvas.getByRole('group', { name: /^Schedule for/ }));
  },
};

/** Events the host froze (a store that freezes its state) are drawn as any other, in a zone too. */
export const FrozenEventsAreDrawn: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    timeZone: 'UTC',
    events: EVENTS.map((event) => Object.freeze({ ...event })),
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Release 2\.4/ }));
    await expect(args.onEventClick).toHaveBeenCalledWith(
      args.events.find((event) => event.id === 'release')
    );
  },
};

// ── Time zone (#747) ──────────────────────────────────────────────────────────

/**
 * The week in Tokyo time (`timeZone="Asia/Tokyo"`): each event sits at the hour a clock in Tokyo
 * shows when it happens, whatever the zone of the browser, and so do today and the line of the
 * current time.
 */
export const WeekInTokyo: Story = {
  args: { ...gridArgs, defaultView: 'week', timeZone: 'Asia/Tokyo' },
  globals: laptop,
};

// A moment given in UTC, so the checks hold in any browser zone.
const utc = (month: number, day: number, hour: number, minute = 0) =>
  new Date(Date.UTC(2026, month, day, hour, minute));

/**
 * In a zone, an event is drawn at that zone's time, Today, the arrows and a slot give back the
 * moments that zone shows, and a click on an event gives the host its own event.
 */
export const TimeZoneChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  args: {
    className: 'h-[640px]',
    defaultView: 'week',
    timeZone: 'Asia/Tokyo',
    // 10:42 on Thursday 7 May in Tokyo.
    today: utc(4, 7, 1, 42),
    // 09:30 to 11:00 in Tokyo.
    events: [{ id: 'plan', title: 'Firmware r02', start: utc(4, 7, 0, 30), end: utc(4, 7, 2) }],
    onSlotClick: fn(),
  },
  play: async ({ args, canvas }) => {
    const thursday = canvas.getByRole('group', { name: 'Thursday, May 7, 2026' });
    const plan = within(thursday).getByRole('button', { name: /^Firmware r02/ });
    await expect(plain(plan.textContent)).toMatch(/9:30 – 11:00 AM/);
    await expect(getComputedStyle(plan.parentElement!).top).toBe(`${9.5 * 48}px`);
    await expect(getComputedStyle(plan.parentElement!).height).toBe(`${1.5 * 48 - 2}px`);
    await userEvent.click(plan);
    await expect(args.onEventClick).toHaveBeenCalledWith(args.events[0]);

    // 10:00 on Thursday in Tokyo is 01:00 UTC.
    const rect = thursday.getBoundingClientRect();
    await userEvent.pointer({
      keys: '[MouseLeft]',
      target: thursday,
      coords: { clientX: rect.right - 8, clientY: rect.top + 10.25 * 48 },
    });
    await expect(args.onSlotClick).toHaveBeenLastCalledWith(utc(4, 7, 1), { allDay: false });

    // Monday 11 May starts at 00:00 in Tokyo, 15:00 UTC the day before.
    await userEvent.click(canvas.getByRole('button', { name: 'Next week' }));
    await expect(args.onDateChange).toHaveBeenLastCalledWith(utc(4, 10, 15));
  },
};

/**
 * A time the browser's own clocks skip keeps its place in the zone drawn. Paris skips 02:00 to 03:00
 * on 29 March 2026; in UTC, 02:30 that day exists, and a calendar in UTC draws it at 02:30 in a
 * Paris browser too. Run the story tests with `env TZ=Europe/Paris` to see it there.
 */
export const TimeZoneKeepsAnHourTheBrowserSkips: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  args: {
    className: 'h-[640px]',
    defaultView: 'day',
    timeZone: 'UTC',
    today: utc(2, 29, 10),
    events: [
      { id: 'night', title: 'Night plan', start: utc(2, 29, 2, 30), end: utc(2, 29, 3, 30) },
    ],
  },
  play: async ({ canvas }) => {
    const plan = canvas.getByRole('button', { name: /^Night plan/ });
    await expect(plain(plan.textContent)).toMatch(/2:30 – 3:30 AM/);
    await expect(getComputedStyle(plan.parentElement!).top).toBe(`${2.5 * 48}px`);
  },
};

// ── The week and the day on a phone ─────────────────────────────────────────

/**
 * Below `sm` a week is a strip of its seven days, a dot for each event, and the grid of the picked
 * day under it; Previous and Next move by a week. The view keeps its name: this is how the week fits.
 */
const weekMobile: Story = {
  args: { ...gridArgs, defaultView: 'week', onSlotClick: fn() },
  globals: mobileViewport,
};

/** The day is the same grid, one column wide already. */
const dayMobile: Story = {
  args: { ...gridArgs, defaultView: 'day' },
  globals: mobileViewport,
};

export const WeekMobileChecks: Story = {
  ...weekMobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    expectNoHorizontalOverflow();
    // The view picker sits under the title and spans the card.
    const heading = canvas.getByRole('heading', { name: /^May 4\s*–\s*10, 2026$/ });
    const picker = canvas.getByRole('radiogroup', { name: 'Calendar view' });
    await expect(picker.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      heading.getBoundingClientRect().bottom
    );
    await expect(picker.getBoundingClientRect().width).toBeGreaterThan(
      heading.parentElement!.getBoundingClientRect().width - 40
    );

    // The week is the strip, today picked, and one column of hours under it.
    const strip = within(canvas.getByRole('group', { name: 'Days of the week' }));
    await expect(strip.getAllByRole('button')).toHaveLength(7);
    const thursday = strip.getByRole('button', { name: 'Thursday, May 7, 2026' });
    await expect(thursday).toHaveAttribute('aria-pressed', 'true');
    await expect(thursday).toHaveAttribute('aria-current', 'date');
    await expect(canvas.getAllByRole('group', { name: /^\w+, May \d+, 2026$/ })).toHaveLength(1);
    await expect(canvas.getByRole('group', { name: 'Thursday, May 7, 2026' })).toBeVisible();
    // Only the offsite runs through Thursday: the row lists the picked day's all-day events.
    await expect(
      within(canvas.getByRole('group', { name: 'All-day events' })).getAllByRole('listitem')
    ).toHaveLength(1);

    // Picking a day swaps the grid, and tells the host.
    await userEvent.click(strip.getByRole('button', { name: 'Friday, May 8, 2026' }));
    await expect(args.onDayClick).toHaveBeenCalledWith(at(8, 0));
    await expect(strip.getByRole('button', { name: 'Friday, May 8, 2026' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(thursday).toHaveAttribute('aria-pressed', 'false');
    const friday = within(canvas.getByRole('group', { name: 'Friday, May 8, 2026' }));
    await expect(friday.getByRole('button', { name: /^Demo day/ })).toBeVisible();
    await expect(canvas.queryByRole('group', { name: 'Thursday, May 7, 2026' })).toBeNull();
    await expect(
      within(canvas.getByRole('group', { name: 'All-day events' })).getAllByRole('listitem')
    ).toHaveLength(2);

    // The arrows go a week; the picked day falls back to the first day of the new one.
    await userEvent.click(canvas.getByRole('button', { name: 'Next week' }));
    await expect(canvas.getByRole('heading', { name: /^May 11\s*–\s*17, 2026$/ })).toBeVisible();
    await expect(
      within(canvas.getByRole('group', { name: 'Days of the week' })).getByRole('button', {
        name: 'Monday, May 11, 2026',
      })
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onDateChange).toHaveBeenLastCalledWith(at(11, 0));
  },
};

export const DayMobileChecks: Story = {
  ...dayMobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    // No strip in the day: its grid is already one column.
    await expect(canvas.queryByRole('group', { name: 'Days of the week' })).toBeNull();
    const group = canvas.getByRole('group', { name: 'Thursday, May 7, 2026' });
    await expect(group).toBeVisible();
    // The five events of the afternoon: the column is as wide as the phone, so 72px a column
    // fits as many as the width gives, and the rest are behind a "+N".
    const items = within(group).getAllByRole('listitem');
    const more = within(group).queryByRole('button', { name: /more on/ });
    await expect(items.length + (more ? Number(more.textContent!.replace('+', '')) : 0)).toBe(9);
    for (const item of items) {
      const box = item.getBoundingClientRect();
      await expect(box.right).toBeLessThanOrEqual(group.getBoundingClientRect().right + 1);
    }
  },
};

// The words of a view that change with it: the gender of "mois", "semaine" and "jour" is why a
// label takes the view and not a unit to fill in.
const FRENCH_UNIT = { month: 'le mois', week: 'la semaine', day: 'le jour' } as const;
const FRENCH_CALENDAR: EventCalendarLabels = {
  viewSwitch: 'Affichage du calendrier',
  month: 'Mois',
  week: 'Semaine',
  day: 'Jour',
  today: "Aujourd'hui",
  alreadyShowing: (view) => `Affiche déjà ${FRENCH_UNIT[view]} en cours`,
  backToCurrent: (view) => `Revenir à ${FRENCH_UNIT[view]} en cours`,
  previous: (view) =>
    ({ month: 'Mois précédent', week: 'Semaine précédente', day: 'Jour précédent' })[view],
  next: (view) => ({ month: 'Mois suivant', week: 'Semaine suivante', day: 'Jour suivant' })[view],
  empty: (view) => `Aucun événement pour ${FRENCH_UNIT[view]}`,
  more: 'de plus',
  hiddenEvents: (hidden, day) => `+${hidden} de plus le ${day}`,
  eventsOn: (day) => `Événements du ${day}`,
  noEventsOnDay: 'Aucun événement',
  schedule: (period) => `Planning de ${period}`,
  weekDays: 'Jours de la semaine',
  allDayEvents: 'Événements de la journée',
  allDay: 'journée',
  continuedFrom: ', suite de la veille',
  continuesOn: ', se poursuit le lendemain',
  cursorOnDay: (day) => `${day}, journée. Appuyez sur Entrée pour choisir ce jour.`,
  cursorOnSlot: (day, time) => `${day}, ${time}. Appuyez sur Entrée pour choisir cet horaire.`,
};

/**
 * The provider's labels name the buttons, the lists and the views, and its locale writes the dates;
 * the calendar's own labels win over them.
 */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <LabelsProvider locale="fr-FR" labels={{ eventCalendar: FRENCH_CALENDAR }}>
      <EventCalendar
        {...args}
        locale={undefined}
        labels={{ today: 'Ce jour' }}
        onSlotClick={() => {}}
      />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Mois précédent' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Mois suivant' })).toBeVisible();
    // Its own `today` wins; the provider's `viewSwitch` names the switch.
    await expect(canvas.getByRole('button', { name: 'Ce jour' })).toBeDisabled();
    await expect(canvas.queryByRole('button', { name: "Aujourd'hui" })).toBeNull();
    await expect(canvas.getByRole('radiogroup', { name: 'Affichage du calendrier' })).toBeVisible();
    // A busy day: its button says how many events it hides, and opens their list.
    const more = canvas.getByRole('button', { name: '+2 de plus le jeudi 7 mai 2026' });
    await expect(more).toHaveTextContent('+2 de plus');
    await userEvent.click(more);
    await expect(
      await within(document.body).findByRole('dialog', { name: 'Événements du jeudi 7 mai 2026' })
    ).toBeVisible();
    await userEvent.keyboard('{Escape}');
    // The week: the hour grid and its row of all-day events.
    await userEvent.click(canvas.getByRole('radio', { name: 'Semaine' }));
    await expect(canvas.getByRole('button', { name: 'Semaine précédente' })).toBeVisible();
    await expect(canvas.getByRole('group', { name: /^Planning de / })).toBeVisible();
    await expect(canvas.getByRole('group', { name: 'Événements de la journée' })).toBeVisible();
    await expect(canvas.getByText('journée')).toBeInTheDocument();
  },
};

export const EmptyTranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <LabelsProvider locale="fr-FR" labels={{ eventCalendar: FRENCH_CALENDAR }}>
      <EventCalendar {...args} events={[]} locale={undefined} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Aucun événement pour le mois');
  },
};
