import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { Box, LayoutGrid, List, Map, Server } from 'lucide-react';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
import {
  expectFocusRing,
  expectPickerSelected,
  expectRefFocuses,
  keyToEnd,
  keyToStart,
  portalDocsParams,
} from '../storybook-helpers';
import { placeholderCover } from '../storybook-avatars';
import {
  expectKeepsItsPlace,
  expectLiftsOnHover,
  LIFTED,
  tokenMs,
  transitionMs,
  transitions,
} from '../storybook-motion';
import { Button } from '../ui/Button';
import { Popover } from '../ui/Popover';
import { OptionCard } from './OptionCard';
import { OptionPicker, type OptionItem } from './OptionPicker';

const meta = {
  title: 'Settings/Option Picker',
  component: OptionPicker,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { options: [], value: '', onChange: () => {} },
} satisfies Meta<typeof OptionPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-[var(--color-bg-base)] p-6 text-[var(--color-text-base)]">{children}</div>
);

const ICON_STYLES: OptionItem[] = [
  {
    id: 'badge',
    label: 'Badge',
    desc: 'Filled square',
    preview: (
      <span className="bg-brand-500 flex h-9 w-9 items-center justify-center rounded-md text-white">
        <Server className="h-4 w-4" />
      </span>
    ),
  },
  {
    id: 'soft',
    label: 'Soft',
    desc: 'Tinted bg',
    preview: (
      <span className="bg-brand-500/10 text-brand-500 flex h-9 w-9 items-center justify-center rounded-lg">
        <Server className="h-4 w-4" />
      </span>
    ),
  },
  {
    id: 'circle',
    label: 'Circle',
    desc: 'Filled circle',
    preview: (
      <span className="bg-brand-500 flex h-9 w-9 items-center justify-center rounded-full text-white">
        <Server className="h-4 w-4" />
      </span>
    ),
  },
  {
    id: 'ghost',
    label: 'Ghost',
    desc: 'Outline only',
    preview: (
      <span className="border-brand-500 text-brand-500 flex h-9 w-9 items-center justify-center rounded-lg border-2">
        <Server className="h-4 w-4" />
      </span>
    ),
  },
  {
    id: 'solo',
    label: 'Solo',
    desc: 'Icon only',
    preview: (
      <span className="text-brand-500 flex h-9 w-9 items-center justify-center">
        <Server className="h-5 w-5" />
      </span>
    ),
  },
];

const VIEW_MODES: OptionItem[] = [
  {
    id: 'grid',
    label: 'Grid',
    desc: 'Cards layout',
    preview: <LayoutGrid className="text-brand-500 h-5 w-5" />,
  },
  {
    id: 'list',
    label: 'List',
    desc: 'Compact rows',
    preview: <List className="text-brand-500 h-5 w-5" />,
  },
  {
    id: 'map',
    label: 'Map',
    desc: 'Geographic',
    preview: <Map className="text-brand-500 h-5 w-5" />,
  },
  {
    id: 'box',
    label: 'Box',
    desc: 'Schematic',
    preview: <Box className="text-brand-500 h-5 w-5" />,
  },
];

export const IconStylePicker: Story = {
  parameters: { settleMotion: false },
  render: () => {
    const [value, setValue] = useState('soft');
    return (
      <Wrap>
        <OptionPicker options={ICON_STYLES} value={value} onChange={setValue} cols={5} />
        <p className="mt-4 text-xs text-[var(--color-text-muted)]">
          Selected: <code>{value}</code>
        </p>
      </Wrap>
    );
  },
};

export const ViewModePicker: Story = {
  render: () => {
    const [value, setValue] = useState('grid');
    return (
      <Wrap>
        <OptionPicker options={VIEW_MODES} value={value} onChange={setValue} cols={4} />
        <p className="mt-4 text-xs text-[var(--color-text-muted)]">
          Selected: <code>{value}</code>
        </p>
      </Wrap>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

// The picker is controlled: keep the value here and report each pick to `onChange`.
const ControlledViewModes = ({
  initial,
  onChange,
}: {
  initial: string;
  onChange?: (id: string) => void;
}) => {
  const [value, setValue] = useState(initial);
  return (
    <Wrap>
      <OptionPicker
        aria-label="View mode"
        options={VIEW_MODES}
        value={value}
        onChange={(id) => {
          onChange?.(id);
          setValue(id);
        }}
        cols={4}
      />
    </Wrap>
  );
};

/** Clicking an option reports its id and moves the checked state to it. */
export const ClickSelectsAnOption: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => <ControlledViewModes initial="grid" onChange={args.onChange} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'View mode' })).toBeVisible();
    await expect(canvas.getAllByRole('radio')).toHaveLength(VIEW_MODES.length);
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toBeVisible();

    await userEvent.click(canvas.getByRole('radio', { name: 'Map' }));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenCalledWith('map');
    await expect(canvas.getByRole('radio', { name: 'Map', checked: true })).toBeVisible();
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: false })).toBeVisible();
    await expect(canvas.getAllByRole('radio', { checked: true })).toHaveLength(1);
  },
};

/** Only the checked option is a tab stop; arrows, Home and End move and check, wrapping. */
export const ArrowKeysMoveTheSelection: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => <ControlledViewModes initial="grid" onChange={args.onChange} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Grid' })).toHaveAttribute('tabindex', '0');
    await expect(canvas.getByRole('radio', { name: 'List' })).toHaveAttribute('tabindex', '-1');

    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Grid' })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'List', checked: true })).toHaveFocus();
    await expect(args.onChange).toHaveBeenLastCalledWith('list');
    // The tab stop follows the selection.
    await expect(canvas.getByRole('radio', { name: 'List' })).toHaveAttribute('tabindex', '0');
    await expect(canvas.getByRole('radio', { name: 'Grid' })).toHaveAttribute('tabindex', '-1');

    await userEvent.keyboard(`{${keyToStart()}}{${keyToStart()}}`);
    await expect(canvas.getByRole('radio', { name: 'Box', checked: true })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('radio', { name: 'Box', checked: true })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveFocus();

    // Browser shortcuts such as Alt+ArrowLeft (back) are left alone.
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: true })).toHaveFocus();
  },
};

/** With no option checked, Tab lands on the first one, and Space or Enter check a focused one. */
export const NothingCheckedEntersOnTheFirstOption: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => <ControlledViewModes initial="" onChange={args.onChange} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole('radio', { checked: true })).toBeNull();
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Grid', checked: false })).toHaveFocus();

    canvas.getByRole('radio', { name: 'Map' }).focus();
    await userEvent.keyboard(' ');
    await expect(args.onChange).toHaveBeenLastCalledWith('map');
    await expect(canvas.getByRole('radio', { name: 'Map', checked: true })).toHaveFocus();

    canvas.getByRole('radio', { name: 'List' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('list');
    await expect(canvas.getByRole('radio', { name: 'List', checked: true })).toHaveFocus();
  },
};

/** `cols` sets the number of grid columns. */
export const ColsSetsTheGridColumns: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ControlledViewModes initial="grid" onChange={() => {}} />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup', { name: 'View mode' });
    await expect(getComputedStyle(group).gridTemplateColumns.split(' ')).toHaveLength(4);
  },
};

const cardRef = createRef<HTMLButtonElement>();

/** The ref gets the card's `<button role="radio">`, and focusing through it works. */
export const OptionCardForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <OptionCard ref={cardRef} id="soft" label="Soft" />,
  play: async ({ canvas }) => {
    await expectRefFocuses(cardRef, canvas.getByRole('radio', { name: 'Soft' }));
  },
};

const onCardClick = fn();

export const OptionCardCallsOnClick: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <OptionCard id="soft" label="Soft" onClick={onCardClick} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Soft' }));
    await expect(onCardClick).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(onCardClick).toHaveBeenCalledWith();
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
    <Wrap>
      <div className="space-y-6">
        <OptionPicker
          aria-label="Uncontrolled"
          options={ICON_STYLES}
          defaultValue="soft"
          onChange={args.onChange}
        />
        <OptionPicker
          aria-label="Controlled"
          options={ICON_STYLES}
          value="soft"
          onChange={args.onChange}
        />
      </div>
    </Wrap>
  ),
  play: async ({ args, canvas }) => {
    const own = within(canvas.getByRole('radiogroup', { name: 'Uncontrolled' }));
    await expect(own.getByRole('radio', { name: 'Soft' })).toBeChecked();
    await userEvent.click(own.getByRole('radio', { name: 'Badge' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('badge');
    await expect(own.getByRole('radio', { name: 'Badge' })).toBeChecked();

    const held = within(canvas.getByRole('radiogroup', { name: 'Controlled' }));
    await userEvent.click(held.getByRole('radio', { name: 'Badge' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('badge');
    await expect(held.getByRole('radio', { name: 'Soft' })).toBeChecked();
  },
};

// No descriptions: in light, text-gray-500 on the checked card is 4.33:1, which is debt of its own.
const FOCUS_OPTIONS: OptionItem[] = VIEW_MODES.map(({ desc: _desc, ...option }) => option);

export const CardFocusShowsRingInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  render: () => (
    <Wrap>
      <OptionPicker options={FOCUS_OPTIONS} value="grid" onChange={() => {}} cols={4} />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    await expectFocusRing(canvas.getByRole('radio', { checked: true }));
  },
};

export const CardFocusShowsRingInLight: Story = {
  ...CardFocusShowsRingInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
};

/** The checked card has the brand border and the check badge, as the other pickers. */
export const SelectedSharesThePickerTreatment: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <OptionPicker
      aria-label="Options"
      cols={3}
      value="b"
      options={[
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: 'Beta' },
        { id: 'c', label: 'Gamma' },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    expectPickerSelected(canvas.getByRole('radiogroup', { name: 'Options' }));
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

const LiftingOptions = () => (
  <Wrap>
    <OptionPicker aria-label="View" cols={3} value="grid" options={FOCUS_OPTIONS.slice(0, 3)} />
  </Wrap>
);

/** The cards rise 2px with a soft shadow under the pointer, and the one with the focus rises. */
export const OptionCardsLift: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <LiftingOptions />,
  play: async ({ canvas }) => {
    const cards = canvas.getAllByRole('radio');
    for (const card of cards) expectLiftsOnHover(card);

    await userEvent.tab();
    const checked = canvas.getByRole('radio', { checked: true });
    await expect(checked).toHaveFocus();
    await expect(getComputedStyle(checked).translate).toBe(LIFTED);
    for (const card of cards.filter((other) => other !== checked)) {
      await expect(getComputedStyle(card).translate).toBe('none');
    }
  },
};

/** The raised card keeps the place it had under the pointer, so a pointer on its lower edge holds. */
export const OptionCardKeepsItsPlace: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <LiftingOptions />,
  play: async ({ canvas }) => {
    for (const card of canvas.getAllByRole('radio')) expectKeepsItsPlace(card);
  },
};

/** At its real speed the card moves over the base duration, 200 ms. */
export const OptionCardMovesOnTheBaseToken: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <LiftingOptions />,
  play: async ({ canvas }) => {
    const [card] = canvas.getAllByRole('radio');
    await expect(transitionMs(card)).toBe(tokenMs('--cosmos-motion-base'));
    await expect(
      transitions(card, 'translate', 'box-shadow', 'border-color', 'background-color')
    ).toBe(true);
  },
};

/** With the reduced setting the card is lifted at once, with no length to move over. */
export const OptionCardSkipsMotionWhenReduced: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  render: () => <LiftingOptions />,
  play: async ({ canvas }) => {
    await expect(transitionMs(canvas.getAllByRole('radio')[0])).toBe(0);
  },
};

// ── An action on a card (#752) ───────────────────────────────────────────────

const PRESETS: OptionItem[] = [
  { id: 'health', label: 'Health', desc: 'By alert state' },
  { id: 'load', label: 'Load', desc: 'By CPU use' },
  { id: 'power', label: 'Power', desc: 'By draw' },
];

// A preset whose states were edited by hand: the checked card says so and offers to undo it.
const EditedPresets = ({
  onReset,
  onChange,
}: {
  onReset?: () => void;
  onChange?: (id: string) => void;
}) => {
  const [value, setValue] = useState('health');
  const [edited, setEdited] = useState(3);
  return (
    <Wrap>
      <OptionPicker
        aria-label="Preset"
        cols={3}
        value={value}
        onChange={(id) => {
          onChange?.(id);
          setValue(id);
        }}
        options={PRESETS.map((preset) =>
          preset.id === value && edited > 0
            ? {
                ...preset,
                action: (
                  <>
                    <span className="text-3xs text-gray-600 dark:text-gray-400">
                      Edited: {edited} states
                    </span>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => {
                        onReset?.();
                        setEdited(0);
                      }}
                    >
                      Reset all
                    </Button>
                  </>
                ),
              }
            : preset
        )}
      />
    </Wrap>
  );
};

/**
 * `action` puts content under a card, outside its radio: a line of state and a button that acts on
 * the option, such as "Reset all" on a preset edited by hand.
 */
export const WithAnActionOnTheCheckedCard: Story = {
  render: () => <EditedPresets />,
};

/**
 * The action is not part of the radio: the radio's name stays its label, a click on the action
 * neither picks nor changes the option, arrow keys skip it, and Tab reaches it after the radio.
 */
export const ActionSitsOutsideTheRadio: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => <EditedPresets onChange={args.onChange} onReset={fn()} />,
  play: async ({ args, canvas }) => {
    const health = canvas.getByRole('radio', { name: 'Health', checked: true });
    const reset = canvas.getByRole('button', { name: 'Reset all' });
    await expect(health).toHaveAccessibleName('Health');
    await expect(health.contains(reset)).toBe(false);
    await expect(health).toHaveTextContent('HealthBy alert state');

    await userEvent.tab();
    await expect(health).toHaveFocus();
    await userEvent.tab();
    await expect(reset).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(reset).toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.click(reset);
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(canvas.queryByRole('button', { name: 'Reset all' })).toBeNull();
    await expect(canvas.getByRole('radio', { name: 'Health' })).toBeChecked();
  },
};

/**
 * With an action the card is a frame that holds the radio and the action: the frame takes the
 * picked border and badge, the focus ring of the radio, and the lift.
 */
export const CardWithAnActionKeepsTheCardLook: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <EditedPresets />,
  play: async ({ canvas }) => {
    const health = canvas.getByRole('radio', { name: 'Health', checked: true });
    const frame = health.parentElement!;
    const reset = canvas.getByRole('button', { name: 'Reset all' });
    await expect(frame.contains(reset)).toBe(true);
    await expect(frame).not.toBe(canvas.getByRole('radiogroup', { name: 'Preset' }));

    // The picked border and the badge are the frame's; the radio draws no border of its own.
    const probe = document.createElement('span');
    probe.className = 'border-brand-500 border-2';
    document.body.append(probe);
    const brand = getComputedStyle(probe).borderTopColor;
    probe.remove();
    await expect(getComputedStyle(frame).borderTopColor).toBe(brand);
    await expect(getComputedStyle(health).borderTopWidth).toBe('0px');
    await expect(frame.querySelectorAll('.bg-brand-500.rounded-full')).toHaveLength(1);

    expectLiftsOnHover(frame);
    expectKeepsItsPlace(frame);
    await expectFocusRing(health, { ring: frame });
    // The radio draws no ring of its own inside the frame.
    await expect(getComputedStyle(health).outlineStyle).toBe('none');
  },
};

/**
 * Without an action the card is still the radio itself, as before: it draws the border, and what
 * holds it draws no box.
 */
export const CardWithoutAnActionIsTheRadio: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <EditedPresets />,
  play: async ({ canvas }) => {
    for (const name of ['Load', 'Power']) {
      const radio = canvas.getByRole('radio', { name });
      await expect(getComputedStyle(radio).borderTopWidth).toBe('2px');
      await expect(getComputedStyle(radio.parentElement!).display).toBe('contents');
    }
  },
};

// The checked card always offers an action, so each pick moves the action to another card.
const CustomizablePresets = () => {
  const [value, setValue] = useState('health');
  return (
    <OptionPicker
      aria-label="Preset"
      cols={3}
      value={value}
      onChange={setValue}
      options={PRESETS.map((preset) =>
        preset.id === value
          ? {
              ...preset,
              action: (
                <Button size="xs" variant="ghost">
                  Customize
                </Button>
              ),
            }
          : preset
      )}
    />
  );
};

/**
 * A card that gains or loses its action keeps its radio: an arrow key that checks a card which
 * then shows an action leaves the focus on that radio.
 */
export const CardKeepsItsRadioWhenTheActionComesAndGoes: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <CustomizablePresets />,
  play: async ({ canvas }) => {
    const load = canvas.getByRole('radio', { name: 'Load' });
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Health' })).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'Load', checked: true })).toBe(load);
    await expect(load).toHaveFocus();
    await expect(canvas.getAllByRole('button', { name: 'Customize' })).toHaveLength(1);
  },
};

const ActionOnDemand = () => {
  const [action, setAction] = useState(false);
  return (
    <>
      <OptionCard
        id="health"
        label="Health"
        active
        action={action && <span className="text-3xs">Edited: 3 states</span>}
      />
      <button type="button" onClick={() => setAction((shown) => !shown)}>
        Toggle the action
      </button>
    </>
  );
};

/**
 * The card has its full height as soon as its action comes or goes: its border does not grow, which
 * moved what is below the card (#815). Read in the same task as the click, before any frame, then
 * once every transition has ended.
 */
export const ActionComesAndGoesAtFullHeight: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <ActionOnDemand />,
  play: async ({ canvas }) => {
    const radio = canvas.getByRole('radio', { name: 'Health' });
    const toggle = canvas.getByRole('button', { name: 'Toggle the action' });
    // With its action the card is the frame, without it the radio.
    for (const [card, shown] of [
      [radio.parentElement!, 1],
      [radio, 0],
    ] as const) {
      fireEvent.click(toggle);
      expect(canvas.queryAllByText('Edited: 3 states')).toHaveLength(shown);
      const height = card.getBoundingClientRect().height;
      const below = toggle.getBoundingClientRect().top;
      await Promise.all(card.getAnimations().map((animation) => animation.finished));
      await expect(card.getBoundingClientRect().height).toBe(height);
      await expect(toggle.getBoundingClientRect().top).toBe(below);
      await expect(getComputedStyle(card).borderTopWidth).toBe('2px');
    }
  },
};

// ── The description and a wide preview (#844) ────────────────────────────────

/** `desc` is the description of the radio, whose name stays the label; without one it has none. */
export const DescriptionIsRead: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <OptionPicker
        aria-label="Preset"
        cols={4}
        value="health"
        options={[
          ...PRESETS.map((preset) =>
            preset.id === 'load' ? { ...preset, action: <span>Edited</span> } : preset
          ),
          { id: 'plain', label: 'Plain' },
        ]}
      />
      {/* The same options once more: two pickers of a page never share a description. */}
      <OptionPicker
        aria-label="Other preset"
        cols={3}
        value="load"
        options={PRESETS.map((preset) => ({ ...preset, desc: `Other: ${preset.desc}` }))}
      />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const first = within(canvas.getByRole('radiogroup', { name: 'Preset' }));
    const second = within(canvas.getByRole('radiogroup', { name: 'Other preset' }));
    for (const { label, desc } of PRESETS) {
      await expect(first.getByRole('radio', { name: label })).toHaveAccessibleDescription(desc);
      await expect(second.getByRole('radio', { name: label })).toHaveAccessibleDescription(
        `Other: ${desc}`
      );
    }
    const plain = first.getByRole('radio', { name: 'Plain' });
    await expect(plain).not.toHaveAttribute('aria-describedby');
  },
};

// A tile in miniature, 60 by 40 px: the line of its number, then its chart.
const Tile = ({ low = false, children }: { low?: boolean; children: React.ReactNode }) => (
  <svg viewBox="0 0 60 40" width={60} height={40} aria-hidden data-testid="tile">
    <rect
      x="1"
      y={low ? 8 : 1}
      width="58"
      height={low ? 24 : 38}
      rx="5"
      className="fill-white stroke-gray-300 dark:fill-gray-900 dark:stroke-gray-600"
    />
    <rect
      x="7"
      y={low ? 17.5 : 9}
      width="16"
      height="5"
      rx="1.5"
      className="fill-gray-700 dark:fill-gray-200"
    />
    {children}
  </svg>
);

const TILE_LOOKS: OptionItem[] = [
  {
    id: 'bars',
    label: 'Bars',
    desc: 'Under the number',
    preview: (
      <Tile>
        <rect x="7" y="25" width="28" height="4" rx="1" className="fill-green-500" />
        <rect x="36" y="25" width="17" height="4" rx="1" className="fill-amber-500" />
      </Tile>
    ),
  },
  {
    id: 'bars-low',
    label: 'Bars, low',
    desc: 'Beside the number',
    preview: (
      <Tile low>
        <rect x="29" y="18" width="14" height="4" rx="1" className="fill-green-500" />
        <rect x="44" y="18" width="9" height="4" rx="1" className="fill-amber-500" />
      </Tile>
    ),
  },
  {
    id: 'rings',
    label: 'Rings',
    desc: 'Beside the number',
    preview: (
      <Tile>
        <circle cx="42" cy="20" r="9" fill="none" strokeWidth="5" className="stroke-green-500" />
      </Tile>
    ),
  },
  {
    id: 'rings-low',
    label: 'Rings, low',
    desc: 'Beside the number',
    preview: (
      <Tile low>
        <circle cx="45" cy="20" r="6" fill="none" strokeWidth="3.5" className="stroke-green-500" />
      </Tile>
    ),
  },
  {
    id: 'mixed',
    label: 'Mixed',
    desc: 'One per question',
    preview: (
      <Tile>
        <path d="M7 33V26H12V33ZM14 33V20H19V33Z" className="fill-green-500" />
        <path
          d="M29 28L36 22L43 26L53 17"
          fill="none"
          strokeWidth="2"
          className="stroke-brand-500"
        />
      </Tile>
    ),
  },
];

/**
 * A preview wider than an icon keeps its own width, up to the width of its card: five drawings of
 * a tile, 60 by 40 px, in the menu that picks one.
 */
export const WidePreviewsInAMenu: Story = {
  parameters: portalDocsParams.sm(),
  render: () => (
    <div className="flex h-72 items-start justify-center p-6">
      <Popover defaultOpen>
        <Popover.Trigger className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800">
          Display
        </Popover.Trigger>
        <Popover.Content width="w-[36rem] max-w-[calc(100vw-2rem)]" aria-label="Display">
          <p id="tile-look" className="mb-2.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Charts in the tiles
          </p>
          <OptionPicker aria-labelledby="tile-look" options={TILE_LOOKS} defaultValue="bars" />
        </Popover.Content>
      </Popover>
    </div>
  ),
};

const COVER = placeholderCover('OptionCard', 800, 400);

// The room a card gives its content: its own box, less its borders and its padding.
const contentBox = (card: Element) => {
  const { left, right } = card.getBoundingClientRect();
  const style = getComputedStyle(card);
  const side = (name: 'Left' | 'Right') =>
    parseFloat(style[`padding${name}`]) + parseFloat(style[`border${name}Width`]);
  return { left: left + side('Left'), right: right - side('Right') };
};

const previewBox = (radio: Element) => radio.firstElementChild!.getBoundingClientRect();

/**
 * In cards wide enough a drawing is 60px wide; in narrower ones, with an action or not, it shrinks
 * to its card. An icon keeps its square of 40px, whatever its own size.
 */
export const PreviewKeepsItsWidthUpToTheCard: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <div className="w-[600px]">
        <OptionPicker aria-label="Wide cards" options={TILE_LOOKS} />
      </div>
      <div className="w-[340px]">
        <OptionPicker
          aria-label="Narrow cards"
          options={TILE_LOOKS.map((look, i) => (i === 0 ? { ...look, action: 'Edited' } : look))}
        />
      </div>
      <OptionPicker aria-label="Icons" options={[...VIEW_MODES, ICON_STYLES[0]]} />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const radios = (name: string) =>
      within(canvas.getByRole('radiogroup', { name })).getAllByRole('radio');

    for (const radio of radios('Wide cards')) {
      await expect(previewBox(radio).width).toBe(60);
      await expect(within(radio).getByTestId('tile').getBoundingClientRect().width).toBe(60);
    }
    for (const radio of radios('Narrow cards')) {
      const room = contentBox(radio);
      const tile = within(radio).getByTestId('tile').getBoundingClientRect();
      await expect(room.right - room.left).toBeLessThan(60);
      await expect(tile.left).toBeGreaterThanOrEqual(room.left - 0.5);
      await expect(tile.right).toBeLessThanOrEqual(room.right + 0.5);
      await expect(tile.width).toBeGreaterThan(40);
    }
    for (const radio of radios('Icons')) {
      await expect(previewBox(radio).width).toBe(40);
      await expect(previewBox(radio).height).toBe(40);
    }
  },
};

/** The same in right to left. */
export const PreviewKeepsItsWidthInRightToLeft: Story = {
  ...PreviewKeepsItsWidthUpToTheCard,
  tags: ['!dev', '!autodocs'],
  globals: { direction: 'rtl' },
};

/**
 * An image or a drawing with no size of its own keeps its ratio within the 40px of height, and one
 * that sets its own maximum keeps it.
 */
export const ImagePreviewStaysInItsSpace: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <OptionPicker
        aria-label="Covers"
        cols={3}
        options={[
          { id: 'cover', label: 'Cover', preview: <img src={COVER} alt="" /> },
          {
            id: 'small',
            label: 'Small',
            preview: <img src={COVER} alt="" className="max-w-9" />,
          },
          {
            id: 'icon',
            label: 'Icon',
            preview: (
              <svg viewBox="0 0 24 24" className="w-full" aria-hidden>
                <circle cx="12" cy="12" r="12" className="fill-brand-500" />
              </svg>
            ),
          },
        ]}
      />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const [cover, small] = canvas
      .getAllByRole('radio')
      .slice(0, 2)
      .map((radio) => radio.querySelector('img')!);
    await Promise.all([cover.decode(), small.decode()]);
    await expect(cover.getBoundingClientRect().height).toBe(40);
    await expect(cover.getBoundingClientRect().width).toBe(80);
    await expect(small.getBoundingClientRect().width).toBe(36);
    await expect(small.getBoundingClientRect().height).toBe(18);
    // The drawing fills the height, as it did in a square of 40px.
    const disc = canvas.getByRole('radio', { name: 'Icon' }).querySelector('circle')!;
    await expect(disc.getBoundingClientRect().width).toBeCloseTo(40);
    await expect(disc.getBoundingClientRect().height).toBeCloseTo(40);
  },
};
