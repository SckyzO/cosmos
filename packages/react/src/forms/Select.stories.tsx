import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState, type ComponentProps } from 'react';
import { BookOpen, Globe, StickyNote, Wrench } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  bothDirections,
  endOffset,
  expectBorderToken,
  expectFocusBorder,
  expectMirrored,
  expectRefFocuses,
  expectSuccessBorder,
  expectTextContrast,
  inEachTheme,
  startOffset,
} from '../storybook-helpers';
import { FormRow } from './FormRow';
import { Select } from './Select';

const meta = {
  title: 'Forms/Select',
  component: Select,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { options: [], onChange: () => {} },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

const REGIONS = [
  { value: 'eu-west-1', label: 'eu-west-1' },
  { value: 'eu-west-3', label: 'eu-west-3' },
  { value: 'us-east-1', label: 'us-east-1' },
  { value: 'ap-south-1', label: 'ap-south-1', disabled: true },
];

export const Default: Story = {
  args: { label: 'Region', options: REGIONS, defaultValue: 'eu-west-1' },
};

export const WithDescription: Story = {
  args: {
    label: 'Region',
    options: REGIONS,
    defaultValue: 'eu-west-1',
    description: 'Where to deploy the agent.',
  },
};

export const WithError: Story = {
  args: {
    label: 'Region',
    options: REGIONS,
    defaultValue: 'eu-west-1',
    error: 'Region not available in your plan.',
  },
};

const INTERVALS = [
  { value: '15', label: '15s' },
  { value: '30', label: '30s' },
  { value: '60', label: '1m' },
  { value: '300', label: '5m' },
];

/** A disabled, empty first option that shows while nothing is picked. */
export const Placeholder: Story = {
  args: { label: 'Region', options: REGIONS, placeholder: 'Choose a region' },
};

/**
 * `fullWidth={false}`: as wide as the widest option instead of the parent, for a
 * Select next to other controls (a FormRow, a toolbar).
 */
export const Inline: Story = {
  args: { label: 'Interval', options: INTERVALS, defaultValue: '30', fullWidth: false },
};

/** Owns the value: `onChange` gets the native event, the value is `event.target.value`. */
export const Controlled: Story = {
  render: () => {
    const [v, setV] = useState('30');
    return (
      <div>
        <Select
          label="Interval"
          options={INTERVALS}
          value={v}
          onChange={(e) => setV(e.target.value)}
          fullWidth={false}
        />
        <p className="mt-3 text-xs text-[var(--color-text-muted)]">
          Current: <code>{v}</code>
        </p>
      </div>
    );
  },
};

export const ControlledChecks: Story = {
  ...Controlled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Interval' });
    await userEvent.selectOptions(select, '60');
    await expect(select).toHaveValue('60');
    await expect(canvas.getByText('60')).toBeInTheDocument();
  },
};

export const ChangingFiresOnChange: Story = {
  tags: ['!dev'],
  args: { label: 'Region', options: REGIONS, defaultValue: 'eu-west-1', onChange: fn() },
  play: async ({ args, canvas }) => {
    const select = canvas.getByLabelText('Region');
    await userEvent.selectOptions(select, 'us-east-1');
    await expect(args.onChange).toHaveBeenCalled();
  },
};

// In the dark themes `dark:border-*` used to win over `focus:border-*` (#151).
export const FocusShowsAccentBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Region', options: REGIONS },
  play: async ({ canvas }) => {
    await expectFocusBorder(canvas.getByRole('combobox'));
  },
};

export const ErrorFocusShowsRedBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Region', options: REGIONS, error: 'Region not available.' },
  play: async ({ canvas }) => {
    await expectFocusBorder(canvas.getByRole('combobox'), { token: '--color-red-500' });
  },
};

// red-500 error text fell under 4.5:1 (#151).
export const ErrorTextContrastInLight: Story = {
  ...WithError,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  play: async ({ canvas }) => {
    expectTextContrast(canvas.getByText('Region not available in your plan.'));
  },
};

export const ErrorIsLinkedAsDescription: Story = {
  tags: ['!dev'],
  args: { label: 'Region', options: REGIONS, error: 'Region not available in your plan.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Region' });
    await expect(field).toHaveAccessibleDescription('Region not available in your plan.');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  },
};

export const DescriptionIsLinked: Story = {
  tags: ['!dev'],
  args: { label: 'Region', options: REGIONS, description: 'Where to deploy the agent.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Region' });
    await expect(field).toHaveAccessibleDescription('Where to deploy the agent.');
    await expect(field).not.toHaveAttribute('aria-invalid');
  },
};

/** Like any native field, `onChange` gets the change event of the `<select>`, not the value. */
export const OnChangeGetsTheNativeEvent: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Region', options: REGIONS, defaultValue: 'eu-west-1', onChange: fn() },
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Region' });
    await userEvent.selectOptions(select, 'us-east-1');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    const [event] = (args.onChange as ReturnType<typeof fn>).mock.calls[0] as [
      { type: string; target: HTMLSelectElement },
    ];
    await expect(event.type).toBe('change');
    await expect(event.target).toBe(select);
    await expect(event.target.value).toBe('us-east-1');
  },
};

/** With `defaultValue` the DOM owns the value: no `value` prop, yet picking sticks. */
export const DefaultValueIsUncontrolled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Region', options: REGIONS, defaultValue: 'eu-west-3' },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Region' });
    await expect(select).toHaveValue('eu-west-3');
    await userEvent.selectOptions(select, 'us-east-1');
    await expect(select).toHaveValue('us-east-1');
  },
};

/** The placeholder is the selected option at first, but cannot be picked back. */
export const PlaceholderShowsUntilAnOptionIsPicked: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Region', options: REGIONS, placeholder: 'Choose a region' },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Region' });
    await expect(select).toHaveValue('');
    await expect(select).toHaveDisplayValue('Choose a region');
    await expect(canvas.getByRole('option', { name: 'Choose a region' })).toBeDisabled();
    await userEvent.selectOptions(select, 'eu-west-3');
    await expect(select).toHaveDisplayValue('eu-west-3');
  },
};

/** A controlled Select shows the placeholder while its value is empty. */
export const PlaceholderShowsForAnEmptyControlledValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Region', options: REGIONS, placeholder: 'Choose a region', value: '' },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Region' });
    await expect(select).toHaveDisplayValue('Choose a region');
  },
};

/** An explicit `defaultValue` wins over the placeholder. */
export const PlaceholderYieldsToDefaultValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Region',
    options: REGIONS,
    placeholder: 'Choose a region',
    defaultValue: 'eu-west-3',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Region' })).toHaveDisplayValue('eu-west-3');
  },
};

/** In a FormRow, a Select without a `label` is named and described by the row. */
export const FormRowNamesAndDescribesIt: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <FormRow label="Default interval" description="Time between refreshes">
      <Select options={INTERVALS} defaultValue="30" fullWidth={false} />
    </FormRow>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Default interval' });
    await expect(field).toHaveAccessibleDescription('Time between refreshes');
    await expect(field).toHaveAttribute('aria-labelledby', canvas.getByText('Default interval').id);
  },
};

/**
 * Its own label names it, and its own error comes first in the description,
 * before the row's.
 */
export const FormRowKeepsTheOwnLabelAndError: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <FormRow label="Row label" description="Row description">
      <Select
        label="Region"
        options={REGIONS}
        defaultValue="eu-west-1"
        error="Region not available."
        fullWidth={false}
      />
    </FormRow>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Region' });
    await expect(field).not.toHaveAttribute('aria-labelledby');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription('Region not available. Row description');
    const [errorId] = (field.getAttribute('aria-describedby') ?? '').split(' ');
    await expect(canvas.getByText('Region not available.')).toHaveAttribute('id', errorId);
  },
};

/** An explicit `aria-label` names it instead of the row, and the row still describes it. */
export const ExplicitAriaLabelWinsOverTheRow: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <FormRow label="Row label" description="Row description">
      <Select options={INTERVALS} defaultValue="30" aria-label="Interval" fullWidth={false} />
    </FormRow>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Interval' });
    await expect(field).not.toHaveAttribute('aria-labelledby');
    await expect(field).toHaveAccessibleDescription('Row description');
  },
};

/** An `aria-describedby` passed in is read after the select's own description. */
export const ExplicitDescribedByFollowsTheDescription: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      <Select
        label="Region"
        options={REGIONS}
        description="Where to deploy the agent."
        aria-describedby="extra"
      />
      <p id="extra">Billed per region.</p>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Region' })).toHaveAccessibleDescription(
      'Where to deploy the agent. Billed per region.'
    );
  },
};

/** Default: fills its parent. `fullWidth={false}`: as wide as its options. */
export const FullWidthControlsTheLayout: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-96" data-testid="parent">
      <Select label="Full" options={INTERVALS} />
      <Select label="Inline" options={INTERVALS} fullWidth={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const parent = canvas.getByTestId('parent').getBoundingClientRect().width;
    const full = canvas.getByRole('combobox', { name: 'Full' }).getBoundingClientRect().width;
    const inline = canvas.getByRole('combobox', { name: 'Inline' }).getBoundingClientRect().width;
    await expect(full).toBeCloseTo(parent, 0);
    await expect(inline).toBeLessThan(parent / 2);
  },
};

const selectRef = createRef<HTMLSelectElement>();

/** The ref gets the native `<select>`, and focusing through it works. */
export const ForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Select ref={selectRef} options={INTERVALS} defaultValue="30" aria-label="Interval" />
  ),
  play: async ({ canvas }) => {
    await expectRefFocuses(selectRef, canvas.getByRole('combobox', { name: 'Interval' }));
  },
};

// ── Success (#405) ───────────────────────────────────────────────────────────

/**
 * `success` is the message under the field once its choice is valid: a green border and message,
 * and a check icon beside the chevron. `error` wins when both are set.
 */
export const WithSuccess: Story = {
  args: {
    label: 'Region',
    options: REGIONS,
    defaultValue: 'eu-west-3',
    success: 'Available in your plan.',
  },
};

export const SuccessIsLinkedAndAnnounced: Story = {
  ...WithSuccess,
  tags: ['!dev'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Region' });
    const message = canvas.getByText('Available in your plan.');
    await expect(field).toHaveAccessibleDescription('Available in your plan.');
    await expect(field.getAttribute('aria-describedby')).toBe(message.id);
    await expect(message.closest('[aria-live]')).toHaveAttribute('aria-live', 'polite');
    // A valid choice is not an invalid one: nothing marks the field as such.
    await expect(field).not.toHaveAttribute('aria-invalid');
  },
};

export const ErrorWinsOverSuccess: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  args: {
    label: 'Region',
    options: REGIONS,
    defaultValue: 'eu-west-3',
    error: 'Region not available in your plan.',
    success: 'Available in your plan.',
  },
  play: async ({ canvas, canvasElement }) => {
    const field = canvas.getByRole('combobox', { name: 'Region' });
    await expect(field).toHaveAccessibleDescription('Region not available in your plan.');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.queryByText('Available in your plan.')).toBeNull();
    await expect(canvas.getByText('Region not available in your plan.')).not.toHaveAttribute(
      'aria-live'
    );
    // The border stays red, and only the chevron is drawn.
    expectBorderToken(field, '--color-red-400');
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(1);
  },
};

export const SuccessColorsInEveryTheme: Story = {
  ...WithSuccess,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Region' });
    const message = canvas.getByText('Available in your plan.');
    expectSuccessBorder(field);
    inEachTheme(() => expectTextContrast(message));
  },
};

export const SuccessFocusShowsAccentBorderInDark: Story = {
  ...WithSuccess,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  play: async ({ canvas }) => {
    await expectFocusBorder(canvas.getByRole('combobox', { name: 'Region' }));
  },
};

/** In each size the check clears the chevron, and the selected text clears the check. */
export const SuccessIconSitsBesideTheChevron: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Select
          key={size}
          size={size}
          aria-label={size}
          options={REGIONS}
          defaultValue="eu-west-3"
          success="Available."
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of ['sm', 'md', 'lg']) {
      const select = canvas.getByRole('combobox', { name: size });
      // The check is drawn first, the chevron after it.
      const [check, chevron] = Array.from(select.parentElement!.querySelectorAll('svg'));
      await expect(check).toHaveAttribute('aria-hidden', 'true');
      const c = check.getBoundingClientRect();
      const v = chevron.getBoundingClientRect();
      await expect(
        startOffset(chevron, select) - startOffset(check, select) - c.width,
        `${size}: gap between the icons`
      ).toBeCloseTo(6, 0);
      await expect(c.top + c.height / 2, `${size}: vertical centre`).toBeCloseTo(
        v.top + v.height / 2,
        0
      );
      const pad = parseFloat(getComputedStyle(select).paddingInlineEnd);
      await expect(pad, `${size}: the text clears the check`).toBeGreaterThanOrEqual(
        endOffset(check, select) + c.width
      );
    }
  },
};

/** Without `success` the field is what it was: neutral border, the chevron alone, no live region. */
export const NoSuccessKeepsTheNeutralLook: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  args: {
    label: 'Region',
    options: REGIONS,
    defaultValue: 'eu-west-1',
    description: 'Where to deploy the agent.',
  },
  play: async ({ canvas, canvasElement }) => {
    const field = canvas.getByRole('combobox', { name: 'Region' });
    expectBorderToken(field, '--color-gray-200');
    await expect(canvasElement.querySelectorAll('svg')).toHaveLength(1);
    await expect(parseFloat(getComputedStyle(field).paddingInlineEnd)).toBe(36);
    await expect(canvas.getByText('Where to deploy the agent.')).not.toHaveAttribute('aria-live');
  },
};

// ── The open list ───────────────────────────────────────────────────────────

/** `select` as the browser draws it when it can restyle its list, or as it always does. */
const canStyleTheList = () => CSS.supports('appearance', 'base-select');

/**
 * Where the browser can draw the open list from CSS, it takes the look of the field listboxes: the
 * panel of the field itself (its surface, a border, rounded corners, a shadow), rows of
 * `py-row-8 px-3`, a check mark on the picked row only. The closed control keeps one chevron, ours,
 * and its text centred. Elsewhere the select stays native: `appearance: none`, no restyled list.
 * The list is read through the computed style of its pseudo-elements, since a script cannot open
 * it without a click from a person.
 */
export const OpenListTakesTheListboxLook: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Region', options: REGIONS, defaultValue: 'eu-west-3' },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Region' }) as HTMLSelectElement;
    const field = getComputedStyle(select);
    if (!canStyleTheList()) {
      await expect(field.appearance).toBe('none');
      return;
    }
    await expect(field.appearance).toBe('base-select');
    await expect(field.alignItems).toBe('center');
    // Our chevron is the only one.
    await expect(getComputedStyle(select, '::picker-icon').display).toBe('none');
    await expect(select.getBoundingClientRect().height).toBe(36);

    // A row is a `py-row-8 px-3` (the token a Combobox row takes), and a gap before its check.
    const probe = document.createElement('div');
    probe.className = 'py-row-8 px-3';
    document.body.append(probe);
    const row = getComputedStyle(probe);
    const [picked, other] = [select.options[1]!, select.options[0]!];
    for (const option of [picked, other]) {
      const style = getComputedStyle(option);
      await expect(style.paddingTop).toBe(row.paddingTop);
      await expect(style.paddingBottom).toBe(row.paddingBottom);
      await expect(style.paddingLeft).toBe(row.paddingLeft);
      await expect(style.paddingRight).toBe(row.paddingRight);
    }
    probe.remove();

    // The mark is on the picked row only.
    await expect(getComputedStyle(picked, '::checkmark').display).not.toBe('none');
    await expect(getComputedStyle(other, '::checkmark').display).toBe('none');

    // The panel is the field's own surface, in every theme, with a border and rounded corners.
    inEachTheme(() => {
      const panel = getComputedStyle(select, '::picker(select)');
      expect(panel.backgroundColor, 'panel surface').toBe(getComputedStyle(select).backgroundColor);
      expect(panel.borderTopWidth).toBe('1px');
      expect(panel.borderTopColor, 'panel border').toBe(getComputedStyle(select).borderTopColor);
      expect(parseFloat(panel.borderTopLeftRadius)).toBeGreaterThan(0);
      expect(panel.boxShadow).not.toBe('none');
    });
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The chevron, and the check beside it, sit on the end edge, and the text clears them. */
export const IconsSitOnTheEndEdgeInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <Select label="Region" options={REGIONS} defaultValue="eu-west-1" success="Available." />
    )),
  play: ({ canvasElement }) => {
    for (const nth of [0, 1]) {
      expectMirrored(canvasElement, (box) => box.querySelectorAll('select ~ svg')[nth]);
    }
    expectMirrored(canvasElement, (box) => box.querySelector('select'));
  },
};

// ── Icons (#752) ─────────────────────────────────────────────────────────────

// Each icon says which it is, so a check can tell them apart.
const NoteIcon = (props: ComponentProps<typeof StickyNote>) => (
  <StickyNote data-icon="note" {...props} />
);
const LogbookIcon = (props: ComponentProps<typeof BookOpen>) => (
  <BookOpen data-icon="logbook" {...props} />
);
const WrenchIcon = (props: ComponentProps<typeof Wrench>) => (
  <Wrench data-icon="maintenance" {...props} />
);
const GlobeIcon = (props: ComponentProps<typeof Globe>) => <Globe data-icon="globe" {...props} />;

const KINDS = [
  { value: 'note', label: 'Note', icon: NoteIcon },
  { value: 'logbook', label: 'Logbook entry', icon: LogbookIcon },
  { value: 'maintenance', label: 'Maintenance', icon: WrenchIcon },
  { value: 'other', label: 'Other' },
];

// An option with an icon holds it in its markup, so `selectOptions` picks it by its value: it
// matches the text it is given against the option's `innerHTML`.

/** The icon in front of the closed field. */
const fieldIcon = (select: HTMLElement) => {
  const before = select.previousElementSibling;
  return before?.tagName.toLowerCase() === 'svg' ? before : null;
};

/**
 * `icon` draws an icon at the start of the field, as Input does. An option's own `icon` takes its
 * place while that option is picked, and is drawn in its row of the open list where the browser
 * can draw that list itself (`appearance: base-select`).
 */
export const WithIcons: Story = {
  render: () => (
    <div className="max-w-xs space-y-4">
      <Select label="Kind" options={KINDS} defaultValue="logbook" icon={GlobeIcon} />
      <Select label="Region" options={REGIONS} defaultValue="eu-west-1" icon={GlobeIcon} />
    </div>
  ),
};

/**
 * The icon sits at the start edge and the text clears it, as in Input. The closed field shows the
 * picked option's icon, the field's own `icon` for an option without one, and follows the pick.
 */
export const IconChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <div className="max-w-xs space-y-4">
      <Select
        label="Kind"
        options={KINDS}
        defaultValue="logbook"
        icon={GlobeIcon}
        onChange={args.onChange}
      />
      <Select label="Plain" options={KINDS.slice(3)} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const kind = canvas.getByRole('combobox', { name: 'Kind' });
    const icon = fieldIcon(kind);
    await expect(icon).not.toBeNull();
    await expect(icon).toHaveAttribute('data-icon', 'logbook');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(parseFloat(getComputedStyle(kind).paddingInlineStart)).toBe(36);
    await expect(startOffset(icon!, kind)).toBeCloseTo(12, 0);

    await userEvent.selectOptions(kind, 'maintenance');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'maintenance');
    await userEvent.selectOptions(kind, 'other');
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'globe');

    // Each row holds its icon, hidden from the name, which stays the label.
    const note = within(kind).getByRole('option', { name: 'Note' });
    await expect(note.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(
      within(kind).getByRole('option', { name: 'Other' }).querySelector('svg')
    ).toBeNull();

    // Without any icon the field keeps its padding and draws none.
    const plain = canvas.getByRole('combobox', { name: 'Plain' });
    await expect(fieldIcon(plain)).toBeNull();
    await expect(parseFloat(getComputedStyle(plain).paddingInlineStart)).toBe(12);
  },
};

/** Controlled, the icon follows `value`. */
export const IconFollowsAControlledValue: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [kind, setKind] = useState('note');
    return (
      <div className="max-w-xs space-y-2">
        <Select
          label="Kind"
          options={KINDS}
          value={kind}
          onChange={(event) => setKind(event.target.value)}
        />
        <button type="button" onClick={() => setKind('maintenance')}>
          Maintenance
        </button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const kind = canvas.getByRole('combobox', { name: 'Kind' });
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'note');
    await userEvent.selectOptions(kind, 'logbook');
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'logbook');
    await userEvent.click(canvas.getByRole('button', { name: 'Maintenance' }));
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'maintenance');
  },
};

/** Uncontrolled in a form, a reset brings back the default option and its icon. */
export const IconFollowsAFormReset: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <form className="max-w-xs space-y-2">
      <Select label="Kind" name="kind" options={KINDS} defaultValue="note" />
      <button type="reset">Reset</button>
    </form>
  ),
  play: async ({ canvas }) => {
    const kind = canvas.getByRole('combobox', { name: 'Kind' });
    await userEvent.selectOptions(kind, 'maintenance');
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'maintenance');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(kind).toHaveValue('note');
    await waitFor(() => expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'note'));
  },
};

/** Without a default, the closed field shows the first option the browser picks, and its icon. */
export const IconOfTheFirstOptionWithoutADefault: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Select label="Kind" options={[{ ...KINDS[0]!, disabled: true }, ...KINDS.slice(1)]} />
  ),
  play: async ({ canvas }) => {
    const kind = canvas.getByRole('combobox', { name: 'Kind' });
    await expect(kind).toHaveValue('logbook');
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'logbook');
  },
};

/** The icon sits on the start edge in right to left too. */
export const IconSitsOnTheStartEdgeInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <Select label="Kind" options={KINDS} defaultValue="note" icon={GlobeIcon} />
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => box.querySelector('select')?.previousElementSibling);
  },
};

/** Uncontrolled, when the picked option leaves the list, the icon follows the browser's new pick. */
export const IconFollowsTheOptionsList: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [kinds, setKinds] = useState(KINDS);
    return (
      <div className="max-w-xs space-y-2">
        <Select label="Kind" options={kinds} defaultValue="note" />
        <button type="button" onClick={() => setKinds(KINDS.slice(1))}>
          Drop notes
        </button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const kind = canvas.getByRole('combobox', { name: 'Kind' });
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'note');
    await userEvent.click(canvas.getByRole('button', { name: 'Drop notes' }));
    await expect(kind).toHaveValue('logbook');
    await expect(fieldIcon(kind)).toHaveAttribute('data-icon', 'logbook');
  },
};

/** A callback ref gets the select once, and keeps it through the renders a pick causes. */
export const CallbackRefStaysAttached: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ref: fn() },
  render: (args) => {
    const [, setPicks] = useState(0);
    return (
      <Select
        ref={args.ref}
        label="Kind"
        options={KINDS}
        defaultValue="note"
        onChange={() => setPicks((n) => n + 1)}
      />
    );
  },
  play: async ({ args, canvas }) => {
    const kind = canvas.getByRole('combobox', { name: 'Kind' });
    await userEvent.selectOptions(kind, 'logbook');
    await userEvent.selectOptions(kind, 'other');
    await expect(args.ref).toHaveBeenCalledTimes(1);
    await expect(args.ref).toHaveBeenCalledWith(kind);
  },
};
