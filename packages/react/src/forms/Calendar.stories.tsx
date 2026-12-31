import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { DateRange, Matcher } from 'react-day-picker';
import { fr, ja } from 'react-day-picker/locale';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import {
  bothDirections,
  directionBox,
  expectFocusRing,
  expectMirrored,
  keyToEnd,
} from '../storybook-helpers';
import { monthAnimations, monthSlideNames, tokenMs } from '../storybook-motion';
import { Calendar } from './Calendar';

const meta = {
  title: 'Forms/Calendar',
  component: Calendar,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleSelect: Story = {
  render: () => {
    const [date, setDate] = useState<Date | undefined>(new Date());
    return (
      <div className="inline-block rounded-xl border border-gray-200 dark:border-gray-700">
        <Calendar mode="single" selected={date} onSelect={setDate} />
      </div>
    );
  },
};

export const WithFooter: Story = {
  render: () => {
    const [date, setDate] = useState<Date | undefined>();
    return (
      <div className="inline-block rounded-xl border border-gray-200 dark:border-gray-700">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          footer={date ? `Selected: ${date.toLocaleDateString()}` : 'Pick a day.'}
        />
      </div>
    );
  },
};

export const Range: Story = {
  render: () => {
    const [range, setRange] = useState<DateRange | undefined>();
    return (
      <div className="inline-block rounded-xl border border-gray-200 dark:border-gray-700">
        <Calendar
          mode="range"
          selected={range}
          onSelect={setRange}
          footer={
            range?.from && range?.to ? (
              <>
                {range.from.toLocaleDateString()}{' '}
                <span aria-hidden className="inline-block rtl:-scale-x-100">
                  →
                </span>{' '}
                {range.to.toLocaleDateString()}
              </>
            ) : (
              'Pick a start date, then an end date.'
            )
          }
        />
      </div>
    );
  },
};

export const DisabledWeekends: Story = {
  render: () => {
    const [date, setDate] = useState<Date | undefined>();
    return (
      <div className="inline-block rounded-xl border border-gray-200 dark:border-gray-700">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          disabled={{ dayOfWeek: [0, 6] }}
          footer="Weekends are disabled."
        />
      </div>
    );
  },
};

export const DisabledPastDates: Story = {
  render: () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [date, setDate] = useState<Date | undefined>();
    return (
      <div className="inline-block rounded-xl border border-gray-200 dark:border-gray-700">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          disabled={{ before: today }}
          footer="Past dates are disabled."
        />
      </div>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

// A fixed month and "today", so the tests don't depend on the date they run.
const MAY = new Date(2026, 4);
const TODAY = new Date(2026, 4, 7);

// Local-time `YYYY-MM-DD`, to show the picked day as plain text.
const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const PickADay = ({
  disabled,
  startMonth,
  endMonth,
  captionLayout,
}: {
  disabled?: Matcher | Matcher[];
  startMonth?: Date;
  endMonth?: Date;
  captionLayout?: 'label' | 'dropdown';
}) => {
  const [date, setDate] = useState<Date | undefined>();
  return (
    <Calendar
      mode="single"
      defaultMonth={MAY}
      today={TODAY}
      selected={date}
      onSelect={setDate}
      disabled={disabled}
      startMonth={startMonth}
      endMonth={endMonth}
      captionLayout={captionLayout}
      footer={date ? `Selected: ${ymd(date)}` : 'Pick a day.'}
    />
  );
};

// The words of a name, as a screen reader or a voice command would take them.
const wordsOf = (name: string) => name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/**
 * Every day button holds the number it shows as a word of its name (WCAG 2.5.3), with the full
 * date of the calendar's locale after it: "click 15" works, and a screen reader still reads the
 * weekday, the month and the year.
 */
export const DayNamesHoldTheVisibleNumber: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay />,
  play: async ({ canvas }) => {
    const days = canvas.getAllByRole('button').filter((b) => /^\d+$/.test(b.textContent ?? ''));
    await expect(days.length).toBeGreaterThanOrEqual(31);
    for (const day of days) {
      await expect(wordsOf(day.getAttribute('aria-label') ?? '')).toContain(day.textContent);
    }
    await expect(canvas.getByRole('button', { name: '15, Friday, May 15th, 2026' })).toBeVisible();
    // Today keeps its own part of the name.
    await expect(
      canvas.getByRole('button', { name: '7, Today, Thursday, May 7th, 2026' })
    ).toBeVisible();
  },
};

/** With no `mode` the calendar only displays: its cells hold the number and are named the same way. */
export const ReadOnlyDayNamesHoldTheVisibleNumber: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Calendar defaultMonth={MAY} today={TODAY} />,
  play: async ({ canvas }) => {
    const cells = canvas.getAllByRole('gridcell').filter((c) => /^\d+$/.test(c.textContent ?? ''));
    await expect(cells).toHaveLength(31);
    for (const cell of cells) {
      await expect(wordsOf(cell.getAttribute('aria-label') ?? '')).toContain(cell.textContent);
    }
    await expect(
      canvas.getByRole('gridcell', { name: '15, Friday, May 15th, 2026' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('gridcell', { name: '7, Today, Thursday, May 7th, 2026' })
    ).toBeVisible();
  },
};

/**
 * The names follow the locale. A date that writes the number as a word of its own is left alone
 * (French); one that glues it to other characters, as Japanese does, gets the number in front.
 */
export const DayNamesFollowTheLocale: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <div role="group" aria-label="Français">
        <Calendar mode="single" locale={fr} defaultMonth={MAY} today={TODAY} />
      </div>
      <div role="group" aria-label="日本語">
        <Calendar mode="single" locale={ja} defaultMonth={MAY} today={TODAY} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const french = within(canvas.getByRole('group', { name: 'Français' }));
    await expect(french.getByRole('button', { name: 'vendredi 8 mai 2026' })).toBeVisible();
    await expect(
      french.getByRole('button', { name: "Aujourd'hui, jeudi 7 mai 2026" })
    ).toBeVisible();

    const japanese = within(canvas.getByRole('group', { name: '日本語' }));
    await expect(japanese.getByRole('button', { name: '8, 2026年5月8日金曜日' })).toBeVisible();
  },
};

/** A click on a day selects it, marks its cell and replaces the previous pick. */
export const ClickSelectsADay: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'May 2026' })).toBeVisible();
    await expect(canvas.queryByRole('gridcell', { selected: true })).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: /May 15th, 2026/ }));
    await expect(canvas.getByText('Selected: 2026-05-15')).toBeVisible();
    await expect(canvas.getByRole('gridcell', { selected: true })).toHaveTextContent('15');

    await userEvent.click(canvas.getByRole('button', { name: /May 20th, 2026/ }));
    await expect(canvas.getByText('Selected: 2026-05-20')).toBeVisible();
    await expect(canvas.getAllByRole('gridcell', { selected: true })).toHaveLength(1);
  },
};

/** The arrows, PageDown and Enter reach and pick a day without the pointer. */
export const KeyboardPicksADay: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay />,
  play: async ({ canvas }) => {
    // The grid is one tab stop, on today; the arrow keys move by day and by week.
    canvas.getByRole('button', { name: 'Go to the Next Month' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: /May 7th, 2026/ })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('button', { name: /May 8th, 2026/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: /May 15th, 2026/ })).toHaveFocus();
    // PageDown goes to the same day of the next month.
    await userEvent.keyboard('{PageDown}');
    await expect(canvas.getByRole('grid', { name: 'June 2026' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: /June 15th, 2026/ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Selected: 2026-06-15')).toBeVisible();
  },
};

/** The chevrons step through the months; `startMonth` and `endMonth` stop them. */
export const MonthNavigation: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay startMonth={new Date(2026, 3)} endMonth={new Date(2026, 5)} />,
  play: async ({ canvas }) => {
    const previous = canvas.getByRole('button', { name: 'Go to the Previous Month' });
    const next = canvas.getByRole('button', { name: 'Go to the Next Month' });
    await userEvent.click(next);
    await expect(canvas.getByRole('grid', { name: 'June 2026' })).toBeVisible();
    // At its limit a chevron is `aria-disabled` and does nothing.
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(next);
    await expect(canvas.getByRole('grid', { name: 'June 2026' })).toBeVisible();
    await userEvent.click(previous);
    await userEvent.click(previous);
    await expect(canvas.getByRole('grid', { name: 'April 2026' })).toBeVisible();
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(previous);
    await expect(canvas.getByRole('grid', { name: 'April 2026' })).toBeVisible();
  },
};

/** At its limit a chevron is `aria-disabled`, not `disabled`: the dimming has to follow it. */
export const LimitChevronIsDimmed: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay startMonth={new Date(2026, 3)} endMonth={MAY} />,
  play: async ({ canvas }) => {
    const previous = () => canvas.getByRole('button', { name: 'Go to the Previous Month' });
    const next = () => canvas.getByRole('button', { name: 'Go to the Next Month' });
    const opacity = (el: HTMLElement) => getComputedStyle(el).opacity;

    // May is the last month: Next is at its limit and dimmed, Previous is not.
    await expect(next()).toHaveAttribute('aria-disabled', 'true');
    await waitFor(() => expect(opacity(next())).toBe('0.3'));
    await expect(opacity(previous())).toBe('1');

    // April is the first: the dimming moves to Previous.
    await userEvent.click(previous());
    await expect(canvas.getByRole('grid', { name: 'April 2026' })).toBeVisible();
    await waitFor(() => expect(opacity(previous())).toBe('0.3'));
    await expect(opacity(next())).toBe('1');
  },
};

/** `captionLayout="dropdown"` replaces the label with month and year selects. */
export const CaptionDropdownsJumpToAMonth: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <PickADay
      captionLayout="dropdown"
      startMonth={new Date(2024, 0)}
      endMonth={new Date(2028, 11)}
    />
  ),
  play: async ({ canvas }) => {
    const [month, year] = canvas.getAllByRole('combobox');
    await expect(month).toHaveDisplayValue('May');
    await expect(year).toHaveDisplayValue('2026');
    await userEvent.selectOptions(month, 'September');
    await expect(canvas.getByRole('grid', { name: 'September 2026' })).toBeVisible();
    await userEvent.selectOptions(year, '2027');
    await expect(canvas.getByRole('grid', { name: 'September 2027' })).toBeVisible();
  },
};

// The month caption of a calendar, as drawn: the element holding the month's name.
const captionLabel = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>('[aria-live]')].find((el) =>
    /\d{4}/.test(el.textContent ?? '')
  )!;

/** A bare calendar names its month and year between the chevrons. */
export const BareCalendarShowsItsMonth: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay />,
  play: async ({ canvasElement }) => {
    const label = captionLabel(canvasElement);
    await expect(label).toHaveTextContent('May 2026');
    await expect(label).toBeVisible();
    // Not the 1px clip of `sr-only`.
    await expect(label.getBoundingClientRect().width).toBeGreaterThan(40);
  },
};

/** With month and year selects, the label stays for screen readers only: the selects show it. */
export const DropdownCaptionKeepsTheLabelHidden: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <PickADay
      captionLayout="dropdown"
      startMonth={new Date(2024, 0)}
      endMonth={new Date(2028, 11)}
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(captionLabel(canvasElement).getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};

/** The month and year selects draw a chevron at their end, on the left in right to left. */
export const CaptionDropdownsShowAChevron: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    // The two calendars are both on the page: each navigation landmark needs a name of its own.
    let count = 0;
    return bothDirections(() => {
      const nav = `Navigation ${++count}`;
      return (
        <Calendar
          captionLayout="dropdown"
          defaultMonth={new Date(2026, 4)}
          startMonth={new Date(2024, 0)}
          endMonth={new Date(2028, 11)}
          labels={{ labelNav: () => nav }}
        />
      );
    });
  },
  play: async ({ canvasElement }) => {
    for (const [dir, position] of [
      ['ltr', 'calc(100% - 6px) 50%'],
      ['rtl', '6px 50%'],
    ] as const) {
      const selects = within(directionBox(canvasElement, dir)).getAllByRole('combobox');
      await expect(selects).toHaveLength(2);
      for (const select of selects) {
        const { backgroundImage, backgroundPosition, backgroundRepeat } = getComputedStyle(select);
        await expect(backgroundImage).toMatch(/^url\("data:image\/svg\+xml/);
        await expect(backgroundPosition).toBe(position);
        await expect(backgroundRepeat).toBe('no-repeat');
        // An SVG the browser cannot read is a background image too, and draws nothing.
        const image = new Image();
        image.src = backgroundImage.slice('url("'.length, -'")'.length);
        await image.decode();
        await expect(image.naturalWidth).toBe(12);
      }
    }
  },
};

/** The caption with its two lists is wider than the days, which sit in the middle under it. */
export const DaysSitInTheMiddleUnderTheDropdowns: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    // The two calendars are both on the page: each navigation landmark needs a name of its own.
    let count = 0;
    return bothDirections(() => {
      const nav = `Navigation ${++count}`;
      return (
        <Calendar
          captionLayout="dropdown"
          className="w-fit"
          defaultMonth={new Date(2026, 4)}
          startMonth={new Date(2024, 0)}
          endMonth={new Date(2028, 11)}
          labels={{ labelNav: () => nav }}
        />
      );
    });
  },
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const days = within(directionBox(canvasElement, dir)).getByRole('grid');
      const grid = days.getBoundingClientRect();
      const month = days.parentElement!.getBoundingClientRect();
      const left = grid.left - month.left;
      const right = month.right - grid.right;
      // Without room on the sides, two equal margins would prove nothing.
      await expect(left).toBeGreaterThan(5);
      await expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
    }
  },
};

/** A disabled day is not clickable and is never picked. */
export const DisabledDaysCannotBePicked: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay disabled={{ dayOfWeek: [0, 6] }} />,
  play: async ({ canvas }) => {
    const saturday = canvas.getByRole('button', { name: /May 9th, 2026/ });
    await expect(saturday).toBeDisabled();
    await userEvent.click(saturday);
    await expect(canvas.getByText('Pick a day.')).toBeVisible();

    const friday = canvas.getByRole('button', { name: /May 8th, 2026/ });
    await expect(friday).toBeEnabled();
    await userEvent.click(friday);
    await expect(canvas.getByText('Selected: 2026-05-08')).toBeVisible();
  },
};

/** In range mode, a first click starts the range and a second one ends it. */
export const RangeFillsTheDaysBetween: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [range, setRange] = useState<DateRange | undefined>();
    return (
      <Calendar
        mode="range"
        defaultMonth={MAY}
        today={TODAY}
        selected={range}
        onSelect={setRange}
        footer={
          range?.from && range?.to
            ? `Range: ${ymd(range.from)} to ${ymd(range.to)}`
            : 'Pick a start date, then an end date.'
        }
      />
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /May 11th, 2026/ }));
    await expect(canvas.getByRole('gridcell', { selected: true })).toHaveTextContent('11');
    await userEvent.click(canvas.getByRole('button', { name: /May 14th, 2026/ }));
    await expect(canvas.getByText('Range: 2026-05-11 to 2026-05-14')).toBeVisible();
    // 11, 12, 13 and 14 are all marked.
    await expect(canvas.getAllByRole('gridcell', { selected: true })).toHaveLength(4);
  },
};

/** The ring sits inside the day: white on the accent fill of an end, the accent on the tint between. */
export const FocusRingReadsOnThePickedDays: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Calendar
      mode="range"
      defaultMonth={MAY}
      today={TODAY}
      selected={{ from: new Date(2026, 4, 11), to: new Date(2026, 4, 14) }}
    />
  ),
  play: async ({ canvas }) => {
    // Tab first, so the keyboard is the last input and :focus-visible matches.
    await userEvent.tab();
    for (const [name, token] of [
      [/May 11th, 2026/, '--color-white'],
      [/May 12th, 2026/, '--color-brand-500'],
      [/May 20th, 2026/, '--color-brand-500'],
    ] as const) {
      const day = canvas.getByRole('button', { name });
      day.focus();
      await expectFocusRing(day, { token, inset: true });
    }
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The previous month is at the start with a chevron that points to it (right in right to left),
 * the week starts at the start edge, and the arrow keys move along the line.
 */
export const NavigationFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    // The two calendars are both on the page: each navigation landmark needs a name of its own.
    let count = 0;
    return bothDirections(() => {
      const nav = `Navigation ${++count}`;
      return (
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 4)}
          today={new Date(2026, 4, 7)}
          labels={{ labelNav: () => nav }}
        />
      );
    });
  },
  play: async ({ canvasElement }) => {
    const previous = (box: HTMLElement) =>
      within(box).getByRole('button', { name: 'Go to the Previous Month' });
    expectMirrored(canvasElement, previous);
    expectMirrored(canvasElement, (box) => box.querySelector('th'));
    expectMirrored(canvasElement, (box) => within(box).getByRole('button', { name: /May 1st/ }));
    for (const [dir, scale] of [
      ['ltr', 'none'],
      ['rtl', '-1 1'],
    ] as const) {
      const box = directionBox(canvasElement, dir);
      // The icon is the left chevron, turned around in right to left so it points at the start.
      await expect(previous(box).querySelector('svg')).toHaveClass('lucide-chevron-left');
      await expect(getComputedStyle(previous(box).querySelector('svg')!).scale).toBe(scale);
      await expect(box.querySelector('[data-day]')!.closest('[dir]')).toHaveAttribute('dir', dir);
      await userEvent.tab();
      const today = within(box).getByRole('button', { name: /May 7th, 2026/ });
      today.focus();
      await userEvent.keyboard(`{${keyToEnd(box)}}`);
      await expect(within(box).getByRole('button', { name: /May 8th, 2026/ })).toHaveFocus();
    }
  },
};

/** The first day of a range rounds on its start side, the last on its end side. */
export const RangeEndsRoundOnTheirLogicalSides: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    let count = 0;
    return bothDirections(() => {
      const nav = `Navigation ${++count}`;
      return (
        <Calendar
          mode="range"
          defaultMonth={new Date(2026, 4)}
          selected={{ from: new Date(2026, 4, 12), to: new Date(2026, 4, 14) }}
          labels={{ labelNav: () => nav }}
        />
      );
    });
  },
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const button = (day: string) =>
        box.querySelector<HTMLElement>(`[data-day="2026-05-${day}"] button`)!;
      const radius = (day: string, corner: 'StartStart' | 'StartEnd') =>
        getComputedStyle(button(day)).getPropertyValue(
          corner === 'StartStart' ? 'border-start-start-radius' : 'border-start-end-radius'
        );
      await expect(radius('12', 'StartEnd'), `${dir}: first day, end side`).toBe('0px');
      await expect(radius('12', 'StartStart')).not.toBe('0px');
      await expect(radius('14', 'StartStart'), `${dir}: last day, start side`).toBe('0px');
      await expect(radius('14', 'StartEnd')).not.toBe('0px');
    }
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

// The element holding a calendar: where react-day-picker plays the month change.
const rootOf = (box: Element) => box.querySelector<HTMLElement>('.rdp-root')!;
// The sliding copy of the month that is leaving, while it slides.
const leavingMonth = (root: Element) =>
  root.querySelector<HTMLElement>('[data-animated-month][aria-hidden="true"]');

/**
 * The month slides when it changes, over 200 ms easing in and out: the next one comes in from the
 * end of the line, the previous one from the start. The reduced setting stops it.
 */
export const MonthSlides: Story = {
  tags: ['!autodocs'],
  parameters: { settleMotion: false },
  render: () => <PickADay />,
};

/**
 * The month change plays react-day-picker's own animation on the theme's tokens: the length is the
 * base duration, the easing the in-out one, and the month that leaves is a copy nobody can reach.
 */
export const MonthSlideRunsOnTheTokens: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <PickADay />,
  play: async ({ canvas, canvasElement }) => {
    const root = rootOf(canvasElement);
    await expect(monthAnimations(root)).toEqual([]);
    await expect(root.querySelectorAll('[data-animated-month]')).toHaveLength(1);

    await userEvent.click(canvas.getByRole('button', { name: 'Go to the Next Month' }));
    await expect(canvas.getByRole('grid', { name: 'June 2026' })).toBeVisible();
    const running = monthAnimations(root);
    await expect(running.map(({ name }) => name)).toEqual(
      expect.arrayContaining(monthSlideNames(root, 'next'))
    );
    for (const { duration, easing } of running) {
      await expect(duration).toBe(tokenMs('--cosmos-motion-base'));
      await expect(easing).toBe('cubic-bezier(0.4, 0, 0.2, 1)');
    }
    // The month that leaves is a copy kept until the slide is over: hidden, and out of reach.
    const leaving = leavingMonth(root)!;
    await expect(leaving).toHaveAttribute('inert');

    await waitFor(() => expect(leavingMonth(root)).toBeNull(), { timeout: 2000 });
    await expect(root.querySelectorAll('[data-animated-month]')).toHaveLength(1);
    await expect(monthAnimations(root)).toEqual([]);

    // And back: the previous month comes in from the start.
    await userEvent.click(canvas.getByRole('button', { name: 'Go to the Previous Month' }));
    await expect(monthAnimations(root).map(({ name }) => name)).toEqual(
      expect.arrayContaining(monthSlideNames(root, 'previous'))
    );
    await waitFor(() => expect(leavingMonth(root)).toBeNull(), { timeout: 2000 });
  },
};

/** The month enters from the end of the line: from the right in left to right, from the left in right to left. */
export const MonthSlideFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => {
    let count = 0;
    return bothDirections(() => {
      const nav = `Navigation ${++count}`;
      return (
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 4)}
          today={new Date(2026, 4, 7)}
          labels={{ labelNav: () => nav }}
        />
      );
    });
  },
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const root = rootOf(box);
      await userEvent.click(within(box).getByRole('button', { name: 'Go to the Next Month' }));
      const names = monthAnimations(root).map(({ name }) => name);
      await expect(names, dir).toContain(
        dir === 'ltr' ? 'rdp-slide_in_right' : 'rdp-slide_in_left'
      );
      await expect(names, dir).toContain(
        dir === 'ltr' ? 'rdp-slide_out_left' : 'rdp-slide_out_right'
      );
      await waitFor(() => expect(leavingMonth(root)).toBeNull(), { timeout: 2000 });
    }
  },
};

/**
 * With dropdowns in the caption, the month that leaves keeps its dropdowns out of sight: two sets of
 * selects on top of each other would show for the length of the slide. A label caption crosses over.
 */
export const LeavingDropdownsAreHidden: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => (
    <PickADay
      captionLayout="dropdown"
      startMonth={new Date(2024, 0)}
      endMonth={new Date(2028, 11)}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = rootOf(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Go to the Next Month' }));
    const leaving = leavingMonth(root)!;
    const caption = leaving.querySelector<HTMLElement>('[data-animated-caption]')!;
    await expect(getComputedStyle(caption).visibility).toBe('hidden');
    // The new month's caption is the only one showing, with its two selects.
    const visible = [...root.querySelectorAll('select')].filter(
      (select) => getComputedStyle(select).visibility !== 'hidden'
    );
    await expect(visible).toHaveLength(2);
    await waitFor(() => expect(leavingMonth(root)).toBeNull(), { timeout: 2000 });
  },
};

/** With the reduced setting the duration of the slide is 0: the month is there, and nothing is left over. */
export const MonthSlideIsInstantWhenReduced: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  render: () => <PickADay />,
  play: async ({ canvas, canvasElement }) => {
    const root = rootOf(canvasElement);
    await expect(getComputedStyle(root).getPropertyValue('--rdp-animation_duration').trim()).toBe(
      '0ms'
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Go to the Next Month' }));
    await expect(canvas.getByRole('grid', { name: 'June 2026' })).toBeVisible();
    for (const { duration } of monthAnimations(root)) await expect(duration).toBe(0);
    await waitFor(() => expect(leavingMonth(root)).toBeNull(), { timeout: 2000 });
    await expect(root.querySelectorAll('[data-animated-month]')).toHaveLength(1);
  },
};

/** At rest, after any number of changes, the calendar holds one month and nothing is inert. */
export const OnlyOneMonthIsLeftAtRest: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <PickADay />,
  play: async ({ canvas, canvasElement }) => {
    const root = rootOf(canvasElement);
    for (const name of [
      'Go to the Next Month',
      'Go to the Next Month',
      'Go to the Previous Month',
    ]) {
      await userEvent.click(canvas.getByRole('button', { name }));
    }
    await expect(canvas.getByRole('grid', { name: 'June 2026' })).toBeVisible();
    await waitFor(() => expect(root.querySelectorAll('[data-animated-month]')).toHaveLength(1));
    await expect(root.querySelectorAll('[inert]')).toHaveLength(0);
    await expect(monthAnimations(root)).toEqual([]);
  },
};

const FRENCH_CALENDAR = {
  navigation: 'Navigation du mois',
  previousMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  monthDropdown: 'Choisir le mois',
  yearDropdown: "Choisir l'année",
  day: (date: string, { today, selected }: { today: boolean; selected: boolean }) =>
    `${today ? "Aujourd'hui, " : ''}${date}${selected ? ', sélectionné' : ''}`,
  weekNumber: (week: number) => `Semaine ${week}`,
  weekNumberHeader: 'Numéro de semaine',
};

/**
 * The provider's French reaches react-day-picker as its `labels`, the calendar's own `labels` win,
 * and a calendar the app translated nothing for keeps the names its `locale` brings.
 */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <LabelsProvider labels={{ calendar: FRENCH_CALENDAR }}>
        <div role="group" aria-label="Fournisseur">
          <Calendar
            mode="single"
            selected={TODAY}
            defaultMonth={MAY}
            today={TODAY}
            captionLayout="dropdown"
            startMonth={new Date(2026, 0)}
            endMonth={new Date(2026, 11)}
            showWeekNumber
          />
        </div>
        <div role="group" aria-label="Propre">
          <Calendar
            mode="single"
            defaultMonth={MAY}
            today={TODAY}
            labels={{ nextMonth: 'Plus tard', navigation: 'Navigation propre' }}
          />
        </div>
      </LabelsProvider>
      <div role="group" aria-label="Locale seule">
        <Calendar mode="single" locale={fr} defaultMonth={MAY} today={TODAY} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const provided = within(canvas.getByRole('group', { name: 'Fournisseur' }));
    await expect(provided.getByRole('navigation', { name: 'Navigation du mois' })).toBeVisible();
    await expect(provided.getByRole('button', { name: 'Mois précédent' })).toBeVisible();
    await expect(provided.getByRole('button', { name: 'Mois suivant' })).toBeVisible();
    await expect(provided.getByRole('combobox', { name: 'Choisir le mois' })).toBeVisible();
    await expect(provided.getByRole('combobox', { name: "Choisir l'année" })).toBeVisible();
    await expect(
      provided.getByRole('button', { name: /^7, Aujourd'hui, .*May 7th, 2026, sélectionné$/ })
    ).toBeVisible();
    await expect(provided.getAllByLabelText(/^Semaine \d+$/).length).toBeGreaterThan(0);

    // The calendar's own labels win over the provider's, key by key.
    const own = within(canvas.getByRole('group', { name: 'Propre' }));
    await expect(own.getByRole('navigation', { name: 'Navigation propre' })).toBeVisible();
    await expect(own.getByRole('button', { name: 'Plus tard' })).toBeVisible();
    await expect(own.getByRole('button', { name: 'Mois précédent' })).toBeVisible();

    // Nothing from the app: react-day-picker's own, in the language of the locale.
    const locale = within(canvas.getByRole('group', { name: 'Locale seule' }));
    await expect(locale.getByRole('button', { name: 'Aller au mois suivant' })).toBeVisible();
    await expect(
      locale.getByRole('button', { name: "Aujourd'hui, jeudi 7 mai 2026" })
    ).toBeVisible();
  },
};
