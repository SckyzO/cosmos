import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import {
  bothDirections,
  endOffset,
  expectFocusBorder,
  expectMirrored,
  expectRefFocuses,
  startEdge,
  startOffset,
} from '../storybook-helpers';
import { NumberInput, type NumberInputProps } from './NumberInput';

const meta = {
  title: 'Forms/Number Input',
  component: NumberInput,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  // A bare NumberInput has no label of its own: the stories name it, as a form row or an
  // `aria-label` does in an app.
  args: { value: 0, onChange: () => {}, 'aria-label': 'Value' },
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { value: 60, min: 1, max: 3600, step: 1, unit: 's' },
};

export const NoUnit: Story = { args: { value: 8, min: 1, max: 20, step: 1 } };
export const Disabled: Story = { args: { value: 42, unit: 'ms', disabled: true } };

/**
 * The field, dimmed when disabled, is `aria-disabled`: the unit belongs to an
 * inactive control, which axe then exempts from contrast.
 */
export const AriaDisabledFollowsDisabled: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex gap-4">
      <NumberInput aria-label="Enabled" value={42} onChange={() => {}} unit="ms" />
      <NumberInput aria-label="Disabled" value={42} onChange={() => {}} unit="ms" disabled />
      <NumberInput
        aria-label="Stacked disabled"
        controls="stacked"
        value={42}
        onChange={() => {}}
        unit="ms"
        disabled
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const field = (name: string) => canvas.getByRole('spinbutton', { name }).closest('.h-ctrl-36');
    await expect(field('Enabled')).not.toHaveAttribute('aria-disabled');
    for (const name of ['Disabled', 'Stacked disabled']) {
      await expect(field(name)).toHaveClass('opacity-50');
      await expect(field(name)).toHaveAttribute('aria-disabled', 'true');
    }
  },
};

export const Controlled: Story = {
  render: () => {
    const [v, setV] = useState(60);
    return (
      <div>
        <NumberInput
          aria-label="Timeout"
          value={v}
          onChange={setV}
          min={1}
          max={3600}
          step={1}
          unit="s"
        />
        <p className="mt-3 text-xs text-[var(--color-text-muted)]">
          Value: <code>{v}</code>
        </p>
      </div>
    );
  },
};

/**
 * A field of whole numbers: `integer` takes only whole numbers while typing, and rounds a decimal
 * to the nearest whole number when the field is left or Enter is pressed. `step` stays whole too.
 */
export const Integer: Story = {
  args: { value: 4, min: 1, max: 99, step: 1, integer: true, unit: 'nodes' },
};

export const PlusFiresOnChange: Story = {
  tags: ['!dev'],
  args: { value: 10, min: 0, max: 100, step: 5, onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }));
    await expect(args.onChange).toHaveBeenCalledWith(15);
  },
};

export const MinusFiresOnChange: Story = {
  tags: ['!dev'],
  args: { value: 10, min: 0, max: 100, step: 5, onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }));
    await expect(args.onChange).toHaveBeenCalledWith(5);
  },
};

/** `controls="stacked"`: ↑ / ↓ arrows stacked inside the end edge, start-aligned text. */
export const StackedDefault: Story = {
  args: {
    controls: 'stacked',
    value: 60,
    min: 5,
    max: 3600,
    step: 5,
    unit: 's',
    className: 'w-28',
  },
};

export const StackedNoUnit: Story = {
  args: { controls: 'stacked', value: 8, min: 1, max: 18, className: 'w-20' },
};

export const StackedDisabled: Story = {
  args: { controls: 'stacked', value: 60, unit: 's', disabled: true, className: 'w-28' },
};

export const StackedControlled: Story = {
  render: () => {
    const [v, setV] = useState(60);
    return (
      <div>
        <NumberInput
          aria-label="Timeout"
          controls="stacked"
          value={v}
          onChange={setV}
          min={5}
          max={3600}
          step={5}
          unit="s"
          className="w-28"
        />
        <p className="mt-3 text-xs text-[var(--color-text-muted)]">
          Value: <code>{v}</code>
        </p>
      </div>
    );
  },
};

export const StackedClickIncreaseFiresOnChange: Story = {
  tags: ['!dev'],
  args: {
    controls: 'stacked',
    value: 10,
    min: 0,
    max: 100,
    step: 5,
    onChange: fn(),
    className: 'w-28',
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }));
    await expect(args.onChange).toHaveBeenCalledWith(15);
  },
};

export const StackedClickDecreaseFiresOnChange: Story = {
  tags: ['!dev'],
  args: {
    controls: 'stacked',
    value: 10,
    min: 0,
    max: 100,
    step: 5,
    onChange: fn(),
    className: 'w-28',
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }));
    await expect(args.onChange).toHaveBeenCalledWith(5);
  },
};

/**
 * A width set through `className` narrows the input, never the arrows: the
 * input used to keep its `w-20` and push the arrows under the rounded border.
 */
export const StackedNarrowWidthKeepsArrowsInside: Story = {
  tags: ['!dev'],
  args: {
    controls: 'stacked',
    value: 60,
    min: 5,
    max: 3600,
    step: 5,
    unit: 's',
    className: 'w-28',
  },
  play: async ({ canvas }) => {
    const increase = canvas.getByRole('button', { name: 'Increase' });
    const control = increase.closest('div')?.parentElement as HTMLElement;
    await expect(control.scrollWidth).toBeLessThanOrEqual(control.clientWidth);
    await expect(endOffset(increase, control)).toBeGreaterThanOrEqual(0);
  },
};

// The field draws a 1px border, so what sits on its end edge is 1px inside it.
const borderOf = (field: HTMLElement) => parseFloat(getComputedStyle(field).borderInlineEndWidth);

/**
 * A width set through `className` is taken by the input, so the arrows stay on the end edge of the
 * field: they used to float with dead space after them.
 */
export const StackedWideWidthKeepsArrowsOnTheEndEdge: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    controls: 'stacked',
    value: 60,
    min: 5,
    max: 3600,
    step: 5,
    unit: 's',
    className: 'w-72',
  },
  play: async ({ canvas }) => {
    const increase = canvas.getByRole('button', { name: 'Increase' });
    const arrows = increase.closest('div')!;
    const control = arrows.parentElement!;
    await expect(control.getBoundingClientRect().width).toBeCloseTo(288, 0);
    await expect(endOffset(arrows, control)).toBeCloseTo(borderOf(control), 0);
  },
};

/** `fullWidth` in the `sides` layout: the buttons stay on both edges, and the value fills between. */
export const SidesFullWidthKeepsButtonsOnTheEdges: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 8, min: 1, max: 20, unit: 'h', fullWidth: true },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const decrease = canvas.getByRole('button', { name: 'Decrease' });
    const increase = canvas.getByRole('button', { name: 'Increase' });
    const control = decrease.parentElement!;
    await expect(control.getBoundingClientRect().width).toBeCloseTo(320, 0);
    await expect(startOffset(decrease, control)).toBeCloseTo(borderOf(control), 0);
    await expect(endOffset(increase, control)).toBeCloseTo(borderOf(control), 0);
    await expect(control.scrollWidth).toBeLessThanOrEqual(control.clientWidth);
  },
};

/** A width set through `className` in the `sides` layout: the buttons stay on the edges too. */
export const SidesWideWidthKeepsButtonsOnTheEdges: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 8, min: 1, max: 20, className: 'w-72' },
  play: async ({ canvas }) => {
    const increase = canvas.getByRole('button', { name: 'Increase' });
    const control = increase.parentElement!;
    await expect(control.getBoundingClientRect().width).toBeCloseTo(288, 0);
    await expect(endOffset(increase, control)).toBeCloseTo(borderOf(control), 0);
  },
};

/**
 * `controlWidth` sizes the whole control, buttons and unit included, so fields with different
 * units line up in a column; `width` only sizes the input, and the unit comes on top of it.
 */
export const ControlWidthLinesUpUnits: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <NumberInput aria-label="Delay" value={5} unit="min" controlWidth="w-48" />
      <NumberInput
        aria-label="Share of the rack"
        value={20}
        unit="% of the rack"
        controlWidth="w-48"
      />
      <NumberInput
        aria-label="Timeout"
        value={30}
        unit="s"
        controls="stacked"
        controlWidth="w-48"
      />
      <NumberInput
        aria-label="Budget"
        value={90}
        unit="% of the rack"
        controls="stacked"
        controlWidth="w-48"
      />
    </div>
  ),
};

/** The four fields of `ControlWidthLinesUpUnits` are 192px wide, and nothing is cut off. */
export const ControlWidthLinesUpUnitsChecks: Story = {
  ...ControlWidthLinesUpUnits,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const controls = canvas
      .getAllByRole('spinbutton')
      .map((input) => input.closest('.rounded-lg') as HTMLElement);
    await expect(controls).toHaveLength(4);
    for (const control of controls) {
      await expect(control.getBoundingClientRect().width).toBeCloseTo(192, 0);
      await expect(control.scrollWidth).toBeLessThanOrEqual(control.clientWidth);
    }
  },
};

// The inner input drops its outline: the wrapper shows focus with its border (#151).
export const FocusShowsAccentBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { value: 5 },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await expectFocusBorder(input, { border: input.closest('.rounded-lg') as HTMLElement });
  },
};

/** Owns the value, like an app does: what `onChange` reports comes back as `value`. */
const Stateful = (props: NumberInputProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <NumberInput
      {...props}
      value={value}
      onChange={(v) => {
        setValue(v);
        props.onChange?.(v);
      }}
    />
  );
};

/**
 * Typing passes through an empty field and values outside the range on the way
 * to a valid one; only valid values reach `onChange` (#151).
 */
export const TypingPassesThroughInvalidValues: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 20, min: 10, max: 100, onChange: fn() },
  render: (args) => <Stateful {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await expect(input).toHaveValue(null);
    await userEvent.type(input, '50');
    await expect(input).toHaveValue(50);
    await expect(args.onChange).toHaveBeenLastCalledWith(50);
    await expect(args.onChange).not.toHaveBeenCalledWith(5);
  },
};

/** A negative value can be typed sign first. */
export const TypingANegativeValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 20, min: -10, max: 100, onChange: fn() },
  render: (args) => <Stateful {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '-3');
    await expect(input).toHaveValue(-3);
    await expect(args.onChange).toHaveBeenLastCalledWith(-3);
  },
};

/** Leaving the field brings an out-of-range value into the range, and an empty field back to the value. */
export const BlurClampsOrRestores: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 20, min: 10, max: 100, onChange: fn() },
  render: (args) => <Stateful {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '5');
    await userEvent.tab();
    await expect(input).toHaveValue(10);
    await expect(args.onChange).toHaveBeenLastCalledWith(10);

    await userEvent.clear(input);
    await userEvent.type(input, '500');
    await userEvent.tab();
    await expect(input).toHaveValue(100);
    await expect(args.onChange).toHaveBeenLastCalledWith(100);

    await userEvent.clear(input);
    await userEvent.tab();
    await expect(input).toHaveValue(100);
  },
};

// The behaviour stories above run unchanged against the stacked layout.
export const StackedFocusShowsAccentBorderInDark: Story = {
  ...FocusShowsAccentBorderInDark,
  tags: ['!dev', '!autodocs'],
  args: { ...FocusShowsAccentBorderInDark.args, controls: 'stacked' },
};

export const StackedTypingPassesThroughInvalidValues: Story = {
  ...TypingPassesThroughInvalidValues,
  tags: ['!dev', '!autodocs'],
  args: { ...TypingPassesThroughInvalidValues.args, controls: 'stacked' },
};

export const StackedTypingANegativeValue: Story = {
  ...TypingANegativeValue,
  tags: ['!dev', '!autodocs'],
  args: { ...TypingANegativeValue.args, controls: 'stacked' },
};

export const StackedBlurClampsOrRestores: Story = {
  ...BlurClampsOrRestores,
  tags: ['!dev', '!autodocs'],
  args: { ...BlurClampsOrRestores.args, controls: 'stacked' },
};

const numberRef = createRef<HTMLInputElement>();

/** The ref gets the number `<input>`, not a − / + button, and focusing through it works. */
export const ForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <NumberInput ref={numberRef} value={1} onChange={() => {}} aria-label="Quantity" />,
  play: async ({ canvas }) => {
    await expectRefFocuses(numberRef, canvas.getByRole('spinbutton', { name: 'Quantity' }));
  },
};

const stackedRef = createRef<HTMLInputElement>();

/** Same for `controls="stacked"`: the ref gets the number `<input>`, not an arrow button. */
export const StackedForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <NumberInput
      controls="stacked"
      ref={stackedRef}
      value={1}
      onChange={() => {}}
      aria-label="Quantity"
    />
  ),
  play: async ({ canvas }) => {
    await expectRefFocuses(stackedRef, canvas.getByRole('spinbutton', { name: 'Quantity' }));
  },
};

// ── Prefix ───────────────────────────────────────────────────────────────────

/** `prefix` sits before the value as `unit` sits after it: a currency sign, a protocol. */
export const WithPrefix: Story = {
  args: { value: 1800, min: 0, step: 50, prefix: '$', controls: 'stacked', className: 'w-40' },
};

/** The field `WithPrefix` shows is wider than its content: the arrows are still on the end edge. */
export const WithPrefixKeepsArrowsOnTheEndEdge: Story = {
  ...WithPrefix,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const arrows = canvas.getByRole('button', { name: 'Increase' }).closest('div')!;
    const control = arrows.parentElement!;
    await expect(endOffset(arrows, control)).toBeCloseTo(borderOf(control), 0);
  },
};

/** Before the value, inside the border, in both layouts and next to a `unit`. */
export const PrefixSitsBeforeTheValue: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-3">
      <NumberInput aria-label="Sides" value={8} onChange={() => {}} prefix="$" unit="/h" />
      <NumberInput
        aria-label="Stacked"
        controls="stacked"
        value={8}
        onChange={() => {}}
        prefix="$"
        unit="/h"
        className="w-36"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    // The − button of the sides layout comes first: the prefix follows it, then the value.
    for (const [name, room] of [
      ['Sides', 48],
      ['Stacked', 24],
    ] as const) {
      const input = canvas.getByRole('spinbutton', { name });
      const control = input.closest<HTMLElement>('[class*="rounded-lg"]')!;
      const prefix = within(control).getByText('$');
      // Ahead of the value, close to the start edge, and the control clips none of it.
      await expect(startEdge(prefix.getBoundingClientRect())).toBeLessThan(
        startEdge(input.getBoundingClientRect())
      );
      await expect(startOffset(prefix, control)).toBeLessThan(room);
      await expect(control.scrollWidth).toBeLessThanOrEqual(control.clientWidth);
      // The unit stays after the value.
      await expect(
        startEdge(within(control).getByText('/h').getBoundingClientRect())
      ).toBeGreaterThan(startEdge(input.getBoundingClientRect()));
      // It is no part of the value.
      await expect(input).toHaveValue(8);
    }
  },
};

/** The prefix sits on the start edge, which is the right one in right to left. */
export const PrefixSitsOnTheStartEdgeInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="space-y-3">
        <NumberInput aria-label="Sides" value={8} onChange={() => {}} prefix="$" />
        <NumberInput
          aria-label="Stacked"
          controls="stacked"
          value={8}
          onChange={() => {}}
          prefix="$"
          className="w-28"
        />
      </div>
    )),
  play: ({ canvasElement }) => {
    for (const name of ['Sides', 'Stacked']) {
      expectMirrored(canvasElement, (box) =>
        within(
          within(box)
            .getByRole('spinbutton', { name })
            .closest<HTMLElement>('[class*="rounded-lg"]')!
        ).getByText('$')
      );
    }
  },
};

// ── Error ────────────────────────────────────────────────────────────────────

/**
 * `error` marks the field invalid: a red border and `aria-invalid`. It carries no message: the
 * host writes it under the field and points `aria-describedby` at it.
 */
export const WithError: Story = {
  render: () => (
    <div>
      <NumberInput
        aria-label="Quantity"
        aria-describedby="quantity-error"
        controls="stacked"
        value={0}
        onChange={() => {}}
        min={1}
        error
        className="w-28"
      />
      <p id="quantity-error" className="mt-1 text-xs text-red-700 dark:text-red-400">
        Must be at least 1
      </p>
    </div>
  ),
};

const idleBorder = (control: HTMLElement) => getComputedStyle(control).borderTopColor;

/** Both layouts: `aria-invalid`, the message as the description, and a border that is not the neutral one. */
export const ErrorMarksTheFieldInvalid: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-3">
      <NumberInput
        aria-label="Sides"
        aria-describedby="sides-error"
        value={0}
        onChange={() => {}}
        error
      />
      <p id="sides-error">Must be at least 1</p>
      <NumberInput
        aria-label="Stacked"
        aria-describedby="sides-error"
        controls="stacked"
        value={0}
        onChange={() => {}}
        error
      />
      <NumberInput aria-label="Fine" value={1} onChange={() => {}} />
    </div>
  ),
  play: async ({ canvas }) => {
    const fine = canvas.getByRole('spinbutton', { name: 'Fine' });
    await expect(fine).not.toHaveAttribute('aria-invalid');
    const neutral = idleBorder(fine.closest<HTMLElement>('[class*="rounded-lg"]')!);
    for (const name of ['Sides', 'Stacked']) {
      const input = canvas.getByRole('spinbutton', { name });
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(input).toHaveAccessibleDescription('Must be at least 1');
      await expect(idleBorder(input.closest<HTMLElement>('[class*="rounded-lg"]')!)).not.toBe(
        neutral
      );
    }
  },
};

/** The focus border of an invalid field is red too, in the dark themes where `dark:` once won. */
export const ErrorFocusShowsRedBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { value: 0, error: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await expectFocusBorder(input, {
      border: input.closest('.rounded-lg') as HTMLElement,
      token: '--color-red-500',
    });
  },
};

// ── No step buttons ──────────────────────────────────────────────────────────

/**
 * `controls="none"`: the field alone, for a price or an amount where stepping by one means
 * nothing. The arrow keys of the field still step.
 */
export const NoControls: Story = {
  args: { controls: 'none', value: 950, min: 0, prefix: '$', className: 'w-36' },
};

/** No step button, in front of a prefix or after a unit; typing and the range work as before. */
export const NoControlsDrawsOnlyTheField: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 10, min: 0, max: 100, onChange: fn() },
  render: (args) => (
    <div className="space-y-3">
      <Stateful {...args} controls="none" aria-label="Plain" className="w-36" />
      <Stateful
        {...args}
        controls="none"
        aria-label="Priced"
        prefix="$"
        unit="/h"
        className="w-36"
      />
    </div>
  ),
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull();
    const priced = canvas.getByRole('spinbutton', { name: 'Priced' });
    const control = priced.closest<HTMLElement>('[class*="rounded-lg"]')!;
    await expect(within(control).getByText('$')).toBeInTheDocument();
    await expect(within(control).getByText('/h')).toBeInTheDocument();
    // The value starts the field, as in the stacked layout, and the control clips nothing.
    await expect(getComputedStyle(priced).textAlign).toBe('start');
    await expect(control.scrollWidth).toBeLessThanOrEqual(control.clientWidth);
    await userEvent.clear(priced);
    await userEvent.type(priced, '12.5');
    await expect(args.onChange).toHaveBeenLastCalledWith(12.5);
    await userEvent.clear(priced);
    await userEvent.type(priced, '500');
    await userEvent.tab();
    await expect(priced).toHaveValue(100);
  },
};

// ── Controlled or not (#151) ─────────────────────────────────────────────────
// Only `undefined` means uncontrolled. The uncontrolled instance starts from its
// default and moves on its own; the controlled one, held at a fixed value, reports
// the change and keeps showing the value it is given.

export const DefaultValueOrControlled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <div className="space-y-3">
      <div role="group" aria-label="Uncontrolled">
        <NumberInput aria-label="Replicas" defaultValue={5} max={6} onChange={args.onChange} />
      </div>
      <div role="group" aria-label="Controlled">
        <NumberInput aria-label="Replicas" value={10} onChange={args.onChange} />
      </div>
      <div role="group" aria-label="No default">
        <NumberInput aria-label="Replicas" min={3} />
      </div>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const own = within(canvas.getByRole('group', { name: 'Uncontrolled' }));
    await expect(own.getByRole('spinbutton')).toHaveValue(5);
    await userEvent.click(own.getByRole('button', { name: 'Increase' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(6);
    await expect(own.getByRole('spinbutton')).toHaveValue(6);
    await expect(own.getByRole('button', { name: 'Increase' })).toBeDisabled();

    const held = within(canvas.getByRole('group', { name: 'Controlled' }));
    await userEvent.click(held.getByRole('button', { name: 'Increase' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(11);
    await expect(held.getByRole('spinbutton')).toHaveValue(10);

    // Without a default, 0 brought within min…max.
    const bare = within(canvas.getByRole('group', { name: 'No default' }));
    await expect(bare.getByRole('spinbutton')).toHaveValue(3);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The minus is at the start and the plus at the end, or the arrows inside the end edge. */
export const ControlsMirrorInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="space-y-3">
        <NumberInput value={8} onChange={() => {}} aria-label="Sides" unit="s" />
        <NumberInput
          value={8}
          onChange={() => {}}
          aria-label="Stacked"
          controls="stacked"
          unit="s"
        />
      </div>
    )),
  play: ({ canvasElement }) => {
    const control = (box: HTMLElement, name: string) =>
      within(box).getByRole('spinbutton', { name }).closest('[class*="rounded-lg"]')!;
    for (const name of ['Sides', 'Stacked']) {
      expectMirrored(canvasElement, (box) =>
        within(control(box, name) as HTMLElement).getByRole('button', { name: 'Increase' })
      );
    }
    expectMirrored(canvasElement, (box) =>
      within(control(box, 'Sides') as HTMLElement).getByRole('button', { name: 'Decrease' })
    );
  },
};

/** The provider's French names the step buttons; the field's own `labels` win, key by key. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ numberInput: { increase: 'Augmenter', decrease: 'Diminuer' } }}>
      <div className="space-y-4">
        <div role="group" aria-label="Fournisseur">
          <NumberInput aria-label="Quantité" />
        </div>
        <div role="group" aria-label="Propre">
          <NumberInput aria-label="Durée" controls="stacked" labels={{ increase: 'Plus' }} />
        </div>
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const provided = within(canvas.getByRole('group', { name: 'Fournisseur' }));
    await expect(provided.getByRole('button', { name: 'Augmenter' })).toBeVisible();
    await expect(provided.getByRole('button', { name: 'Diminuer' })).toBeVisible();
    const own = within(canvas.getByRole('group', { name: 'Propre' }));
    await expect(own.getByRole('button', { name: 'Plus' })).toBeVisible();
    await expect(own.getByRole('button', { name: 'Diminuer' })).toBeVisible();
    await expect(own.queryByRole('button', { name: 'Augmenter' })).toBeNull();
  },
};

/** Enter commits as leaving the field does: clamps, restores an empty field, reports the change. */
export const EnterCommits: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 20, min: 10, max: 100, onChange: fn() },
  render: (args) => <Stateful {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '50{Enter}');
    await expect(input).toHaveValue(50);
    await expect(args.onChange).toHaveBeenLastCalledWith(50);
    await expect(input).toHaveFocus();

    await userEvent.clear(input);
    await userEvent.type(input, '5{Enter}');
    await expect(input).toHaveValue(10);
    await expect(args.onChange).toHaveBeenLastCalledWith(10);

    await userEvent.clear(input);
    await userEvent.type(input, '500{Enter}');
    await expect(input).toHaveValue(100);
    await expect(args.onChange).toHaveBeenLastCalledWith(100);

    // An empty field gets its value back, and nothing is reported.
    const calls = (args.onChange as ReturnType<typeof fn>).mock.calls.length;
    await userEvent.clear(input);
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue(100);
    await expect(args.onChange).toHaveBeenCalledTimes(calls);
  },
};

const submitted = fn();

/** Enter is not prevented: the form's submit follows it and reads the value Enter committed. */
export const EnterSubmitsTheCommittedValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 20, min: 10, max: 100, onChange: fn() },
  render: () => {
    const [value, setValue] = useState(20);
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitted(value);
        }}
      >
        <NumberInput aria-label="Quantity" value={value} onChange={setValue} min={10} max={100} />
        <button type="submit">Send</button>
      </form>
    );
  },
  play: async ({ canvas }) => {
    submitted.mockClear();
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '500{Enter}');
    await expect(submitted).toHaveBeenCalledTimes(1);
    await expect(submitted).toHaveBeenLastCalledWith(100);
    await expect(input).toHaveValue(100);
  },
};

/** `integer`: "2.5" reports nothing while typed, and blur shows 3 and reports 3. */
export const IntegerRoundsOnBlur: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 1, min: 0, max: 9, integer: true, onChange: fn() },
  render: (args) => <Stateful {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await expect(input).toHaveAttribute('inputmode', 'numeric');
    await userEvent.clear(input);
    await userEvent.type(input, '2.5');
    await expect(input).toHaveDisplayValue('2.5');
    await expect(args.onChange).not.toHaveBeenCalledWith(2.5);
    await userEvent.tab();
    await expect(input).toHaveValue(3);
    await expect(args.onChange).toHaveBeenLastCalledWith(3);
  },
};

/** `integer`: Enter rounds, and rounding comes before clamping (9.6 over a maximum of 9 gives 9). */
export const IntegerRoundsOnEnter: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 1, min: 0, max: 9, integer: true, onChange: fn() },
  render: (args) => <Stateful {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '7.4{Enter}');
    await expect(input).toHaveValue(7);
    await expect(args.onChange).toHaveBeenLastCalledWith(7);
    await userEvent.clear(input);
    await userEvent.type(input, '9.6{Enter}');
    await expect(input).toHaveValue(9);
    await expect(args.onChange).toHaveBeenLastCalledWith(9);
  },
};

/** Without `integer`, a decimal is typed and reported, and `inputMode` is left alone. */
export const DecimalsByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: 1, min: 0, max: 9, step: 0.5, onChange: fn() },
  render: (args) => <Stateful {...args} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('spinbutton');
    await expect(input).not.toHaveAttribute('inputmode');
    await userEvent.clear(input);
    await userEvent.type(input, '2.5');
    await expect(args.onChange).toHaveBeenLastCalledWith(2.5);
  },
};
