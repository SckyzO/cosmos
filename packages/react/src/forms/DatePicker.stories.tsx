import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { fr } from 'react-day-picker/locale';
import { expect, fn, screen, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import {
  bothDirections,
  directionBox,
  expectFocusBorder,
  expectInViewport,
  expectNoHorizontalOverflow,
  expectRefFocuses,
  expectTextContrast,
  inEachTheme,
  mobileLandscapeViewport,
  mobileViewport,
  portalDocsParams,
  startOffset,
  transitionsEnd,
  withCanvasPadding,
} from '../storybook-helpers';
import { monthAnimations, monthSlideNames, tokenMs } from '../storybook-motion';
import { Calendar } from './Calendar';
import { DatePicker, type DateRange, type DateRangePreset } from './DatePicker';

const meta = {
  title: 'Forms/Date Picker',
  component: DatePicker,
  parameters: portalDocsParams(420),
  decorators: [withCanvasPadding],
  tags: ['autodocs'],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: 'Pick a date' } };

export const WithDescription: Story = {
  args: {
    label: 'Departure',
    description: 'You can change this later up to 24 h before the flight.',
  },
};

export const Preselected: Story = {
  args: { label: 'Anniversary', defaultValue: new Date(2026, 4, 7) },
};

export const WithError: Story = {
  args: { label: 'Due date', error: 'Date must be in the future.' },
};

/**
 * The error describes the trigger, which is marked invalid, and an `aria-describedby` of the host's
 * is read after it.
 */
export const ErrorDescribesTheTrigger: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...WithError.args, 'aria-describedby': 'due-hint' },
  render: (args) => (
    <>
      <p id="due-hint">Plans start on a working day.</p>
      <DatePicker {...args} />
    </>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /Due date/ });
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect(trigger).toHaveAccessibleDescription(
      'Date must be in the future. Plans start on a working day.'
    );
  },
};

/** A range's two triggers are both described by the error, and both invalid. */
export const RangeErrorDescribesBothTriggers: Story = {
  tags: ['!dev', '!autodocs'],
  args: { mode: 'range', label: 'Window', error: 'A plan lasts 7 days at most.' },
  play: async ({ canvas }) => {
    const triggers = canvas.getAllByRole('button', { expanded: false });
    await expect(triggers).toHaveLength(2);
    for (const trigger of triggers) {
      await expect(trigger).toHaveAttribute('aria-invalid', 'true');
      await expect(trigger).toHaveAccessibleDescription('A plan lasts 7 days at most.');
    }
  },
};

/** A description describes the trigger too, which is not invalid without an error. */
export const DescriptionDescribesTheTrigger: Story = {
  ...WithDescription,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { expanded: false });
    await expect(trigger).not.toHaveAttribute('aria-invalid');
    await expect(trigger).toHaveAccessibleDescription(args.description!);
  },
};

/** `weekStartsOn={1}`: the calendar starts its weeks on Monday, as `EventCalendar` does. */
export const WeekStartsOnMonday: Story = {
  args: { label: 'Start date', weekStartsOn: 1, defaultValue: new Date(2026, 4, 7) },
};

// The weekdays of the open calendar, in their order. Their row is hidden from assistive technology
// (each day's name says its weekday), so they are read from the markup.
const weekdays = (calendar: HTMLElement) =>
  [...calendar.querySelectorAll('thead th[aria-label]')].map((day) =>
    day.getAttribute('aria-label')
  );

/** Monday first with `weekStartsOn={1}`; `weekStartsOn={0}` wins over a Monday-first locale. */
export const WeekStartsOnChecks: Story = {
  ...WeekStartsOnMonday,
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <DatePicker {...args} />
      <DatePicker label="Sunday first" calendarLocale={fr} weekStartsOn={0} />
    </>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Start date/ }));
    let calendar = await within(document.body).findByRole('dialog');
    await expect(weekdays(calendar)[0]).toBe('Monday');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await userEvent.click(canvas.getByRole('button', { name: /Sunday first/ }));
    calendar = await within(document.body).findByRole('dialog');
    await expect(weekdays(calendar)[0]).toBe('dimanche');
  },
};

export const Disabled: Story = {
  args: { label: 'Locked', disabled: true, defaultValue: new Date() },
};

export const RangeBounded: Story = {
  args: {
    label: 'Booking date',
    description: 'Available within the next 30 days only.',
    fromDate: new Date(),
    toDate: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      return d;
    })(),
  },
};

export const CustomFormat: Story = {
  args: {
    label: 'Release date',
    defaultValue: new Date(),
    format: (d) => d.toISOString().slice(0, 10),
  },
};

export const NarrowYearRange: Story = {
  args: {
    label: 'Birth year',
    description: 'Year dropdown is bounded to 1950–2010.',
    fromYear: 1950,
    toYear: 2010,
    defaultValue: new Date(1990, 5, 15),
  },
};

export const NoTodayButton: Story = {
  args: { label: 'Anniversary', showTodayButton: false },
};

export const ChevronCaption: Story = {
  args: {
    label: 'Old-school caption',
    description: 'Set captionLayout="label" to use chevron-only navigation.',
    captionLayout: 'label',
  },
};

export const Controlled: Story = {
  render: () => {
    const [date, setDate] = useState<Date | undefined>();
    return (
      <div className="space-y-3">
        <DatePicker label="Pick a date" value={date} onChange={setDate} />
        <p className="text-xs text-[var(--color-text-muted)]">
          Selected: <code>{date ? date.toISOString().slice(0, 10) : '(none)'}</code>
        </p>
      </div>
    );
  },
};

// ── Range mode ───────────────────────────────────────────────────────────────
// DatePicker switches to a two-trigger layout when `mode="range"`. The same
// component covers both single-date and date-range cases — one import for
// both flavours.

export const Range: Story = {
  args: { mode: 'range', label: 'Pick a date range' },
};

export const RangePreselected: Story = {
  args: {
    mode: 'range',
    label: 'Maintenance window',
    defaultValue: (() => {
      const from = new Date();
      const to = new Date();
      to.setDate(to.getDate() + 7);
      return { from, to };
    })(),
  },
};

/** `fullWidth` stretches the trigger to the width of its parent. */
export const FullWidth: Story = {
  args: { label: 'Due date', fullWidth: true },
  decorators: [
    (Story) => (
      <div className="w-80 max-w-full">
        <Story />
      </div>
    ),
  ],
};

export const RangeFullWidth: Story = {
  args: {
    mode: 'range',
    label: 'Filter incidents',
    fullWidth: true,
    description: 'Both triggers stretch to share the available width.',
  },
};

export const RangeBoundedTo30Days: Story = {
  args: {
    mode: 'range',
    label: 'Booking dates',
    description: 'Available within the next 30 days only.',
    fromDate: new Date(),
    toDate: (() => {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      return d;
    })(),
  },
};

export const RangeControlled: Story = {
  render: () => {
    const [range, setRange] = useState<DateRange>({ from: undefined, to: undefined });
    const fmt = (d?: Date) => (d ? d.toISOString().slice(0, 10) : '—');
    return (
      <div className="space-y-3">
        <DatePicker mode="range" label="Pick a range" value={range} onChange={setRange} />
        <p className="text-xs text-[var(--color-text-muted)]">
          Selected: <code>{fmt(range.from)}</code>{' '}
          <span aria-hidden className="inline-block rtl:-scale-x-100">
            →
          </span>{' '}
          <code>{fmt(range.to)}</code>
        </p>
      </div>
    );
  },
};

// ── Flowbite-inspired patterns ───────────────────────────────────────────────
// Map to the canonical Flowbite Datepicker variants
// (https://flowbite.com/docs/components/datepicker/) using Cosmos primitives.

export const InlineCalendar: Story = {
  // The popover-less variant: drop the trigger and embed `<Calendar>` directly
  // in the surrounding layout. Useful for filter sidebars and date-driven
  // dashboards where the picker is always visible. Same component, no chrome.
  render: () => {
    const [date, setDate] = useState<Date | undefined>(new Date());
    return (
      <div className="inline-block rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <Calendar mode="single" selected={date} onSelect={setDate} captionLayout="dropdown" />
      </div>
    );
  },
};

export const TodayAndClear: Story = {
  // Mirrors Flowbite's "Datepicker with action buttons" — two actions in the
  // footer instead of just the default "Today" pill, using the public
  // `calendarFooter` slot to compose without forking the component.
  render: () => {
    const [date, setDate] = useState<Date | undefined>();
    return (
      <DatePicker
        label="Maintenance window"
        value={date}
        onChange={setDate}
        calendarFooter={
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDate(undefined)}
              className="inline-flex h-7 items-center rounded-md px-3 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setDate(new Date())}
              className="bg-brand-500 hover:bg-brand-600 inline-flex h-7 items-center rounded-md px-3 text-xs font-medium text-white transition-colors"
            >
              Today
            </button>
          </div>
        }
      />
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

/** A date held by the app and set back to `undefined` empties the field. */
export const ControlledDateClears: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [date, setDate] = useState<Date | undefined>();
    return <DatePicker label="Due" placeholder="No date" value={date} onChange={setDate} />;
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /due/i });
    const pickThe15th = async () => {
      await userEvent.click(trigger);
      const dialog = within(await screen.findByRole('dialog'));
      await userEvent.click(dialog.getByRole('button', { name: /15th/ }));
    };
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await pickThe15th();
      await waitFor(() => expect(trigger).toHaveTextContent('15'));
      // The picked day again: `onChange(undefined)`.
      await pickThe15th();
      await waitFor(() => expect(trigger).toHaveTextContent('No date'));
      await expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  },
};

/** `null` is an empty date the app holds: the field stays empty until the app gives another. */
export const NullIsAnEmptyControlledDate: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Due', placeholder: 'No date', value: null, onChange: fn() },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: /due/i });
    await userEvent.click(trigger);
    const dialog = within(await screen.findByRole('dialog'));
    await userEvent.click(dialog.getByRole('button', { name: /15th/ }));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(trigger).toHaveTextContent('No date');
  },
};

/** An app that ignores the `undefined` of a second click keeps its date. */
export const AnIgnoredClearKeepsTheDate: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Due', value: new Date(2026, 4, 7), onChange: fn() },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: /due/i });
    await userEvent.click(trigger);
    const dialog = within(await screen.findByRole('dialog'));
    await userEvent.click(dialog.getByRole('button', { name: /May 7th/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith(undefined);
    await expect(trigger).toHaveTextContent('May 07, 2026');
  },
};

// The interaction tests below stay off the docs page (`!autodocs`): their play
// functions take focus, which scrolls the docs page down to their iframe.
export const ClickOpensCalendar: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Pick' },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /pick/i });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull());
  },
};

export const EscapeCloses: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Pick' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /pick/i }));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
  },
};

/** Opening from the keyboard moves focus into the calendar; Escape brings it back. */
export const KeyboardFocusManagement: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Pick' },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /pick/i });
    const dialog = () => document.querySelector('[role="dialog"]');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(dialog()).not.toBeNull());
    await waitFor(() => expect(dialog()!.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog()).toBeNull());
    await expect(document.activeElement).toBe(trigger);
  },
};

/** In range mode, focus goes back to the trigger that opened the calendar. */
export const RangeRestoresFocusToOpeningTrigger: Story = {
  tags: ['!dev', '!autodocs'],
  args: { mode: 'range', label: 'Stay' },
  play: async ({ canvas }) => {
    const to = canvas.getByRole('button', { name: /end date/i });
    const dialog = () => document.querySelector('[role="dialog"]');
    to.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(dialog()?.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog()).toBeNull());
    await expect(document.activeElement).toBe(to);
  },
};

// In the dark themes `dark:border-*` used to win over `focus:border-*` (#151).
export const TriggerFocusShowsAccentBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Pick a date' },
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector<HTMLElement>('[aria-haspopup="dialog"]');
    await expectFocusBorder(trigger as HTMLElement);
  },
};

export const TriggerErrorFocusShowsRedBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Pick a date', error: 'Required' },
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector<HTMLElement>('[aria-haspopup="dialog"]');
    await expectFocusBorder(trigger as HTMLElement, { token: '--color-red-500' });
  },
};

// red-500 error text fell under 4.5:1 (#151).
export const ErrorTextContrastInLight: Story = {
  ...WithError,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  play: async ({ canvas }) => {
    expectTextContrast(canvas.getByText('Date must be in the future.'));
  },
};

/** A single date with `fullWidth` fills its parent: the trigger is a button, which does not stretch alone. */
export const FullWidthFillsTheParent: Story = {
  ...FullWidth,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /due date/i });
    const parent = trigger.parentElement!;
    await expect(trigger.getBoundingClientRect().width).toBeCloseTo(
      parent.getBoundingClientRect().width,
      0
    );
  },
};

// The empty trigger's placeholder text sat under 4.5:1 on light and sand (#151).
export const PlaceholderContrastInEveryTheme: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const placeholder = canvas.getByRole('button').querySelector('span')!;
    inEachTheme(() => expectTextContrast(placeholder));
  },
};

const singleRef = createRef<HTMLButtonElement>();
const rangeRef = createRef<HTMLButtonElement>();

/** The ref gets the labelled trigger `<button>`: the only one, or the start date's in `range` mode. */
export const ForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <DatePicker ref={singleRef} label="Departure" />
      <DatePicker ref={rangeRef} mode="range" label="Stay" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expectRefFocuses(singleRef, canvas.getByLabelText('Departure'));
    await expectRefFocuses(rangeRef, canvas.getByLabelText('Stay'));
  },
};

// ── Open state (#151) ────────────────────────────────────────────────────────
// `open` / `defaultOpen` / `onOpenChange`, only `undefined` meaning uncontrolled.
// `defaultOpen` starts it open and it closes on its own; held at a fixed `open`,
// it reports what the user asks for and keeps the state it is given.

const calendarDialog = () => document.querySelector<HTMLElement>('[role="dialog"]');

/** Opened by `defaultOpen`, the calendar anchors under the trigger and closes on its own. */
export const DefaultOpenClosesOnItsOwn: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Due', defaultOpen: true, onOpenChange: fn() },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: /due/i });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(calendarDialog()).not.toBeNull());
    const top = trigger.getBoundingClientRect().bottom + 6;
    await expect(calendarDialog()!.style.top).toBe(`${top}px`);

    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(calendarDialog()).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** Held open, a pick and Escape report a close and the calendar stays. */
export const ControlledOpenOnlyReports: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Due',
    open: true,
    defaultValue: new Date(2026, 4, 7),
    onOpenChange: fn(),
    onChange: fn(),
  },
  play: async ({ args }) => {
    await waitFor(() => expect(calendarDialog()).not.toBeNull());
    await userEvent.click(within(calendarDialog()!).getByRole('button', { name: /May 12/ }));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2);
    await expect(calendarDialog()).not.toBeNull();
  },
};

/**
 * Opened from the end date, the calendar stays under that trigger when its
 * container scrolls: the refresh used to move it under the start date.
 */
export const RangeStaysUnderTheTriggerThatOpenedIt: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="scroller" className="h-64 overflow-y-auto">
      <div className="pt-8 pb-[600px]">
        <DatePicker mode="range" label="Stay" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const to = canvas.getByRole('button', { name: /end date/i });
    await userEvent.click(to);
    await waitFor(() => expect(calendarDialog()).not.toBeNull());
    const scroller = canvas.getByTestId('scroller');
    const before = to.getBoundingClientRect().top;
    scroller.scrollTop = 40;
    await expect(to.getBoundingClientRect().top).toBeCloseTo(before - 40, 0);
    await waitFor(() => {
      const t = to.getBoundingClientRect();
      const panel = calendarDialog()!.getBoundingClientRect();
      // The edges the text starts at: the left ones, the right ones in right to left.
      const edge = getComputedStyle(to).direction === 'rtl' ? 'right' : 'left';
      expect(panel[edge]).toBeCloseTo(t[edge], 0);
      expect(panel.top).toBeCloseTo(t.bottom + 6, 0);
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(calendarDialog()).toBeNull());
  },
};

/** Held closed, a click on the trigger reports an open and nothing opens. */
export const ControlledClosedOnlyReports: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Due', open: false, onOpenChange: fn() },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: /due/i });
    await userEvent.click(trigger);
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(calendarDialog()).toBeNull();
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The calendar opens under the trigger, aligned to the edges the text starts at, in its direction. */
export const OpensUnderTheTriggerInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <DatePicker label="Day" />),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const trigger = within(box).getByRole('button', { name: /Day/ });
      await userEvent.click(trigger);
      await waitFor(() => expect(calendarDialog()).not.toBeNull());
      const dialog = calendarDialog()!;
      await expect(dialog).toHaveAttribute('dir', dir);
      // The calendar is told the direction it sits in (left alone in left to right).
      const calendar = dialog.querySelector('.rdp-root')!;
      if (dir === 'rtl') await expect(calendar).toHaveAttribute('dir', 'rtl');
      else await expect(calendar).not.toHaveAttribute('dir');
      await waitFor(() => {
        const edge = dir === 'rtl' ? 'right' : 'left';
        expect(dialog.getBoundingClientRect()[edge]).toBeCloseTo(
          trigger.getBoundingClientRect()[edge],
          0
        );
      });
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(calendarDialog()).toBeNull());
    }
  },
};

// On a phone the two dates of a range don't fit side by side: the end date goes under the start
// date instead of pushing the page sideways.
export const RangeWrapsInANarrowBox: Story = {
  tags: ['!dev', '!autodocs'],
  args: { mode: 'range', label: 'Stay' },
  render: (args) => (
    <div data-testid="box" style={{ width: 296 }}>
      <DatePicker {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByTestId('box');
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    const [from, to] = canvasElement.querySelectorAll('button[aria-haspopup="dialog"]');
    await expect(to!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      from!.getBoundingClientRect().bottom
    );
  },
};

// ── Range presets ────────────────────────────────────────────────────────────
// The stories hold `today` at a fixed day, a Thursday in mid-January 2026, so each preset makes
// the same days on every run, and format the dates as `YYYY-MM-DD` whatever the locale.

const TODAY = new Date(2026, 0, 15);
const day = (month: number, date: number, year = 2026) => new Date(year, month - 1, date);
const daysBefore = (from: Date, days: number) =>
  new Date(from.getFullYear(), from.getMonth(), from.getDate() - days);
const iso = (date: Date | undefined) =>
  date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    : '';

const PRESETS: DateRangePreset[] = [
  { label: 'Today', range: (today) => ({ from: today, to: today }) },
  { label: 'Last 7 days', range: (today) => ({ from: daysBefore(today, 6), to: today }) },
  { label: 'Last 30 days', range: (today) => ({ from: daysBefore(today, 29), to: today }) },
  {
    label: 'This month',
    range: (today) => ({
      from: new Date(today.getFullYear(), today.getMonth(), 1),
      to: new Date(today.getFullYear(), today.getMonth() + 1, 0),
    }),
  },
  {
    label: 'Last month',
    range: (today) => ({
      from: new Date(today.getFullYear(), today.getMonth() - 1, 1),
      to: new Date(today.getFullYear(), today.getMonth(), 0),
    }),
  },
  // A fixed range is a preset too.
  { label: 'First quarter', range: { from: day(1, 1), to: day(3, 31) } },
];

const presetArgs = {
  mode: 'range',
  label: 'Report period',
  presets: PRESETS,
  today: TODAY,
  format: iso,
} as const;

/** Presets in a column at the end of the calendar. */
export const RangePresets: Story = {
  parameters: portalDocsParams(520),
  globals: { viewport: { value: 'laptop', isRotated: false } },
  args: { ...presetArgs, defaultOpen: true },
};

/** On a phone they sit under the calendar and wrap. */
const rangePresetsOnMobile: Story = {
  parameters: portalDocsParams(760),
  globals: mobileViewport,
  args: { ...presetArgs, defaultOpen: true },
};

const triggers = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll('button[aria-haspopup="dialog"]')].map((trigger) =>
    (trigger.textContent ?? '').trim()
  );

const dialogWithPresets = async () => {
  await waitFor(() => expect(calendarDialog()).not.toBeNull());
  return within(calendarDialog()!);
};

const ControlledPresets = ({ onChange }: { onChange?: (range: DateRange) => void }) => {
  const [range, setRange] = useState<DateRange>({ from: undefined, to: undefined });
  return (
    <DatePicker
      mode="range"
      label="Report period"
      presets={PRESETS}
      today={TODAY}
      format={iso}
      value={range}
      onChange={(next) => {
        setRange(next);
        onChange?.(next);
      }}
    />
  );
};

/** Each preset sets the range from the fixed `today`, closes the calendar and marks itself. */
export const RangePresetsSetTheRange: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...presetArgs, onChange: fn() },
  render: (args) => <ControlledPresets onChange={args.onChange as (range: DateRange) => void} />,
  play: async ({ args, canvas, canvasElement }) => {
    const cases: [string, string, string][] = [
      ['Today', '2026-01-15', '2026-01-15'],
      ['Last 7 days', '2026-01-09', '2026-01-15'],
      ['Last 30 days', '2025-12-17', '2026-01-15'],
      ['This month', '2026-01-01', '2026-01-31'],
      ['Last month', '2025-12-01', '2025-12-31'],
      ['First quarter', '2026-01-01', '2026-03-31'],
    ];
    for (const [name, from, to] of cases) {
      await userEvent.click(canvas.getAllByRole('button', { expanded: false })[0]!);
      const dialog = await dialogWithPresets();
      await userEvent.click(dialog.getByRole('button', { name }));
      await waitFor(() => expect(calendarDialog()).toBeNull());
      await expect(triggers(canvasElement), name).toEqual([from, to]);
    }
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 1), to: day(3, 31) });

    // Reopened, the preset whose days are the range is the current one, and only it.
    await userEvent.click(canvas.getAllByRole('button', { expanded: false })[0]!);
    const dialog = await dialogWithPresets();
    await expect(dialog.getByRole('button', { name: 'First quarter' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    await expect(dialog.getAllByRole('button', { current: true })).toHaveLength(1);
  },
};

/** The calendar opens on the month of `today`, and marks that day. */
export const RangePresetsCalendarFollowsToday: Story = {
  tags: ['!dev', '!autodocs'],
  args: presetArgs,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getAllByRole('button', { expanded: false })[0]!);
    const dialog = await dialogWithPresets();
    await expect(dialog.getByRole('button', { name: /Today.*January 15/ })).toBeVisible();
  },
};

/** A preset that falls outside `fromDate` or `toDate` is disabled, and does nothing. */
export const RangePresetsOutsideTheBoundsAreDisabled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...presetArgs, fromDate: day(1, 10), toDate: day(1, 31), onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getAllByRole('button', { expanded: false })[0]!);
    const dialog = await dialogWithPresets();
    // 9 to 15 January starts a day early; "This month" starts on the 1st; the quarter ends in March.
    for (const name of [
      'Last 7 days',
      'Last 30 days',
      'This month',
      'Last month',
      'First quarter',
    ]) {
      await expect(dialog.getByRole('button', { name }), name).toBeDisabled();
    }
    await expect(dialog.getByRole('button', { name: 'Today' })).toBeEnabled();
    await userEvent.click(dialog.getByRole('button', { name: 'Last 7 days' }));
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.click(dialog.getByRole('button', { name: 'Today' }));
    await expect(args.onChange).toHaveBeenCalledWith({ from: TODAY, to: TODAY });
  },
};

/** The presets are a column at the end of the calendar, after it in the tab order. */
export const RangePresetsBesideTheCalendar: Story = {
  ...RangePresets,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = await dialogWithPresets();
    const calendar = dialog.getByRole('grid');
    const group = dialog.getByRole('group', { name: 'Date range presets' });
    const [grid, column] = [calendar, group].map((el) => el.getBoundingClientRect());
    await expect(startOffset(group, calendarDialog()!)).toBeGreaterThan(
      startOffset(calendar, calendarDialog()!)
    );
    // Side by side: the column starts where the calendar ends, and they overlap vertically.
    await expect(column!.top).toBeLessThan(grid!.bottom);
    await expect(
      calendar.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    const firstPreset = within(group).getByRole('button', { name: 'Today' });
    await expect(firstPreset.getBoundingClientRect().width).toBeCloseTo(
      group.getBoundingClientRect().width - 24 - 1,
      0
    );
  },
};

/** Under the calendar on a phone, wrapped, and inside the screen. */
export const RangePresetsUnderTheCalendarOnMobile: Story = {
  ...rangePresetsOnMobile,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = await dialogWithPresets();
    const grid = dialog.getByRole('grid').getBoundingClientRect();
    const group = dialog.getByRole('group', { name: 'Date range presets' });
    const column = group.getBoundingClientRect();
    await expect(column.top).toBeGreaterThanOrEqual(grid.bottom);
    const panel = calendarDialog()!.getBoundingClientRect();
    await expect(panel.left).toBeGreaterThanOrEqual(0);
    await expect(panel.right).toBeLessThanOrEqual(window.innerWidth);
    // The panel fits the calendar: as much room on both sides of the days.
    await expect(Math.abs(grid.left - panel.left - (panel.right - grid.right))).toBeLessThanOrEqual(
      1
    );
    // They wrap in rows of two or more instead of one tall column.
    const tops = new Set(
      within(group)
        .getAllByRole('button')
        .map((button) => Math.round(button.getBoundingClientRect().top))
    );
    await expect(tops.size).toBeLessThan(6);
    expectNoHorizontalOverflow();
  },
};

/** On a phone a preset longer than the calendar is wide, one word or many, takes two lines. */
export const RangePresetsWrapALongLabelOnMobile: Story = {
  ...rangePresetsOnMobile,
  tags: ['!dev', '!autodocs'],
  args: {
    ...presetArgs,
    presets: [
      ...PRESETS,
      { label: 'Since the last maintenance window of the cluster', range: PRESETS[0]!.range },
      { label: 'Geschwindigkeitsbegrenzungsüberschreitung', range: PRESETS[0]!.range },
    ],
    defaultOpen: true,
  },
  play: async () => {
    const dialog = await dialogWithPresets();
    const panel = calendarDialog()!.getBoundingClientRect();
    const grid = dialog.getByRole('grid').getBoundingClientRect();
    await expect(Math.abs(grid.left - panel.left - (panel.right - grid.right))).toBeLessThanOrEqual(
      1
    );
    // The panel clips what runs out of it.
    for (const button of dialog.getAllByRole('button')) {
      const box = button.getBoundingClientRect();
      await expect(box.left, button.textContent!).toBeGreaterThanOrEqual(panel.left);
      await expect(box.right, button.textContent!).toBeLessThanOrEqual(panel.right);
      await expect(button.scrollHeight).toBeLessThanOrEqual(button.clientHeight);
    }
  },
};

/** A range picker with no presets keeps the calendar alone. */
export const RangeWithoutPresetsHasNoPresetColumn: Story = {
  tags: ['!dev', '!autodocs'],
  args: { mode: 'range', label: 'Plain', defaultOpen: true },
  play: async () => {
    const dialog = await dialogWithPresets();
    await expect(dialog.queryByRole('group', { name: 'Date range presets' })).toBeNull();
    await expect(dialog.getByRole('button', { name: 'Done' })).toBeVisible();
  },
};

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

/**
 * With no `today`, a preset counts from the start of the day: a range that ended at the minute
 * the page was drawn would leave out the rest of the day to a host that filters on `<= to`.
 */
export const RangePresetsCountFromTheStartOfTheDay: Story = {
  tags: ['!dev', '!autodocs'],
  args: { mode: 'range', label: 'Report period', presets: PRESETS, onChange: fn() },
  play: async ({ args, canvas }) => {
    const today = startOfToday();
    for (const [name, from] of [
      ['Today', today],
      ['Last 7 days', daysBefore(today, 6)],
    ] as const) {
      await userEvent.click(canvas.getAllByRole('button', { expanded: false })[0]!);
      const dialog = await dialogWithPresets();
      await userEvent.click(dialog.getByRole('button', { name }));
      await waitFor(() => expect(calendarDialog()).toBeNull());
      await expect(args.onChange, name).toHaveBeenLastCalledWith({ from, to: today });
    }
  },
};

/** A `today` that carries a time is read as its day: the presets get the start of it. */
export const RangePresetsDropTheTimeOfToday: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...presetArgs, today: new Date(2026, 0, 15, 14, 30), onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getAllByRole('button', { expanded: false })[0]!);
    const dialog = await dialogWithPresets();
    await userEvent.click(dialog.getByRole('button', { name: 'Last 7 days' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 9), to: day(1, 15) });
  },
};

/** `labels.presets` names the group of presets, for a page in another language. */
export const RangePresetsGroupTakesItsLabel: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...presetArgs, labels: { presets: 'Périodes' }, defaultOpen: true },
  play: async () => {
    const dialog = await dialogWithPresets();
    await expect(dialog.getByRole('group', { name: 'Périodes' })).toBeVisible();
    await expect(dialog.queryByRole('group', { name: 'Date range presets' })).toBeNull();
  },
};

// ── Picking a range in the calendar ──────────────────────────────────────────
// The first day starts the range and leaves the calendar open, the second ends it and closes it.

const pickArgs = {
  mode: 'range',
  label: 'Stay',
  today: TODAY,
  format: iso,
  onChange: fn(),
} as const;

const openRangeCalendar = async (canvas: ReturnType<typeof within>) => {
  await userEvent.click(canvas.getAllByRole('button', { expanded: false })[0]!);
  return dialogWithPresets();
};

/** One click starts the range and the calendar stays open; the second click finishes it and closes. */
export const RangeNeedsTwoClicks: Story = {
  tags: ['!dev', '!autodocs'],
  args: pickArgs,
  play: async ({ args, canvas, canvasElement }) => {
    const dialog = await openRangeCalendar(canvas);
    await userEvent.click(dialog.getByRole('button', { name: /January 8/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 8), to: undefined });
    await expect(calendarDialog()).not.toBeNull();
    await expect(triggers(canvasElement)).toEqual(['2026-01-08', 'End date']);

    await userEvent.click(dialog.getByRole('button', { name: /January 14/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 8), to: day(1, 14) });
    await waitFor(() => expect(calendarDialog()).toBeNull());
    await expect(triggers(canvasElement)).toEqual(['2026-01-08', '2026-01-14']);
  },
};

/** The same day twice is a range of one day. */
export const RangeSameDayTwiceIsOneDay: Story = {
  tags: ['!dev', '!autodocs'],
  args: pickArgs,
  play: async ({ args, canvas }) => {
    const dialog = await openRangeCalendar(canvas);
    await userEvent.click(dialog.getByRole('button', { name: /January 8/ }));
    await expect(calendarDialog()).not.toBeNull();
    await userEvent.click(dialog.getByRole('button', { name: /January 8/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 8), to: day(1, 8) });
    await waitFor(() => expect(calendarDialog()).toBeNull());
  },
};

/** A second click before the first gives the range in order. */
export const RangeSecondClickBeforeTheFirstKeepsTheOrder: Story = {
  tags: ['!dev', '!autodocs'],
  args: pickArgs,
  play: async ({ args, canvas }) => {
    const dialog = await openRangeCalendar(canvas);
    await userEvent.click(dialog.getByRole('button', { name: /January 14/ }));
    await expect(calendarDialog()).not.toBeNull();
    await userEvent.click(dialog.getByRole('button', { name: /January 8/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 8), to: day(1, 14) });
    await waitFor(() => expect(calendarDialog()).toBeNull());
  },
};

/** Opened on a finished range, the next click starts a new one instead of stretching the old. */
export const RangeClickOnAFinishedRangeStartsANewOne: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...pickArgs, defaultValue: { from: day(1, 8), to: day(1, 14) } },
  play: async ({ args, canvas }) => {
    const dialog = await openRangeCalendar(canvas);
    await userEvent.click(dialog.getByRole('button', { name: /January 20/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 20), to: undefined });
    await expect(calendarDialog()).not.toBeNull();
    await userEvent.click(dialog.getByRole('button', { name: /January 22/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ from: day(1, 20), to: day(1, 22) });
    await waitFor(() => expect(calendarDialog()).toBeNull());
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

/**
 * The month slides in the picker's calendar, over the theme's base duration. The panel fades in
 * first: the slide is checked once that fade is over, since a loaded run that has not drawn a frame
 * since the panel opened reads it at opacity 0, and the new month as not visible.
 */
export const MonthSlidesInThePicker: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  args: { label: 'Pick', defaultValue: new Date(2026, 4, 7) },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /pick/i }));
    const calendar = await within(document.body).findByRole('dialog');
    const root = calendar.querySelector<HTMLElement>('.rdp-root')!;
    await within(calendar).findByRole('grid', { name: 'May 2026' });
    await transitionsEnd(calendar);
    await userEvent.click(within(calendar).getByRole('button', { name: 'Go to the Next Month' }));
    await expect(within(calendar).getByRole('grid', { name: 'June 2026' })).toBeVisible();
    const running = monthAnimations(root);
    await expect(running.map(({ name }) => name)).toEqual(
      expect.arrayContaining(monthSlideNames(root, 'next'))
    );
    for (const { duration } of running)
      await expect(duration).toBe(tokenMs('--cosmos-motion-base'));
    await waitFor(() => expect(root.querySelectorAll('[data-animated-month]')).toHaveLength(1));
  },
};

/** With the reduced setting the picker's month changes with a slide of no length. */
export const MonthChangesAtOnceInThePickerWhenReduced: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  args: { label: 'Pick', defaultValue: new Date(2026, 4, 7) },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /pick/i }));
    const calendar = await within(document.body).findByRole('dialog');
    const root = calendar.querySelector<HTMLElement>('.rdp-root')!;
    await within(calendar).findByRole('grid', { name: 'May 2026' });
    await userEvent.click(within(calendar).getByRole('button', { name: 'Go to the Next Month' }));
    await expect(within(calendar).getByRole('grid', { name: 'June 2026' })).toBeVisible();
    for (const { duration } of monthAnimations(root)) await expect(duration).toBe(0);
    await waitFor(() => expect(root.querySelectorAll('[data-animated-month]')).toHaveLength(1));
  },
};

/** The provider's French reaches the triggers, the footers and the panel's names; `labels` wins. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        datePicker: {
          placeholder: 'Choisir une date',
          fromPlaceholder: 'Début',
          toPlaceholder: 'Fin',
          to: 'à',
          today: "Aujourd'hui",
          clear: 'Effacer',
          done: 'Terminé',
          presets: 'Périodes prédéfinies',
          calendar: 'Calendrier',
          calendarOf: (label) => `Calendrier : ${label}`,
          required: '(obligatoire)',
        },
        calendar: { previousMonth: 'Mois précédent' },
      }}
    >
      <div className="space-y-6">
        <DatePicker label="Échéance" required />
        <DatePicker
          mode="range"
          labels={{ done: 'OK' }}
          presets={[
            { label: '7 jours', range: { from: new Date(2026, 4, 1), to: new Date(2026, 4, 7) } },
          ]}
        />
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const single = canvas.getByRole('button', { name: 'Échéance (obligatoire)' });
    await expect(single).toHaveTextContent('Choisir une date');
    await userEvent.click(single);
    const dialog = await screen.findByRole('dialog', { name: 'Calendrier : Échéance' });
    await expect(within(dialog).getByRole('button', { name: "Aujourd'hui" })).toBeVisible();
    // The calendar inside reads the provider's `calendar` too.
    await expect(within(dialog).getByRole('button', { name: 'Mois précédent' })).toBeVisible();
    await userEvent.keyboard('{Escape}');

    await expect(canvas.getByText('à')).toBeVisible();
    const from = canvas.getByRole('button', { name: 'Début' });
    await expect(canvas.getByRole('button', { name: 'Fin' })).toBeVisible();
    await userEvent.click(from);
    const range = await screen.findByRole('dialog', { name: 'Calendrier' });
    await expect(within(range).getByRole('button', { name: 'Effacer' })).toBeVisible();
    // Its own label wins over the provider's `done`.
    await expect(within(range).getByRole('button', { name: 'OK' })).toBeVisible();
    await expect(within(range).queryByRole('button', { name: 'Terminé' })).toBeNull();
    await expect(within(range).getByRole('group', { name: 'Périodes prédéfinies' })).toBeVisible();
  },
};

/**
 * The field writes the date in the provider's `locale`, and `calendarLocale` names the months and
 * weekdays of its calendar.
 */
export const LocaleWritesTheDateAndNamesTheMonths: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider locale="fr-FR">
      <DatePicker label="Échéance" defaultValue={new Date(2026, 4, 7)} calendarLocale={fr} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Échéance' });
    await expect(trigger).toHaveTextContent('07 mai 2026');
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog');
    await expect(within(dialog).getByRole('combobox', { name: /mois/i })).toHaveDisplayValue(/mai/);
    await expect(within(dialog).getByText('lu')).toBeVisible();
    await userEvent.keyboard('{Escape}');
  },
};

/**
 * On a phone held sideways the calendar fits neither above nor below a field in the middle of the
 * screen: it moves over the field, all in view, and its next month button can be reached.
 */
export const CalendarStaysOnALowScreen: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileLandscapeViewport,
  render: () => (
    <div className="fixed inset-x-0 top-1/2 mx-auto w-64 -translate-y-1/2">
      <DatePicker label="End date" defaultValue={new Date(2026, 4, 7)} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'End date' }));
    const dialog = await screen.findByRole('dialog');
    const next = within(dialog).getByRole('button', { name: 'Go to the Next Month' });
    await waitFor(() => expectInViewport(dialog));
    await expectInViewport(next);
    await userEvent.click(next);
    await expect(within(dialog).getByRole('grid', { name: 'June 2026' })).toBeVisible();
  },
};
