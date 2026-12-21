import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Radio, RadioGroup } from './Radio';
import { isFading, tokenMs, transitionMs } from '../storybook-motion';
import {
  bothDirections,
  endOffset,
  expectFocusRing,
  expectMirrored,
  expectTextContrast,
  startOffset,
} from '../storybook-helpers';

const meta = {
  title: 'Forms/Radio',
  component: Radio,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: 'Option A', name: 'demo' } };

export const Checked: Story = {
  args: { label: 'Option B', name: 'demo2', defaultChecked: true },
};

export const WithDescription: Story = {
  args: {
    label: 'Pro plan',
    description: '$29 / month — unlimited members and 1 TB storage.',
    defaultChecked: true,
    name: 'demo3',
  },
};

/**
 * The description is the radio's description, not part of its name: the name is the label alone.
 * A description the caller links comes after it.
 */
export const DescriptionIsOutOfTheName: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex flex-col gap-3">
      <Radio {...WithDescription.args} />
      <Radio label="Starter" description="Free." aria-describedby="plan-note" name="demo3" />
      <Radio label="Custom" name="demo3" />
      <p id="plan-note">Billed yearly.</p>
    </div>
  ),
  play: async ({ canvas }) => {
    const pro = canvas.getByRole('radio', { name: 'Pro plan' });
    await expect(pro).toHaveAccessibleDescription(
      '$29 / month — unlimited members and 1 TB storage.'
    );
    const starter = canvas.getByRole('radio', { name: 'Starter' });
    await expect(starter).toHaveAccessibleDescription('Free. Billed yearly.');
    await expect(canvas.getByRole('radio', { name: 'Custom' })).not.toHaveAttribute(
      'aria-describedby'
    );
    // A click on the description still picks the radio.
    await userEvent.click(canvas.getByText('Free.'));
    await expect(starter).toBeChecked();
  },
};

export const Disabled: Story = {
  args: { label: 'Locked option', disabled: true, name: 'demo4' },
};

export const DisabledChecked: Story = {
  args: { label: 'Locked + selected', disabled: true, defaultChecked: true, name: 'demo5' },
};

export const Small: Story = {
  args: { label: 'Compact radio', size: 'sm', defaultChecked: true, name: 'demo6' },
};

// ── Group stories ────────────────────────────────────────────────────────────

const PLANS = [
  { value: 'free', label: 'Free', description: '0 € — 1 user, 100 MB' },
  { value: 'pro', label: 'Pro', description: '29 € / month — 10 users' },
  { value: 'team', label: 'Team', description: '99 € / month — unlimited' },
  { value: 'enterprise', label: 'Enterprise', description: 'Contact sales', disabled: true },
];

export const Group: Story = {
  render: () => <RadioGroup legend="Choose a plan" options={PLANS} defaultValue="pro" />,
};

/** In a group too: a disabled option's reason is its description, out of its name. */
export const GroupDescriptionIsOutOfTheName: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <RadioGroup legend="Choose a plan" options={PLANS} defaultValue="pro" />,
  play: async ({ canvas }) => {
    const enterprise = canvas.getByRole('radio', { name: 'Enterprise' });
    await expect(enterprise).toBeDisabled();
    await expect(enterprise).toHaveAccessibleDescription('Contact sales');
    await expect(canvas.getByRole('radio', { name: 'Pro' })).toHaveAccessibleDescription(
      '29 € / month — 10 users'
    );
  },
};

export const GroupHorizontal: Story = {
  render: () => (
    <RadioGroup
      legend="Severity"
      orientation="horizontal"
      options={[
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
        { value: 'critical', label: 'Critical' },
      ]}
      defaultValue="medium"
    />
  ),
};

export const GroupWithError: Story = {
  render: () => (
    <RadioGroup
      legend="Required choice"
      options={[
        { value: 'a', label: 'Option A' },
        { value: 'b', label: 'Option B' },
      ]}
      error="Please select an option."
    />
  ),
};

export const GroupControlled: Story = {
  render: () => {
    const [val, setVal] = useState<string | undefined>(undefined);
    return (
      <div className="space-y-3">
        <RadioGroup
          legend="Region"
          options={[
            { value: 'eu-west', label: 'EU West' },
            { value: 'us-east', label: 'US East' },
            { value: 'ap-south', label: 'AP South' },
          ]}
          value={val}
          onChange={setVal}
        />
        <p className="text-xs text-[var(--color-text-muted)]">
          Selected: <code>{val ?? '(none)'}</code>
        </p>
      </div>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const ClickSelects: Story = {
  tags: ['!dev'],
  args: { label: 'Click me', name: 'click-test', onChange: fn() },
  play: async ({ args, canvas }) => {
    const r = canvas.getByLabelText('Click me') as HTMLInputElement;
    await expect(r).not.toBeChecked();
    await userEvent.click(r);
    await expect(r).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith(true, expect.anything());
  },
};

export const GroupSelectsExclusive: Story = {
  tags: ['!dev'],
  render: (args) => (
    <RadioGroup
      legend="Pick one"
      name="excl-test"
      options={[
        { value: 'a', label: 'Apple' },
        { value: 'b', label: 'Banana' },
        { value: 'c', label: 'Cherry' },
      ]}
      onChange={args.onChange as unknown as (v: string) => void}
    />
  ),
  args: { onChange: fn() } as never,
  play: async ({ args, canvas }) => {
    const apple = canvas.getByLabelText('Apple') as HTMLInputElement;
    const banana = canvas.getByLabelText('Banana') as HTMLInputElement;
    await userEvent.click(apple);
    await expect(apple).toBeChecked();
    await expect((args as { onChange: ReturnType<typeof fn> }).onChange).toHaveBeenLastCalledWith(
      'a'
    );
    await userEvent.click(banana);
    // Native radio behaviour: selecting Banana deselects Apple
    await expect(banana).toBeChecked();
    await expect(apple).not.toBeChecked();
    await expect((args as { onChange: ReturnType<typeof fn> }).onChange).toHaveBeenLastCalledWith(
      'b'
    );
  },
};

export const DisabledBlocksClick: Story = {
  tags: ['!dev'],
  args: { label: 'No clicking', disabled: true, name: 'disabled-test', onChange: fn() },
  play: async ({ args, canvas }) => {
    const r = canvas.getByLabelText('No clicking') as HTMLInputElement;
    await expect(r).toBeDisabled();
    await userEvent.click(r).catch(() => undefined);
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

// red-500 error text fell under 4.5:1 (#151).
export const ErrorTextContrastInLight: Story = {
  ...GroupWithError,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  play: async ({ canvas }) => {
    expectTextContrast(canvas.getByText('Please select an option.'));
  },
};

export const FocusShowsRingInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Option A', name: 'focus-demo', defaultChecked: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('radio');
    await expectFocusRing(input, { ring: input.nextElementSibling as HTMLElement });
  },
};

export const FocusShowsRingInLight: Story = {
  ...FocusShowsRingInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
};

// A disabled field shows the not-allowed cursor, not the pointer of its default (#290).
export const DisabledShowsNotAllowedCursor: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Locked', disabled: true, name: 'cursor-test' },
  play: async ({ canvas }) => {
    const label = canvas.getByLabelText('Locked').closest('label') as HTMLElement;
    await expect(getComputedStyle(label).cursor).toBe('not-allowed');
  },
};

const SEVERITIES = [
  { value: 'low', label: 'Low', description: 'Can wait' },
  { value: 'medium', label: 'Medium', description: 'This week' },
  { value: 'high', label: 'High', description: 'Today' },
];

/** Each item is one block (dot, label, description), kept apart from the next. */
export const GroupHorizontalWithDescriptions: Story = {
  render: () => (
    <RadioGroup
      legend="Severity"
      orientation="horizontal"
      options={SEVERITIES}
      defaultValue="medium"
    />
  ),
};

// Where the dot's box sits in its item, and the item's top: equal across the group when the
// checked radio lines up with the others.
const expectItemsAligned = async (root: HTMLElement) => {
  const items = [...root.querySelectorAll<HTMLElement>('fieldset label')];
  await expect(items.length).toBeGreaterThan(1);
  const offsets = items.map((item) => {
    const box = item.querySelector('[aria-hidden]')!.getBoundingClientRect();
    return Math.round((box.top - item.getBoundingClientRect().top) * 10) / 10;
  });
  await expect(new Set(offsets).size).toBe(1);
  await expect(
    new Set(items.map((item) => Math.round(item.getBoundingClientRect().top))).size
  ).toBe(1);
  const group = items[0]!.closest('fieldset')!;
  for (const [i, item] of items.entries()) {
    for (const text of item.querySelectorAll('span')) {
      await expect(endOffset(text, item)).toBeGreaterThanOrEqual(-0.5);
    }
    if (i > 0) {
      const previous = items[i - 1]!;
      const previousEnd = startOffset(previous, group) + previous.getBoundingClientRect().width;
      await expect(startOffset(item, group) - previousEnd).toBeGreaterThanOrEqual(24);
    }
  }
};

export const GroupHorizontalKeepsItemsAligned: Story = {
  tags: ['!dev', '!autodocs'],
  render: GroupHorizontalWithDescriptions.render,
  play: ({ canvasElement }) => expectItemsAligned(canvasElement),
};

export const GroupHorizontalWithoutDescriptionsKeepsItemsAligned: Story = {
  tags: ['!dev', '!autodocs'],
  render: GroupHorizontal.render,
  play: ({ canvasElement }) => expectItemsAligned(canvasElement),
};

/** The default vertical group stacks its options, one under the other, 8px apart (#388). */
export const GroupVerticalStacksItems: Story = {
  tags: ['!dev', '!autodocs'],
  render: Group.render,
  play: async ({ canvasElement }) => {
    const items = [...canvasElement.querySelectorAll<HTMLElement>('fieldset label')];
    await expect(items).toHaveLength(PLANS.length);
    const group = items[0]!.closest('fieldset')!;
    for (const [i, item] of items.entries()) {
      if (i === 0) continue;
      const above = items[i - 1]!.getBoundingClientRect();
      const box = item.getBoundingClientRect();
      await expect(box.top).toBeGreaterThanOrEqual(above.bottom);
      await expect(Math.abs(box.top - above.bottom - 8)).toBeLessThanOrEqual(1);
      await expect(
        Math.abs(startOffset(item, group) - startOffset(items[i - 1]!, group))
      ).toBeLessThanOrEqual(1);
    }
  },
};

// The vertical middle of an element, for lining the box up with a line of text.
const middleOf = (element: Element) => {
  const rect = element.getBoundingClientRect();
  return rect.top + rect.height / 2;
};

/**
 * The box is centred on the first line of the label, within half a pixel, at the default text size
 * and at the largest: its size is fixed in pixels while the text follows `data-text-size`. A
 * description under the label does not move it.
 */
export const BoxIsCenteredOnTheFirstLine: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-6">
      {[undefined, 'xl'].map((textSize) => (
        <div
          key={textSize ?? 'default'}
          data-text-size={textSize}
          data-testid={textSize ?? 'default'}
          className="space-y-3"
        >
          <Radio label="Subscribe to newsletter" />
          <Radio
            label="Marketing emails"
            description="Get tips, product updates and best practices once a week."
          />
          <Radio size="sm" label="Compact" />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const textSize of ['default', 'xl']) {
      const scope = within(canvas.getByTestId(textSize));
      for (const label of ['Subscribe to newsletter', 'Marketing emails', 'Compact']) {
        // The input is visually hidden: the box next to it is what is drawn.
        const box = scope.getByLabelText(label, { exact: false }).nextElementSibling!;
        const line = scope.getByText(label);
        await expect(
          Math.abs(middleOf(box) - middleOf(line)),
          `${label} at the ${textSize} text size`
        ).toBeLessThanOrEqual(0.5);
      }
    }
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The dot is at the start of its label, and a horizontal group starts at the start edge. */
export const DotAndGroupMirrorInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <RadioGroup
        legend="Plan"
        orientation="horizontal"
        defaultValue="a"
        options={[
          { value: 'a', label: 'Free' },
          { value: 'b', label: 'Pro' },
        ]}
      />
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => box.querySelector('label span[aria-hidden]'));
    expectMirrored(canvasElement, (box) => box.querySelectorAll('label')[1]);
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

// The dot inside the circle of a radio.
const dotOf = (radio: HTMLElement) => radio.nextElementSibling!.firstElementChild!;
const shown = (dot: Element) => {
  const style = getComputedStyle(dot);
  return { opacity: style.opacity, scale: style.scale };
};
const REST = { opacity: '1', scale: 'none' };
const HALF = { opacity: '0', scale: '0.5' };

const MotionRadios = () => {
  const [value, setValue] = useState('a');
  return (
    <RadioGroup
      legend="Plan"
      value={value}
      onChange={setValue}
      options={[
        { value: 'a', label: 'Starter' },
        { value: 'b', label: 'Team' },
        { value: 'c', label: 'Business' },
      ]}
    />
  );
};

/** The dot grows from half its size as it fades in, 120 ms, and shrinks back as it fades out. */
export const DotGrowsIn: Story = {
  tags: ['!autodocs'],
  parameters: { settleMotion: false },
  render: () => <MotionRadios />,
};

/** At rest the dot of the picked radio is full size and opaque, and the others have none showing. */
export const DotIsAtRest: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <MotionRadios />,
  play: async ({ canvas }) => {
    const [a, b] = ['Starter', 'Team'].map((name) => canvas.getByRole('radio', { name }));
    await expect(shown(dotOf(a!))).toEqual(REST);
    await expect(shown(dotOf(b!))).toEqual(HALF);
    await userEvent.click(b!);
    await expect(shown(dotOf(b!))).toEqual(REST);
    await expect(shown(dotOf(a!))).toEqual(HALF);
  },
};

/** At its real speed the dot moves over the fast duration, and ends at rest. */
export const DotMovesOnTheFastToken: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <MotionRadios />,
  play: async ({ canvas }) => {
    const [a, b] = ['Starter', 'Team'].map((name) => canvas.getByRole('radio', { name }));
    await expect(transitionMs(dotOf(b!))).toBe(tokenMs('--cosmos-motion-fast'));
    await userEvent.click(b!);
    await expect(isFading(dotOf(b!))).toBe(true);
    await expect(isFading(dotOf(a!))).toBe(true);
    await waitFor(() => expect(shown(dotOf(b!))).toEqual(REST));
    await waitFor(() => expect(shown(dotOf(a!))).toEqual(HALF));
  },
};

/** With the reduced setting the dot is there as the radio is picked: nothing plays. */
export const DotSkipsMotionWhenReduced: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  render: () => <MotionRadios />,
  play: async ({ canvas }) => {
    const b = canvas.getByRole('radio', { name: 'Team' });
    await userEvent.click(b);
    await expect(transitionMs(dotOf(b))).toBe(0);
    await expect(isFading(dotOf(b))).toBe(false);
    await expect(shown(dotOf(b))).toEqual(REST);
  },
};
