import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { Filter, LayoutDashboard, LayoutGrid, List, Map } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  endOffset,
  expectFocusRing,
  expectNoHorizontalOverflow,
  expectRefFocuses,
  keyToEnd,
  keyToStart,
  mobileViewport,
  startOffset,
} from '../storybook-helpers';
import { indicatorGap, indicatorOf, isSliding, tokenMs, transitionMs } from '../storybook-motion';
import { SegmentedControl } from './SegmentedControl';

const meta = {
  title: 'Forms/Segmented Control',
  component: SegmentedControl,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { options: [], value: '', onChange: () => {} },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

const VIEWS = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
  { value: 'map', label: 'Map' },
] as const;

const VIEWS_WITH_ICONS = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'list', label: 'List', icon: List },
  { value: 'map', label: 'Map', icon: Map },
] as const;

export const TextOnly: Story = {
  args: { options: VIEWS as unknown as never, value: 'list' },
};

export const TextAndIcon: Story = {
  args: { options: VIEWS_WITH_ICONS as unknown as never, value: 'overview' },
};

export const Controlled: Story = {
  render: () => {
    const [v, setV] = useState<'list' | 'grid' | 'map'>('list');
    return (
      <div>
        <SegmentedControl options={VIEWS as unknown as never} value={v} onChange={setV} />
        <p className="mt-3 text-xs text-[var(--color-text-muted)]">
          Selected: <code>{v}</code>
        </p>
      </div>
    );
  },
};

export const ClickFiresOnChange: Story = {
  tags: ['!dev'],
  args: { options: VIEWS as unknown as never, value: 'list', onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Grid' }));
    await expect(args.onChange).toHaveBeenCalledWith('grid');
  },
};

export const SelectedSegmentIsChecked: Story = {
  tags: ['!dev'],
  args: { options: VIEWS as unknown as never, value: 'grid', 'aria-label': 'View' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'View' })).toBeInTheDocument();
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveAttribute(
      'tabindex',
      '0'
    );
    await expect(canvas.getByRole('radio', { name: 'List', checked: false })).toHaveAttribute(
      'tabindex',
      '-1'
    );
  },
};

const ControlledView = () => {
  const [v, setV] = useState<'list' | 'grid' | 'map'>('list');
  return (
    <SegmentedControl
      aria-label="View"
      options={VIEWS as unknown as never}
      value={v}
      onChange={setV}
    />
  );
};

export const ArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ControlledView />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'List' })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveFocus();
    await userEvent.keyboard(`{${keyToStart()}}{${keyToStart()}}`);
    await expect(canvas.getByRole('radio', { name: 'Map', checked: true })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('radio', { name: 'List', checked: true })).toHaveFocus();
  },
};

// Browser shortcuts such as Alt+ArrowLeft (back) must reach the browser.
export const ModifiedArrowKeysAreIgnored: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ControlledView />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}{Control>}{ArrowRight}{/Control}');
    await expect(canvas.getByRole('radio', { name: 'List', checked: true })).toHaveFocus();
  },
};

const tabStopRef = createRef<HTMLButtonElement>();

/**
 * The ref gets the segment the group's Tab stop is on, the first one while none
 * is selected, and it follows the selection.
 */
export const ForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [v, setV] = useState('');
    return (
      <SegmentedControl<string>
        ref={tabStopRef}
        options={[...VIEWS]}
        value={v}
        onChange={setV}
        aria-label="View"
      />
    );
  },
  play: async ({ canvas }) => {
    await expectRefFocuses(tabStopRef, canvas.getByRole('radio', { name: 'List' }));
    await userEvent.click(canvas.getByRole('radio', { name: 'Map' }));
    await expectRefFocuses(tabStopRef, canvas.getByRole('radio', { name: 'Map' }));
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
      <SegmentedControl<string>
        aria-label="Uncontrolled"
        options={[...VIEWS]}
        defaultValue="grid"
        onChange={args.onChange}
      />
      <SegmentedControl<string>
        aria-label="Controlled"
        options={[...VIEWS]}
        value="list"
        onChange={args.onChange}
      />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const own = within(canvas.getByRole('radiogroup', { name: 'Uncontrolled' }));
    await expect(own.getByRole('radio', { name: 'Grid' })).toBeChecked();
    await userEvent.click(own.getByRole('radio', { name: 'Map' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('map');
    await expect(own.getByRole('radio', { name: 'Map' })).toBeChecked();

    const held = within(canvas.getByRole('radiogroup', { name: 'Controlled' }));
    await userEvent.click(held.getByRole('radio', { name: 'Grid' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('grid');
    await expect(held.getByRole('radio', { name: 'List' })).toBeChecked();
  },
};

// Roving tabindex puts focus on the checked segment, which is filled with the accent:
// its ring is white and inside. Any other segment gets the accent ring.

export const FocusShowsWhiteRingOnCheckedSegmentInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { options: VIEWS as unknown as never, value: 'list' },
  play: async ({ canvas }) => {
    await expectFocusRing(canvas.getByRole('radio', { name: 'List' }), {
      token: '--color-white',
      inset: true,
      halo: false,
    });
  },
};

export const FocusShowsWhiteRingOnCheckedSegmentInLight: Story = {
  ...FocusShowsWhiteRingOnCheckedSegmentInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
};

export const FocusShowsAccentRingOnOtherSegmentInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { options: VIEWS as unknown as never, value: 'list' },
  play: async ({ canvas }) => {
    // Tab first, so the keyboard is the last input and :focus-visible matches.
    await userEvent.tab();
    const grid = canvas.getByRole('radio', { name: 'Grid' });
    grid.focus();
    await expectFocusRing(grid, { inset: true });
  },
};

// ── Pills (merged from FilterPills, #298) ────────────────────────────────────

const SEVERITY = [
  { value: 'all', label: 'All' },
  { value: 'crit', label: 'CRIT' },
  { value: 'warn', label: 'WARN' },
  { value: 'ok', label: 'OK' },
];

export const Pills: Story = {
  args: { options: SEVERITY, value: 'all', appearance: 'pills' },
};

export const PillsWithGroupIcon: Story = {
  args: { options: SEVERITY, value: 'all', appearance: 'pills', icon: Filter },
};

export const PillsFullWidth: Story = {
  parameters: { layout: 'padded' },
  args: { options: SEVERITY, value: 'all', appearance: 'pills', icon: Filter, fullWidth: true },
};

export const Sizes: Story = {
  render: () => (
    <div className="space-y-3">
      <SegmentedControl<string> options={[...VIEWS]} value="list" size="sm" />
      <SegmentedControl<string> options={[...VIEWS]} value="list" />
      <div>
        <SegmentedControl<string> options={SEVERITY} value="all" appearance="pills" size="sm" />
      </div>
      <div>
        <SegmentedControl<string> options={SEVERITY} value="all" appearance="pills" />
      </div>
    </div>
  ),
};

const ControlledSeverity = () => {
  const [v, setV] = useState('all');
  return (
    <SegmentedControl
      aria-label="Severity"
      appearance="pills"
      options={SEVERITY}
      value={v}
      onChange={setV}
    />
  );
};

export const PillsArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ControlledSeverity />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'All' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'CRIT', checked: true })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('radio', { name: 'OK', checked: true })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'All', checked: true })).toHaveFocus();
  },
};

export const PillsSelectedHasAccentBackground: Story = {
  tags: ['!dev', '!autodocs'],
  args: { options: SEVERITY, value: 'warn', appearance: 'pills', 'aria-label': 'Severity' },
  play: async ({ canvas }) => {
    const selected = getComputedStyle(canvas.getByRole('radio', { name: 'WARN' }));
    const other = getComputedStyle(canvas.getByRole('radio', { name: 'All' }));
    // The accent fill is the marker's, behind the selected pill.
    const fill = getComputedStyle(
      indicatorOf(canvas.getByRole('radiogroup', { name: 'Severity' }))
    );
    const probe = document.createElement('span');
    probe.className = 'bg-brand-500 text-white';
    document.body.append(probe);
    const accent = getComputedStyle(probe);
    await expect(fill.backgroundColor).toBe(accent.backgroundColor);
    await expect(selected.color).toBe(accent.color);
    probe.remove();
    await expect(other.backgroundColor).not.toBe(fill.backgroundColor);
    await expect(other.color).not.toBe(selected.color);
  },
};

export const FullWidthFillsItsContainer: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="box" style={{ width: 480 }}>
      <SegmentedControl<string>
        aria-label="Severity"
        appearance="pills"
        options={SEVERITY}
        value="all"
        fullWidth
      />
      <div className="mt-3">
        <SegmentedControl<string> aria-label="Shrunk" options={SEVERITY} value="all" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box').getBoundingClientRect().width;
    const full = canvas.getByRole('radiogroup', { name: 'Severity' }).getBoundingClientRect().width;
    const shrunk = canvas.getByRole('radiogroup', { name: 'Shrunk' }).getBoundingClientRect().width;
    await expect(full).toBe(box);
    await expect(shrunk).toBeLessThan(box);
  },
};

// ── Badges ───────────────────────────────────────────────────────────────────

const STATUS_COUNTS = [
  { value: 'all', label: 'All', badge: 128 },
  { value: 'active', label: 'Active', badge: 4 },
  { value: 'archived', label: 'Archived', badge: 32 },
] as const;

export const WithBadges: Story = {
  args: {
    options: STATUS_COUNTS as unknown as never,
    value: 'all',
    'aria-label': 'Status',
  },
};

export const PillsWithBadges: Story = {
  args: {
    options: STATUS_COUNTS as unknown as never,
    value: 'all',
    appearance: 'pills',
    'aria-label': 'Status',
  },
};

/** The count is part of the radio's accessible name, on a segment and on a pill. */
export const BadgeIsPartOfTheName: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-3">
      <SegmentedControl<string>
        aria-label="Status"
        options={[...STATUS_COUNTS]}
        defaultValue="all"
      />
      <div>
        <SegmentedControl<string>
          aria-label="Status, pills"
          appearance="pills"
          options={[...STATUS_COUNTS]}
          defaultValue="all"
        />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const group of ['Status', 'Status, pills']) {
      const radios = within(canvas.getByRole('radiogroup', { name: group }));
      await expect(radios.getByRole('radio', { name: 'All 128', checked: true })).toBeVisible();
      await expect(radios.getByRole('radio', { name: 'Active 4' })).toBeVisible();
      await expect(radios.getByRole('radio', { name: 'Archived 32' })).toBeVisible();
    }
  },
};

/** The pill of the active segment is a veil over the accent; the others sit on a gray tint. */
export const BadgeOfTheActiveSegmentIsTinted: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    options: STATUS_COUNTS as unknown as never,
    value: 'active',
    'aria-label': 'Status',
  },
  play: async ({ canvas }) => {
    const badge = (name: string) =>
      canvas.getByRole('radio', { name }).querySelector('span') as HTMLElement;
    await expect(getComputedStyle(badge('Active 4')).color).toBe(
      getComputedStyle(canvas.getByRole('radio', { name: 'Active 4' })).color
    );
    await expect(getComputedStyle(badge('Active 4')).backgroundColor).not.toBe(
      getComputedStyle(badge('All 128')).backgroundColor
    );
    await expect(getComputedStyle(badge('All 128')).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * In right to left the first segment is on the right and ArrowLeft moves to the next one; Up and
 * Down do not change.
 */
export const ArrowKeysFollowTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div dir="rtl">
      <ControlledView />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'View' });
    const [list, grid] = ['List', 'Grid'].map((name) => canvas.getByRole('radio', { name }));
    await expect(startOffset(list!, group)).toBeLessThan(startOffset(grid!, group));
    await userEvent.tab();
    await expect(list).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'List', checked: true })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveFocus();
  },
};

// ── Icon only ────────────────────────────────────────────────────────────────

const LAYOUTS = [
  { value: 'grid', label: 'Grid', icon: LayoutGrid },
  { value: 'list', label: 'List', icon: List },
] as const;

/** A grid / list switch: each segment is its icon, the label is its name and its tooltip. */
export const IconOnly: Story = {
  args: {
    options: LAYOUTS as unknown as never,
    value: 'grid',
    iconOnly: true,
    'aria-label': 'Layout',
  },
};

export const IconOnlyPills: Story = {
  args: { ...IconOnly.args, appearance: 'pills' },
};

export const IconOnlySizes: Story = {
  render: () => (
    <div className="space-y-3">
      <SegmentedControl<string> options={[...LAYOUTS]} value="grid" iconOnly size="sm" />
      <SegmentedControl<string> options={[...LAYOUTS]} value="grid" iconOnly />
      <div>
        <SegmentedControl<string>
          options={[...LAYOUTS]}
          value="grid"
          iconOnly
          appearance="pills"
          size="sm"
        />
      </div>
      <div>
        <SegmentedControl<string> options={[...LAYOUTS]} value="grid" iconOnly appearance="pills" />
      </div>
    </div>
  ),
};

const ControlledLayout = () => {
  const [v, setV] = useState<'grid' | 'list'>('grid');
  return (
    <SegmentedControl
      aria-label="Layout"
      iconOnly
      options={LAYOUTS as unknown as never}
      value={v}
      onChange={setV}
    />
  );
};

export const IconOnlyChecks: Story = {
  ...IconOnly,
  tags: ['!dev', '!autodocs'],
  // The label names the radio, the segment holds the icon and no text, and the label shows as a
  // tooltip on hover and on keyboard focus.
  play: async ({ canvas }) => {
    const page = within(document.body);
    const grid = canvas.getByRole('radio', { name: 'Grid', checked: true });
    const list = canvas.getByRole('radio', { name: 'List', checked: false });
    for (const radio of [grid, list]) {
      await expect(radio.textContent).toBe('');
      await expect(radio.querySelector('svg')).not.toBeNull();
    }

    await userEvent.hover(list);
    const tip = await page.findByRole('tooltip', { name: 'List' });
    await waitFor(() => expect(tip).toBeVisible());
    // The label is the name and nothing else: the tooltip is not read a second time as a description.
    await expect(list).toHaveAccessibleName('List');
    await expect(list).not.toHaveAccessibleDescription();
    await expect(list).not.toHaveAttribute('aria-describedby');
    await userEvent.unhover(list);
    await waitFor(() => expect(tip).not.toBeVisible());

    await userEvent.tab();
    await expect(grid).toHaveFocus();
    await waitFor(() => expect(page.getByRole('tooltip', { name: 'Grid' })).toBeVisible());
    await userEvent.tab();
    await waitFor(() => expect(page.queryByRole('tooltip', { name: 'Grid' })).toBeNull());
  },
};

export const IconOnlySegmentsAreSquare: Story = {
  ...IconOnlySizes,
  tags: ['!dev', '!autodocs'],
  // Segments take the height of a control of their size, pills those of the pill; both as wide.
  play: async ({ canvasElement }) => {
    const groups = canvasElement.querySelectorAll<HTMLElement>('[role="radiogroup"]');
    const sizes = [...groups].map((group) => {
      const box = group.querySelector('[role="radio"]')!.getBoundingClientRect();
      return [box.width, box.height];
    });
    await expect(sizes).toEqual([
      [32, 32],
      [36, 36],
      [24, 24],
      [28, 28],
    ]);
  },
};

export const IconOnlyPillsKeepTheirInset: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-3">
      <SegmentedControl<string>
        aria-label="Labelled"
        appearance="pills"
        options={[...LAYOUTS]}
        value="grid"
      />
      <div>
        <SegmentedControl<string>
          aria-label="Icons"
          appearance="pills"
          iconOnly
          options={[...LAYOUTS]}
          value="grid"
        />
      </div>
    </div>
  ),
  // The first and last pill sit in from the track's ends by the same 6px as labelled ones.
  play: async ({ canvas }) => {
    const inset = (name: string) => {
      const group = canvas.getByRole('radiogroup', { name });
      const radios = within(group).getAllByRole('radio');
      return [startOffset(radios[0]!, group), endOffset(radios[radios.length - 1]!, group)];
    };
    await expect(inset('Icons')).toEqual(inset('Labelled'));
    await expect(inset('Icons')[0]).toBeCloseTo(7, 0);
  },
};

export const IconOnlyArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ControlledLayout />,
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Grid' })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'List', checked: true })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveFocus();
  },
};

/**
 * An option with no icon keeps its text, its badge and has no tooltip; the others show their icon
 * alone, with no badge.
 */
export const IconOnlyKeepsTextWithoutAnIcon: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <SegmentedControl<string>
      aria-label="Layout"
      iconOnly
      options={[
        { value: 'grid', label: 'Grid', icon: LayoutGrid, badge: 2 },
        { value: 'table', label: 'Table', badge: 3 },
      ]}
      value="grid"
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Grid' }).textContent).toBe('');
    await expect(canvas.getByRole('radio', { name: 'Table 3' })).toHaveTextContent('Table3');
    await expect(within(document.body).getAllByRole('tooltip', { hidden: true })).toHaveLength(1);
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

const MotionGroup = ({
  name,
  ...props
}: Omit<Parameters<typeof SegmentedControl<string>>[0], 'value' | 'onChange'> & {
  name: string;
}) => {
  const [v, setV] = useState(props.options[0]!.value);
  return (
    <div data-testid={name}>
      <SegmentedControl<string> {...props} aria-label={name} value={v} onChange={setV} />
    </div>
  );
};

// The fill of the selected option is one marker that slides from option to option.
const MarkedGroups = () => (
  <div className="space-y-4">
    <MotionGroup name="Segments" options={[...VIEWS]} />
    <MotionGroup name="Pills" appearance="pills" options={SEVERITY} />
    <MotionGroup name="Small" size="sm" options={[...VIEWS]} />
    <MotionGroup name="Icons" iconOnly options={[...LAYOUTS]} />
  </div>
);

/**
 * The fill slides to the option you pick, in 200 ms easing in and out; with the reduced setting it
 * moves at once.
 */
export const FillSlidesToTheOptionPicked: Story = {
  parameters: { settleMotion: false },
  render: () => <MarkedGroups />,
};

// Whether the marker sits on the option: same start and size along the line and across it.
const fills = (marker: HTMLElement, option: HTMLElement) => {
  const gap = indicatorGap(marker, option);
  for (const [axis, value] of Object.entries(gap)) {
    expect(value, axis).toBeLessThan(0.6);
  }
};

/** After a change, whichever way it goes, the fill is the selected option's own box. */
export const FillSitsOnTheSelectedOption: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <MarkedGroups />,
  play: async ({ canvas }) => {
    for (const name of ['Segments', 'Pills', 'Small', 'Icons']) {
      const group = canvas.getByRole('radiogroup', { name });
      const marker = indicatorOf(group);
      const radios = within(group).getAllByRole('radio');
      const last = radios.length - 1;
      await waitFor(() => fills(marker, radios[0]!));
      // To the last, back to the first, then one step: both ways.
      for (const i of [last, 0, last, Math.max(last - 1, 0)]) {
        await userEvent.click(radios[i]!);
        await waitFor(() => fills(marker, radios[i]!));
      }
      // The keys move it too.
      await userEvent.keyboard(`{${keyToStart()}}`);
      await waitFor(() => fills(marker, within(group).getByRole('radio', { checked: true })));
    }
  },
};

/** In right to left the fill is measured from the right: it still covers the option. */
export const FillFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div dir="rtl">
      <MarkedGroups />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Segments', 'Pills']) {
      const group = canvas.getByRole('radiogroup', { name });
      const marker = indicatorOf(group);
      const radios = within(group).getAllByRole('radio');
      for (const i of [2, 0, 1]) {
        await userEvent.click(radios[i]!);
        await waitFor(() => fills(marker, radios[i]!));
      }
    }
  },
};

/** The fill keeps the selected option when the text grows: a re-measure, with no slide to catch up. */
export const FillFollowsAResize: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <MarkedGroups />,
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const was = root.getAttribute('data-text-size');
    try {
      const group = canvas.getByRole('radiogroup', { name: 'Pills' });
      const marker = indicatorOf(group);
      const option = within(group).getByRole('radio', { name: 'WARN' });
      await userEvent.click(option);
      await waitFor(() => expect(isSliding(group)).toBe(false));
      const before = marker.getBoundingClientRect().width;
      root.setAttribute('data-text-size', 'xl');
      await waitFor(() => expect(marker.getBoundingClientRect().width).toBeGreaterThan(before));
      await waitFor(() => fills(marker, option));
      await expect(isSliding(group)).toBe(false);
    } finally {
      if (was === null) root.removeAttribute('data-text-size');
      else root.setAttribute('data-text-size', was);
    }
  },
};

/**
 * No transition on the first paint: the fill is on the selected option when the group appears. A
 * pick then starts the slide, over the base duration of the theme.
 */
export const FillDoesNotSlideInOnFirstPaint: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <MarkedGroups />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Segments' });
    const marker = indicatorOf(group);
    await expect(isSliding(group)).toBe(false);
    fills(marker, within(group).getByRole('radio', { name: 'List' }));
    // Nothing to slide with until the selection changes.
    await expect(transitionMs(marker)).toBe(0);

    await userEvent.click(within(group).getByRole('radio', { name: 'Map' }));
    await expect(isSliding(group)).toBe(true);
    await expect(transitionMs(marker)).toBe(tokenMs('--cosmos-motion-base'));
    await waitFor(() => expect(isSliding(group)).toBe(false), { timeout: 2000 });
    fills(marker, within(group).getByRole('radio', { name: 'Map' }));
  },
};

/** With the reduced setting the fill jumps: no transition runs, and it is already there. */
export const FillJumpsUnderReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  render: () => <MarkedGroups />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Segments' });
    const marker = indicatorOf(group);
    await userEvent.click(within(group).getByRole('radio', { name: 'Map' }));
    await expect(isSliding(group)).toBe(false);
    await expect(transitionMs(marker)).toBe(0);
    fills(marker, within(group).getByRole('radio', { name: 'Map' }));
  },
};

/** A group with nothing selected has no fill, and gets one when an option is picked. */
export const NoFillWithoutASelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <SegmentedControl<string> aria-label="Nothing" options={[...VIEWS]} />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Nothing' });
    await expect(group.querySelector('[data-slot="indicator"]')).toBeNull();
    await userEvent.click(within(group).getByRole('radio', { name: 'Grid' }));
    await waitFor(() =>
      fills(indicatorOf(group), within(group).getByRole('radio', { name: 'Grid' }))
    );
  },
};

// ── Narrow screens ───────────────────────────────────────────────────────────

const PERIODS = [
  { value: 'hour', label: 'Last hour' },
  { value: 'day', label: 'Last 24 hours' },
  { value: 'week', label: 'Last 7 days' },
  { value: 'month', label: 'Last 30 days' },
  { value: 'quarter', label: 'Last quarter' },
];

const NarrowPeriods = () => {
  const [period, setPeriod] = useState('week');
  return (
    <div>
      <SegmentedControl<string>
        aria-label="Period"
        narrow="select"
        options={PERIODS}
        value={period}
        onChange={setPeriod}
      />
      <p className="mt-3 text-xs text-[var(--color-text-muted)]">
        Selected: <code>{period}</code>
      </p>
    </div>
  );
};

/**
 * `narrow="select"`: below `sm` the row, too wide for a phone, gives way to a `Select` with the same
 * options and value. Pick a phone in the toolbar's Viewport menu to see it.
 */
export const NarrowSelect: Story = {
  render: () => <NarrowPeriods />,
};

const narrowOnAPhone: Story = { ...NarrowSelect, globals: mobileViewport };

/** On a phone the row is gone, the select drives the same value, and the page holds its width. */
export const NarrowSelectOnAPhone: Story = {
  ...narrowOnAPhone,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('radiogroup')).toBeNull();
    const select = canvas.getByRole('combobox', { name: 'Period' });
    await expect(select).toBeVisible();
    await expect(select).toHaveValue('week');
    await userEvent.selectOptions(select, 'Last quarter');
    await expect(select).toHaveValue('quarter');
    await expect(canvas.getByText('quarter')).toBeVisible();
    expectNoHorizontalOverflow();
  },
};

/** From `sm` up the row is shown and the select is not. */
export const NarrowSelectKeepsTheRowFromSm: Story = {
  ...NarrowSelect,
  tags: ['!dev', '!autodocs'],
  globals: { viewport: { value: 'laptop', isRotated: false } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'Period' })).toBeVisible();
    await expect(canvas.queryByRole('combobox')).toBeNull();
  },
};

/** With nothing picked the select shows an empty field, as the row shows no fill. */
export const NarrowSelectWithNothingPicked: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <SegmentedControl<string> aria-label="Nothing" narrow="select" options={[...VIEWS]} />
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Nothing' });
    await expect(select).toHaveValue('');
    await userEvent.selectOptions(select, 'Grid');
    await expect(select).toHaveValue('grid');
  },
};

const LAYERS = [
  { value: 'terrain', label: 'Terrain', badge: 'Warning', narrowLabel: 'Terrain (warning)' },
  { value: 'racks', label: 'Racks' },
  { value: 'cooling', label: 'Cooling', badge: 2 },
];

/**
 * A native select shows text alone, so a badge is lost in it: `narrowLabel` is what an option says
 * there instead of its `label`. Pick a phone in the toolbar's Viewport menu to see it.
 */
export const NarrowSelectWithItsOwnText: Story = {
  render: () => (
    <SegmentedControl<string>
      aria-label="Layer"
      narrow="select"
      options={LAYERS}
      defaultValue="racks"
    />
  ),
};

/** On a phone the option reads its `narrowLabel`, and its `label` when it has none. */
export const NarrowLabelOnAPhone: Story = {
  ...NarrowSelectWithItsOwnText,
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Layer' });
    const names = within(select)
      .getAllByRole('option')
      .map((option) => option.textContent);
    await expect(names).toEqual(['Terrain (warning)', 'Racks', 'Cooling']);
    await userEvent.selectOptions(select, 'Terrain (warning)');
    await expect(select).toHaveValue('terrain');
  },
};

/** From `sm` up the radio keeps its `label` and its badge. */
export const NarrowLabelStaysOutOfTheRow: Story = {
  ...NarrowSelectWithItsOwnText,
  tags: ['!dev', '!autodocs'],
  globals: { viewport: { value: 'laptop', isRotated: false } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Terrain Warning' })).toBeVisible();
  },
};

const narrowRef = createRef<HTMLButtonElement | HTMLSelectElement>();

const narrowWithRef: Story = {
  render: () => (
    <SegmentedControl<string>
      ref={narrowRef}
      aria-label="Period"
      narrow="select"
      options={PERIODS}
      defaultValue="week"
    />
  ),
};

/** `ref` is the control that shows: the select on a phone. */
export const RefFollowsTheNarrowSelect: Story = {
  ...narrowWithRef,
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Period' });
    await expect(narrowRef.current).toBe(select);
    narrowRef.current?.focus();
    await expect(select).toHaveFocus();
  },
};

/** And the row's tab stop from `sm` up. */
export const RefStaysOnTheRowFromSm: Story = {
  ...narrowWithRef,
  tags: ['!dev', '!autodocs'],
  globals: { viewport: { value: 'laptop', isRotated: false } },
  play: async ({ canvas }) => {
    const radio = canvas.getByRole('radio', { name: 'Last 7 days' });
    await expect(narrowRef.current).toBe(radio);
    narrowRef.current?.focus();
    await expect(radio).toHaveFocus();
  },
};

// A stand-in for the `sm` query, to cross it with the story mounted. It moves the ref alone: the CSS
// that hides one control or the other still goes by the real width.
let fromSm = false;
const smListeners = new Set<() => void>();
const realMatchMedia = window.matchMedia.bind(window);
const crossSm = (wide: boolean) => {
  fromSm = wide;
  smListeners.forEach((listener) => listener());
};

/** The ref moves with the width while the control stays mounted, as a phone is turned. */
export const RefMovesWhenTheWidthCrossesSm: Story = {
  ...narrowWithRef,
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  beforeEach: () => {
    fromSm = false;
    smListeners.clear();
    window.matchMedia = (query: string) =>
      query === '(min-width: 40rem)'
        ? ({
            media: query,
            get matches() {
              return fromSm;
            },
            addEventListener: (_: string, listener: () => void) => smListeners.add(listener),
            removeEventListener: (_: string, listener: () => void) => smListeners.delete(listener),
          } as unknown as MediaQueryList)
        : realMatchMedia(query);
    return () => {
      window.matchMedia = realMatchMedia;
    };
  },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Period' });
    await expect(narrowRef.current).toBe(select);
    // It stays there when the select picks another option.
    await userEvent.selectOptions(select, 'Last hour');
    await expect(narrowRef.current).toBe(select);
    crossSm(true);
    await waitFor(() =>
      expect(narrowRef.current).toBe(canvas.getByRole('radio', { name: 'Last hour', hidden: true }))
    );
    crossSm(false);
    await waitFor(() => expect(narrowRef.current).toBe(select));
  },
};

// ── A disabled option (#752) ─────────────────────────────────────────────────

const PLANS = [
  { value: 'hour', label: 'Hourly' },
  {
    value: 'day',
    label: 'Daily',
    disabled: true,
    disabledReason: 'Daily reports need the Team plan.',
  },
  { value: 'week', label: 'Weekly' },
];

const PLANS_ICON_ONLY = [
  { value: 'grid', label: 'Grid', icon: LayoutGrid },
  {
    value: 'map',
    label: 'Map',
    icon: Map,
    disabled: true,
    disabledReason: 'No site has coordinates yet.',
  },
  { value: 'list', label: 'List', icon: List },
];

const ReportFrequency = ({ onChange }: { onChange?: (v: string) => void }) => {
  const [v, setV] = useState('hour');
  return (
    <SegmentedControl<string>
      aria-label="Frequency"
      options={PLANS}
      value={v}
      onChange={(next) => {
        setV(next);
        onChange?.(next);
      }}
    />
  );
};

/**
 * An option can be offered and refused: `disabled` greys it out and `disabledReason` says why, in
 * a tooltip on hover and keyboard focus and as the radio's description.
 */
export const WithADisabledOption: Story = {
  render: () => (
    <div className="space-y-3">
      <ReportFrequency />
      <div>
        <SegmentedControl<string>
          aria-label="Frequency (pills)"
          appearance="pills"
          options={PLANS}
          defaultValue="hour"
        />
      </div>
      <SegmentedControl<string>
        aria-label="Layout"
        iconOnly
        options={PLANS_ICON_ONLY}
        defaultValue="grid"
      />
    </div>
  ),
};

/**
 * The disabled option is a radio that says so and stays focusable, so the keyboard reaches its
 * reason. A click or an arrow key never checks it: the arrow lands on it, shows the reason, and the
 * next one moves on.
 */
export const DisabledOptionChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => <ReportFrequency onChange={args.onChange} />,
  play: async ({ args, canvas }) => {
    const page = within(document.body);
    const daily = canvas.getByRole('radio', { name: 'Daily' });
    await expect(daily).toHaveAttribute('aria-disabled', 'true');
    await expect(daily).toHaveAccessibleDescription('Daily reports need the Team plan.');
    await expect(daily).toHaveStyle({ opacity: '0.5', cursor: 'not-allowed' });

    await userEvent.click(daily);
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(daily).not.toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Hourly' })).toBeChecked();
    // The click focused it, and it is no tab stop: start again from outside the group.
    await expect(daily).toHaveFocus();
    daily.blur();

    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Hourly' })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(daily).toHaveFocus();
    await expect(daily).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(page.getByRole('tooltip', { name: 'Daily reports need the Team plan.' })).toBeVisible()
    );
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'Weekly', checked: true })).toHaveFocus();
    await expect(args.onChange).toHaveBeenLastCalledWith('week');
  },
};

/** An option disabled with no reason given has no description and no tooltip. */
export const DisabledWithoutAReason: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <SegmentedControl<string>
      aria-label="Frequency"
      options={[PLANS[0], { value: 'day', label: 'Daily', disabled: true }, PLANS[2]]}
      defaultValue="hour"
    />
  ),
  play: async ({ canvas }) => {
    const daily = canvas.getByRole('radio', { name: 'Daily' });
    await expect(daily).toHaveAttribute('aria-disabled', 'true');
    await expect(daily).not.toHaveAccessibleDescription();
    await userEvent.hover(daily);
    await expect(within(document.body).queryByRole('tooltip')).toBeNull();
  },
};

/** Icon only: the label stays the name, and the tooltip gives the label and the reason under it. */
export const DisabledIconOnlyChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <SegmentedControl<string>
      aria-label="Layout"
      iconOnly
      options={PLANS_ICON_ONLY}
      defaultValue="grid"
    />
  ),
  play: async ({ canvas }) => {
    const map = canvas.getByRole('radio', { name: 'Map' });
    await expect(map).toHaveAttribute('aria-disabled', 'true');
    await expect(map).toHaveAccessibleDescription('No site has coordinates yet.');
    await userEvent.hover(map);
    const tip = await within(document.body).findByRole('tooltip', {
      name: /No site has coordinates yet/,
    });
    await waitFor(() => expect(tip).toBeVisible());
    await expect(tip).toHaveTextContent('MapNo site has coordinates yet.');
    await userEvent.click(map);
    await expect(map).not.toBeChecked();
  },
};

/** Under `narrow="select"`, the option is disabled in the select; its reason is not shown there. */
export const DisabledOptionInTheNarrowSelect: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <SegmentedControl<string>
      aria-label="Frequency"
      narrow="select"
      options={PLANS}
      defaultValue="hour"
    />
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Frequency' });
    await expect(within(select).getByRole('option', { name: 'Daily' })).toBeDisabled();
    await expect(within(select).getByRole('option', { name: 'Weekly' })).toBeEnabled();
  },
};
