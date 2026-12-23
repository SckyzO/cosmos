import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  bothDirections,
  expectFocusBorder,
  expectHoverKeepsScroll,
  expectListFollowsArrows,
  expectMirrored,
  expectTextContrast,
} from '../storybook-helpers';
import { DatePicker } from './DatePicker';
import { TimePicker } from './TimePicker';

const meta = {
  title: 'Forms/Time Picker',
  component: TimePicker,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { label: 'Time' },
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Preselected: Story = {
  args: { defaultValue: '14:30' },
};

export const FifteenMinuteSteps: Story = {
  args: {
    label: 'Meeting time',
    description: '15-minute increments only.',
    step: 15,
    defaultValue: '09:00',
  },
};

export const HoursOnly: Story = {
  args: {
    label: 'Hour bucket',
    description: 'step=60 → minute spinner shows :00 only.',
    step: 60,
    defaultValue: '13:00',
  },
};

export const BusinessHours: Story = {
  args: {
    label: 'Slot',
    description: '08:00 – 18:00 only.',
    min: '08:00',
    max: '18:00',
    defaultValue: '09:30',
  },
};

export const WithError: Story = {
  args: {
    label: 'Reminder time',
    error: 'Time must be in the future.',
    defaultValue: '06:00',
  },
};

export const Disabled: Story = {
  args: { label: 'Locked', disabled: true, defaultValue: '12:00' },
};

export const Controlled: Story = {
  render: () => {
    const [time, setTime] = useState('');
    return (
      <div className="space-y-2">
        <TimePicker label="Pick a time" value={time} onChange={setTime} />
        <p className="text-xs text-[var(--color-text-muted)]">
          Selected: <code>{time || '(none)'}</code>
        </p>
      </div>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const ChangingFiresHandler: Story = {
  tags: ['!dev'],
  args: { label: 'Test', onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByLabelText('Test') as HTMLInputElement;
    await userEvent.clear(input);
    await userEvent.type(input, '0930AM');
    await expect(args.onChange).toHaveBeenCalledWith('09:30', expect.anything());
  },
};

// In the dark themes `dark:border-*` used to win over `focus:border-*` (#151).
export const FocusShowsAccentBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  play: async ({ canvas }) => {
    await expectFocusBorder(canvas.getByLabelText('Time'));
  },
};

export const ErrorFocusShowsRedBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { error: 'Outside business hours' },
  play: async ({ canvas }) => {
    await expectFocusBorder(canvas.getByLabelText('Time'), { token: '--color-red-500' });
  },
};

// red-500 error text fell under 4.5:1 (#151).
export const ErrorTextContrastInLight: Story = {
  ...WithError,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  play: async ({ canvas }) => {
    expectTextContrast(canvas.getByText('Time must be in the future.'));
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The clock sits on the start edge of the field. */
export const IconSitsOnTheStartEdgeInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <TimePicker label="Time" defaultValue="09:30" />),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => box.querySelector('svg'));
  },
};

// ── The field's own text and its list (#747) ─────────────────────────────────

/** `hourCycle="h12"`: 8:30 PM in every browser, `h23` 20:30; the value stays `20:30`. */
export const TwelveHourClock: Story = {
  args: { label: 'Reminder', hourCycle: 'h12', defaultValue: '20:30' },
};

/** `labelSpace`: a time with no label of its own lines up with its date. */
export const TimeNextToItsDate: Story = {
  render: () => (
    <div className="flex items-start gap-3">
      <DatePicker label="Start date" defaultValue={new Date(2026, 4, 7)} />
      <TimePicker aria-label="Start time" labelSpace defaultValue="09:00" />
    </div>
  ),
};

// ICU writes a narrow no-break space before AM and PM.
const plain = (text: string) => text.replace(/[\u202f\u00a0]/g, ' ');
const field = (
  canvas: { getByRole: (role: string, options: object) => HTMLElement },
  name: string
) => canvas.getByRole('combobox', { name }) as HTMLInputElement;

/** The field writes its time on its own clock, whatever the browser's language. */
export const WritesItsOwnText: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <TimePicker label="Day" hourCycle="h23" defaultValue="08:05" />
      <TimePicker label="Evening" hourCycle="h12" defaultValue="20:30" />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(field(canvas, 'Day').value).toBe('08:05');
    await expect(plain(field(canvas, 'Evening').value)).toBe('8:30 PM');
  },
};

/** A typed time reaches `onChange` with the input's change event; it is written out once left. */
export const TypingATime: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23', onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = field(canvas, 'Time');
    await userEvent.type(input, '2030');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenLastCalledWith(
      '20:30',
      expect.objectContaining({ target: input })
    );
    await expect(input.value).toBe('2030');
    await userEvent.tab();
    await expect(input.value).toBe('20:30');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

/** A bare hour is a time once the field is left; a text that is no time goes back to the value. */
export const LeavingSettlesTheText: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <TimePicker {...args} label="Start" />
      <TimePicker label="End" hourCycle="h23" defaultValue="09:00" onChange={args.onChange} />
    </>
  ),
  args: { hourCycle: 'h23', onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.type(field(canvas, 'Start'), '8');
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith('08:00', expect.anything());
    await expect(field(canvas, 'Start').value).toBe('08:00');

    await userEvent.clear(field(canvas, 'End'));
    await expect(args.onChange).toHaveBeenLastCalledWith('', expect.anything());
    await userEvent.type(field(canvas, 'End'), 'soon');
    await userEvent.tab();
    await expect(field(canvas, 'End').value).toBe('');
  },
};

/** A click opens the list on the time; the arrows move in it, Enter picks, and the focus stays. */
export const ListPicksATime: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23', defaultValue: '09:00', onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = field(canvas, 'Time');
    await userEvent.click(input);
    const list = await within(document.body).findByRole('listbox', { name: 'Time' });
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const active = () => document.getElementById(input.getAttribute('aria-activedescendant')!);
    await expect(active()).toHaveTextContent('09:00');
    await userEvent.keyboard('{ArrowDown}');
    await expect(active()).toHaveTextContent('09:30');
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      '09:30',
      expect.objectContaining({ target: input })
    );
    await waitFor(() => expect(list).not.toBeInTheDocument());
    await expect(input).toHaveFocus();
    await expect(input.value).toBe('09:30');

    // With the pointer.
    await userEvent.click(input);
    await userEvent.click(await within(document.body).findByRole('option', { name: '10:00' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('10:00', expect.anything());
    await expect(input).toHaveFocus();
  },
};

/** The list keeps to `min` and `max`, every `step`; Escape closes it and leaves the focus in the field. */
export const ListKeepsToMinAndMax: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23', min: '08:00', max: '18:00', step: 60 },
  play: async ({ canvas }) => {
    const input = field(canvas, 'Time');
    await userEvent.click(input);
    const list = await within(document.body).findByRole('listbox', { name: 'Time' });
    const options = within(list).getAllByRole('option');
    await expect(options).toHaveLength(11);
    await expect(options[0]).toHaveTextContent('08:00');
    await expect(options.at(-1)).toHaveTextContent('18:00');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(list).not.toBeInTheDocument());
    await expect(input).toHaveFocus();
  },
};

/** A form gets the time as HH:MM on 24 hours, whatever the field writes. */
export const FormGetsTheValue: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <form aria-label="Reminder">
      <TimePicker label="At" name="at" hourCycle="h12" defaultValue="20:30" />
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole('form', { name: 'Reminder' }) as HTMLFormElement;
    await expect(new FormData(form).get('at')).toBe('20:30');
  },
};

/** The error describes the field, which is marked invalid. */
export const ErrorDescribesTheField: Story = {
  ...WithError,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const input = field(canvas, 'Reminder time');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Time must be in the future.');
  },
};

/** One message for two fields: the caller marks each invalid, and `error` still marks its own. */
export const CallerMarksTheFieldInvalid: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <TimePicker label="Start" aria-invalid aria-describedby="window-error" />
      <TimePicker label="End" aria-invalid={false} error="Pick an end time." />
      <TimePicker label="Reminder" />
      <p id="window-error">The end is before the start.</p>
    </>
  ),
  play: async ({ canvas }) => {
    const start = field(canvas, 'Start');
    await expect(start).toHaveAttribute('aria-invalid', 'true');
    await expect(start).toHaveAccessibleDescription('The end is before the start.');
    await expect(field(canvas, 'End')).toHaveAttribute('aria-invalid', 'true');
    await expect(field(canvas, 'Reminder')).not.toHaveAttribute('aria-invalid');
  },
};

/** With `labelSpace`, the time's field sits level with its date's. */
export const TimeLinesUpWithItsDate: Story = {
  ...TimeNextToItsDate,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const date = canvas.getByRole('button', { name: /Start date/ }).getBoundingClientRect();
    const time = field(canvas, 'Start time').getBoundingClientRect();
    await expect(Math.abs(time.top - date.top)).toBeLessThanOrEqual(1);
  },
};

/** Typed with the list open, Enter takes what was typed, not the option the list was on. */
export const EnterTakesWhatWasTyped: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23', step: 30, onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = field(canvas, 'Time');
    await userEvent.click(input);
    await userEvent.type(input, '8{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('08:00', expect.anything());
    await expect(input.value).toBe('08:00');
    await userEvent.clear(input);
    await userEvent.click(input);
    await userEvent.type(input, '8:31{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('08:31', expect.anything());
    await expect(input.value).toBe('08:31');
  },
};

const submitted = fn();

/** Enter submits the form with the time typed, but not when the text is no time. */
export const EnterOnNoTimeKeepsTheForm: Story = {
  tags: ['!dev', '!autodocs'],
  args: { name: 'start', hourCycle: 'h23', defaultValue: '09:00' },
  render: (args) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitted(new FormData(e.currentTarget).get('start'));
      }}
    >
      <TimePicker {...args} />
      <button type="submit">Save</button>
    </form>
  ),
  play: async ({ canvas }) => {
    submitted.mockClear();
    const input = field(canvas, 'Time');
    await userEvent.clear(input);
    await userEvent.type(input, '24:00{Enter}');
    await expect(submitted).not.toHaveBeenCalled();
    await expect(input).toHaveFocus();

    await userEvent.clear(input);
    await userEvent.type(input, '8{Enter}');
    await expect(submitted).toHaveBeenCalledTimes(1);
    await expect(submitted).toHaveBeenLastCalledWith('08:00');

    await userEvent.clear(input);
    await userEvent.type(input, '{Enter}');
    await expect(submitted).toHaveBeenCalledTimes(2);
    await expect(submitted).toHaveBeenLastCalledWith('');
  },
};

/** The form value follows the field: none from a disabled one, and to the form it names. */
export const FormValueFollowsTheField: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <form aria-label="Inside">
        <TimePicker label="Locked" name="locked" disabled defaultValue="20:30" />
      </form>
      <form id="outside" aria-label="Outside" />
      <TimePicker label="Away" name="away" form="outside" defaultValue="07:15" />
    </>
  ),
  play: async ({ canvas }) => {
    const inside = canvas.getByRole('form', { name: 'Inside' }) as HTMLFormElement;
    await expect(new FormData(inside).has('locked')).toBe(false);
    const outside = canvas.getByRole('form', { name: 'Outside' }) as HTMLFormElement;
    await expect(new FormData(outside).get('away')).toBe('07:15');
  },
};

/** A read-only field opens no list. */
export const ReadOnlyOpensNoList: Story = {
  tags: ['!dev', '!autodocs'],
  args: { readOnly: true, defaultValue: '09:00' },
  play: async ({ canvas }) => {
    const input = field(canvas, 'Time');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await expect(within(document.body).queryByRole('listbox')).toBeNull();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

/** A change of clock rewrites the field at once. */
export const ClockChangeRewritesTheField: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [cycle, setCycle] = useState<'h12' | 'h23'>('h12');
    return (
      <>
        <TimePicker label="At" hourCycle={cycle} defaultValue="20:30" />
        <button type="button" onClick={() => setCycle('h23')}>
          24 hours
        </button>
      </>
    );
  },
  play: async ({ canvas }) => {
    await expect(plain(field(canvas, 'At').value)).toBe('8:30 PM');
    await userEvent.click(canvas.getByRole('button', { name: '24 hours' }));
    await expect(field(canvas, 'At').value).toBe('20:30');
  },
};

/**
 * The field is as wide as before it wrote its own text (140px), not a text input's 20 characters,
 * and an empty one shows its format, as the browser's time field did; a `placeholder` wins.
 */
export const KeepsItsWidthAndFormatHint: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <TimePicker label="Day" hourCycle="h23" />
      <TimePicker label="Evening" hourCycle="h12" />
      <TimePicker label="Own" placeholder="Any time" />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(field(canvas, 'Day').getBoundingClientRect().width).toBeLessThanOrEqual(141);
    await expect(field(canvas, 'Day')).toHaveAttribute('placeholder', '--:--');
    await expect(field(canvas, 'Evening')).toHaveAttribute('placeholder', '--:-- --');
    await expect(field(canvas, 'Own')).toHaveAttribute('placeholder', 'Any time');
  },
};

// The active option is inside the list's visible part, not scrolled out of it.
const expectActiveInView = async (input: HTMLElement, text: string) => {
  const list = await within(document.body).findByRole('listbox');
  const active = document.getElementById(input.getAttribute('aria-activedescendant')!)!;
  await expect(active).toHaveTextContent(text);
  await waitFor(() => {
    const box = list.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    expect(row.top).toBeGreaterThanOrEqual(box.top - 1);
    expect(row.bottom).toBeLessThanOrEqual(box.bottom + 1);
  });
};

/** The first click opens the list on the time of the field (#781), and so do the next ones. */
export const FirstClickShowsTheTime: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23', defaultValue: '20:30' },
  play: async ({ canvas }) => {
    const input = field(canvas, 'Time');
    await userEvent.click(input);
    await expectActiveInView(input, '20:30');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('listbox')).toBeNull());
    await userEvent.click(input);
    await expectActiveInView(input, '20:30');
  },
};

/** The first opening with an arrow shows the time too, and the next arrow keeps it in view. */
export const FirstArrowShowsTheTime: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23', defaultValue: '20:30' },
  play: async ({ canvas }) => {
    const input = field(canvas, 'Time');
    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expectActiveInView(input, '20:30');
    await userEvent.keyboard('{ArrowDown}');
    await expectActiveInView(input, '21:00');
  },
};

// ── The list follows the active option (#784) ────────────────────────────────

/** The arrows keep the active time in view, down to the last one and back up. */
export const ArrowsKeepTheActiveOptionInView: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23' },
  play: async ({ canvas }) => {
    await userEvent.click(field(canvas, 'Time'));
    await expectListFollowsArrows(field(canvas, 'Time'));
  },
};

/** The mouse makes the time under it active and never scrolls the list. */
export const HoverDoesNotScrollTheList: Story = {
  tags: ['!dev', '!autodocs'],
  args: { hourCycle: 'h23' },
  play: async ({ canvas }) => {
    await userEvent.click(field(canvas, 'Time'));
    await expectHoverKeepsScroll(field(canvas, 'Time'));
  },
};
