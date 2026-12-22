import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { frenchLabels } from '../locales/fr/frenchLabels';
import {
  bothDirections,
  directionBox,
  expectFocusBorder,
  expectFocusRing,
  expectNoHorizontalOverflow,
  keyToEnd,
  mobileViewport,
  portalDocsParams,
  startEdge,
} from '../storybook-helpers';
import { NodeGrid } from '../status/NodeGrid';
import type { NodeGridGroup, NodeGridState } from '../status/nodeGridModel';
import type { HealthStatus } from '../status/types';
import { Drawer } from '../ui/Drawer';
import type { FieldSize } from './fieldRecipe';
import { FormRow } from './FormRow';
import { MARK_STYLE_PICKER_LABELS, type MarkStylePickerLabels } from './labels';
import { MarkStylePicker, type MarkStyle } from './MarkStylePicker';

const meta = {
  title: 'Forms/Mark Style Picker',
  component: MarkStylePicker,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof MarkStylePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── Data ─────────────────────────────────────────────────────────────────────

const TEAL_HALF: MarkStyle = { intent: 'teal', fill: 'half', shape: 'square' };

// The states of a Slurm layer, as an app declares them for its NodeGrid.
const SLURM_STATES: readonly NodeGridState[] = [
  { id: 'idle', label: 'Idle', intent: 'success', fill: 'hollow' },
  { id: 'mixed', label: 'Mixed', intent: 'teal', fill: 'half' },
  { id: 'allocated', label: 'Allocated', intent: 'violet' },
  { id: 'drained', label: 'Drained', intent: 'warning', fill: 'hatched' },
  { id: 'down', label: 'Down', intent: 'danger' },
  { id: 'unknown', label: 'Unknown or old data', intent: 'neutral' },
  { id: 'none', label: 'Not a Slurm node', intent: 'neutral', fill: 'dashed' },
];

const STATUS_OF: Record<string, HealthStatus> = {
  idle: 'OK',
  mixed: 'OK',
  allocated: 'OK',
  drained: 'WARN',
  down: 'CRIT',
  unknown: 'UNKNOWN',
  none: 'OK',
};

// Two racks of 24 nodes, the same states on every run.
const PATTERN = [
  'allocated',
  'allocated',
  'mixed',
  'idle',
  'allocated',
  'mixed',
  'drained',
  'allocated',
  'idle',
  'down',
  'allocated',
  'none',
  'mixed',
  'unknown',
];

const SLURM_GROUPS: NodeGridGroup[] = [0, 1].map((rack) => ({
  id: `r${rack + 1}`,
  label: `Rack ${rack + 1}`,
  nodes: Array.from({ length: 24 }, (_, index) => {
    const state = PATTERN[(index * 5 + rack * 3) % PATTERN.length]!;
    return {
      id: `c${String(rack * 24 + index + 1).padStart(3, '0')}`,
      status: STATUS_OF[state]!,
      state,
    };
  }),
}));

const styleOf = ({ intent, fill = 'solid', shape = 'square' }: NodeGridState): MarkStyle => ({
  intent,
  fill,
  shape,
});

// ── Helpers ──────────────────────────────────────────────────────────────────

const page = () => within(document.body);

// The mark a trigger or an option draws, in the box of its StateMark: the first one in it.
const glyphOf = (element: HTMLElement) =>
  element.querySelector<HTMLElement>('span[aria-hidden="true"] > span')!;

const radioNames = (group: HTMLElement) =>
  within(group)
    .getAllByRole('radio')
    .map((radio) => radio.getAttribute('aria-label') ?? radio.textContent);

const checkedIn = (group: HTMLElement) =>
  within(group)
    .getAllByRole('radio')
    .filter((radio) => radio.getAttribute('aria-checked') === 'true');

const InRow = ({ label = 'Mixed', children }: { label?: string; children: ReactNode }) => (
  <div className="max-w-xl">
    <FormRow label={label}>{children}</FormRow>
  </div>
);

// Mounts its children on a click, so a play function can spy on the console before they mount.
const MountOnClick = ({ children }: { children: ReactNode }) => {
  const [shown, setShown] = useState(false);
  return shown ? (
    children
  ) : (
    <button type="button" onClick={() => setShown(true)}>
      Show the picker
    </button>
  );
};

// ── Stories ──────────────────────────────────────────────────────────────────

/** In a FormRow, closed: the mark, the style in words, and a chevron. */
export const Default: Story = {
  args: { defaultValue: TEAL_HALF },
  render: (args) => (
    <InRow>
      <MarkStylePicker {...args} />
    </InRow>
  ),
};

/** Open: a color (the status colors, then the categories), a fill and a shape. */
export const Open: Story = {
  ...Default,
  args: { defaultValue: TEAL_HALF, defaultOpen: true },
  parameters: { ...portalDocsParams.lg(), layout: 'padded' },
};

/** `intents`, `fills` and `shapes` set the options offered, in their order. */
export const Restricted: Story = {
  args: {
    intents: ['success', 'warning', 'danger', 'neutral'],
    fills: ['solid', 'hatched', 'hollow'],
    defaultValue: { intent: 'warning', fill: 'hatched', shape: 'square' },
    defaultOpen: true,
  },
  parameters: { ...portalDocsParams.lg(), layout: 'padded' },
  render: (args) => (
    <InRow label="Drained">
      <MarkStylePicker {...args} />
    </InRow>
  ),
};

const StatesListDemo = () => {
  const [styles, setStyles] = useState<Record<string, MarkStyle>>(() =>
    Object.fromEntries(SLURM_STATES.map((state) => [state.id, styleOf(state)]))
  );
  const states = SLURM_STATES.map(({ id, label }) => ({ id, label, ...styles[id]! }));
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {SLURM_STATES.map(({ id, label }) => (
          <FormRow key={id} label={label} className="py-3">
            <MarkStylePicker
              value={styles[id]}
              onChange={(style) => setStyles((current) => ({ ...current, [id]: style }))}
            />
          </FormRow>
        ))}
      </div>
      <NodeGrid title="Slurm" groups={SLURM_GROUPS} states={states} legend />
    </div>
  );
};

/**
 * The use it is made for: a settings page with one picker per state of a map, beside the map,
 * which takes each picked style as it is (`{ id, label, ...style }`).
 */
export const StatesList: Story = {
  render: () => <StatesListDemo />,
};

// ── Checks ───────────────────────────────────────────────────────────────────

/**
 * A click on a color, a fill and a shape calls `onChange` with the whole style each time, the panel
 * stays open, and the trigger's mark and words follow. The options draw the current style.
 */
export const PickingChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <InRow>
      <MarkStylePicker {...args} />
    </InRow>
  ),
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Mixed Gray, solid, square' });
    await userEvent.click(trigger);
    const panel = await page().findByRole('dialog', { name: 'Mixed' });
    const dialog = within(panel);

    await userEvent.click(dialog.getByRole('radio', { name: 'Teal' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      intent: 'teal',
      fill: 'solid',
      shape: 'square',
    });
    await userEvent.click(dialog.getByRole('radio', { name: 'Half' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      intent: 'teal',
      fill: 'half',
      shape: 'square',
    });
    await userEvent.click(dialog.getByRole('radio', { name: 'Diamond' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      intent: 'teal',
      fill: 'half',
      shape: 'diamond',
    });
    await expect(args.onChange).toHaveBeenCalledTimes(3);

    // Still open, each part checked once.
    await expect(panel).toBeVisible();
    for (const [group, name] of [
      ['Color', 'Teal'],
      ['Fill', 'Half'],
      ['Shape', 'Diamond'],
    ] as const) {
      const checked = checkedIn(dialog.getByRole('radiogroup', { name: group }));
      await expect(checked).toHaveLength(1);
      await expect(checked[0]).toHaveAccessibleName(name);
    }

    // The trigger says it and draws it.
    await expect(trigger).toHaveAccessibleName('Mixed Teal, half, diamond');
    await expect(within(trigger).getByText('Teal, half, diamond')).toBeVisible();
    const mark = getComputedStyle(glyphOf(trigger));
    await expect(mark.backgroundImage).toContain('linear-gradient');
    await expect(mark.rotate).toBe('45deg');

    // A fill option is a mark in the current shape; a shape option, in the current fill.
    await expect(
      getComputedStyle(glyphOf(dialog.getByRole('radio', { name: 'Solid' }))).rotate
    ).toBe('45deg');
    await expect(
      getComputedStyle(glyphOf(dialog.getByRole('radio', { name: 'Circle' }))).backgroundImage
    ).toContain('linear-gradient');
  },
};

/**
 * Each group is one tab stop. The arrow keys move and check within a group, from the status
 * colors into the categories, and Tab goes from the colors to the fills to the shapes.
 */
export const KeyboardChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <InRow>
      <MarkStylePicker />
    </InRow>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^Mixed/ });
    await userEvent.click(trigger);
    const dialog = within(await page().findByRole('dialog', { name: 'Mixed' }));
    for (const group of ['Color', 'Fill', 'Shape']) {
      const radios = within(dialog.getByRole('radiogroup', { name: group })).getAllByRole('radio');
      await expect(radios.filter((radio) => radio.tabIndex === 0)).toHaveLength(1);
    }

    const expectAt = async (name: string) => {
      const radio = dialog.getByRole('radio', { name });
      await expect(radio).toHaveFocus();
      await expect(radio).toHaveAttribute('aria-checked', 'true');
    };
    // Gray ends the status colors; the next color is the first category.
    await waitFor(() => expect(dialog.getByRole('radio', { name: 'Gray' })).toHaveFocus());
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expectAt('Teal');
    await userEvent.keyboard('{ArrowDown}');
    await expectAt('Violet');

    await userEvent.tab();
    await expectAt('Solid');
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expectAt('Hatched');

    await userEvent.tab();
    await expectAt('Square');
    await userEvent.keyboard('{ArrowDown}');
    await expectAt('Diamond');

    await userEvent.tab({ shift: true });
    await expectAt('Hatched');
    await expect(trigger).toHaveAccessibleName('Mixed Violet, hatched, diamond');
  },
};

/** Escape closes the panel and gives the focus back to the trigger; a click outside closes it. */
export const DismissChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onOpenChange: fn() },
  render: (args) => (
    <div className="grid gap-4">
      <p>Elsewhere on the page</p>
      <InRow>
        <MarkStylePicker {...args} />
      </InRow>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^Mixed/ });
    await userEvent.click(trigger);
    await page().findByRole('dialog', { name: 'Mixed' });
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(trigger);
    await page().findByRole('dialog', { name: 'Mixed' });
    await userEvent.click(canvas.getByText('Elsewhere on the page'));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

/**
 * Open on mount, the panel leaves the focus where it is, as every floating panel does. Opened by
 * the trigger, it puts the focus on the checked color, and the page does not scroll.
 */
export const OpensOnTheCheckedColorChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultValue: { intent: 'pink', fill: 'solid', shape: 'circle' }, defaultOpen: true },
  render: (args) => (
    <div>
      <div className="h-[60vh]" />
      <InRow>
        <MarkStylePicker {...args} />
      </InRow>
      <div className="h-[120vh]" />
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = await page().findByRole('dialog', { name: 'Mixed' });
    await expect(within(panel).getByRole('radio', { name: 'Pink' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    await expect(panel.contains(document.activeElement)).toBe(false);

    const trigger = canvas.getByRole('button', { name: /^Mixed/ });
    await userEvent.click(trigger);
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());

    window.scrollTo(0, 80);
    await waitFor(() => expect(window.scrollY).toBe(80));
    // The panel is fixed and in view, so the page would not scroll anyway: the call itself says
    // the focus was moved without scrolling.
    const focus = spyOn(HTMLElement.prototype, 'focus');
    try {
      await userEvent.click(trigger);
      const reopened = within(await page().findByRole('dialog', { name: 'Mixed' }));
      const pink = reopened.getByRole('radio', { name: 'Pink' });
      await waitFor(() => expect(pink).toHaveFocus());
      const calls = focus.mock.calls.filter((_, index) => focus.mock.contexts[index] === pink);
      await expect(calls[0]).toEqual([{ preventScroll: true }]);
    } finally {
      focus.mockRestore();
    }
    await expect(window.scrollY).toBe(80);
  },
};

/**
 * The trigger is named by its field's label, then the style in words; with no label at all, by
 * "Mark style". The panel is a dialog named by the field. The words follow the labels.
 */
export const NamingChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="grid max-w-xl gap-4">
      <FormRow label="Mixed" description="Some of their CPUs are allocated.">
        <MarkStylePicker defaultValue={TEAL_HALF} />
      </FormRow>
      <MarkStylePicker defaultValue={TEAL_HALF} />
      <MarkStylePicker defaultValue={TEAL_HALF} aria-label="Idle nodes" />
      <LabelsProvider labels={frenchLabels} locale="fr-FR">
        <MarkStylePicker defaultValue={TEAL_HALF} />
      </LabelsProvider>
    </div>
  ),
  play: async ({ canvas }) => {
    const inRow = canvas.getByRole('button', { name: 'Mixed Teal, half, square' });
    await expect(inRow).toHaveAccessibleDescription('Some of their CPUs are allocated.');
    await expect(inRow).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(inRow).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(inRow);
    await page().findByRole('dialog', { name: 'Mixed' });
    await expect(inRow).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(inRow).toHaveAttribute('aria-expanded', 'false'));

    const alone = canvas.getByRole('button', { name: 'Mark style Teal, half, square' });
    await userEvent.click(alone);
    await page().findByRole('dialog', { name: 'Mark style' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());

    const named = canvas.getByRole('button', { name: 'Idle nodes Teal, half, square' });
    await userEvent.click(named);
    await page().findByRole('dialog', { name: 'Idle nodes' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());

    const french = canvas.getByRole('button', {
      name: 'Style de marque Sarcelle, moitié, carré',
    });
    await expect(within(french).getByText('Sarcelle, moitié, carré')).toBeVisible();
    await userEvent.click(french);
    const dialog = within(await page().findByRole('dialog', { name: 'Style de marque' }));
    for (const group of ['Couleur', 'Remplissage', 'Forme']) {
      await expect(dialog.getByRole('radiogroup', { name: group })).toBeVisible();
    }
    await expect(dialog.getByText('Couleurs d’état')).toBeVisible();
    await expect(dialog.getByText('Catégories')).toBeVisible();
    await expect(dialog.getByRole('radio', { name: 'Sarcelle' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
  },
};

// A host that owns the value and the open state, and builds the value anew on every render.
const ControlledHost = ({
  onChange,
  onOpenChange,
}: {
  onChange: (style: MarkStyle) => void;
  onOpenChange: (open: boolean) => void;
}) => {
  const [style, setStyle] = useState<MarkStyle>({
    intent: 'neutral',
    fill: 'solid',
    shape: 'square',
  });
  const [open, setOpen] = useState(false);
  return (
    <div className="grid justify-items-start gap-3">
      <button
        type="button"
        onClick={() => setStyle({ intent: 'pink', fill: 'hollow', shape: 'circle' })}
      >
        Reset to pink
      </button>
      <button type="button" onClick={() => setOpen(true)}>
        Open from the host
      </button>
      <InRow>
        <MarkStylePicker
          value={{ ...style }}
          onChange={(next) => {
            onChange(next);
            setStyle(next);
          }}
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
        />
      </InRow>
    </div>
  );
};

/**
 * With `value` held by the host, a pick calls `onChange` and the trigger shows what the host passes
 * back; the arrow keys keep the focus while the host renders again. The same for `open`.
 */
export const ControlledChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), onOpenChange: fn() },
  render: (args) => <ControlledHost onChange={args.onChange!} onOpenChange={args.onOpenChange!} />,
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^Mixed/ });
    await userEvent.click(canvas.getByRole('button', { name: 'Reset to pink' }));
    await expect(trigger).toHaveAccessibleName('Mixed Pink, hollow, circle');
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.click(trigger);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    const dialog = within(await page().findByRole('dialog', { name: 'Mixed' }));
    await waitFor(() => expect(dialog.getByRole('radio', { name: 'Pink' })).toHaveFocus());

    await userEvent.click(dialog.getByRole('radio', { name: 'Teal' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      intent: 'teal',
      fill: 'hollow',
      shape: 'circle',
    });
    await expect(trigger).toHaveAccessibleName('Mixed Teal, hollow, circle');

    await userEvent.keyboard('{ArrowDown}');
    await expect(dialog.getByRole('radio', { name: 'Violet' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(dialog.getByRole('radio', { name: 'Orange' })).toHaveFocus();
    await expect(dialog.getByRole('radio', { name: 'Orange' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    await expect(trigger).toHaveAccessibleName('Mixed Orange, hollow, circle');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    await userEvent.click(canvas.getByRole('button', { name: 'Open from the host' }));
    const reopened = within(await page().findByRole('dialog', { name: 'Mixed' }));
    await waitFor(() => expect(reopened.getByRole('radio', { name: 'Orange' })).toHaveFocus());
  },
};

// A host that hands new lists on every render, with a value the lists leave out.
const RestrictedHost = () => {
  const [tick, setTick] = useState(0);
  return (
    <div className="grid justify-items-start gap-3">
      <button type="button" onClick={() => setTick((count) => count + 1)}>
        Tick
      </button>
      <p>Tick {tick}</p>
      <InRow label="Drained">
        <MarkStylePicker
          intents={['neutral', 'danger', 'warning', 'success']}
          fills={['hollow', 'hatched', 'solid']}
          defaultValue={{ intent: 'teal', fill: 'half', shape: 'square' }}
        />
      </InRow>
    </div>
  );
};

/**
 * Restricted lists show only their options, in their order. A value outside them is still shown
 * on the trigger, no option of that part is checked, the panel opens on the first color, and the
 * picker warns once, however often its host hands it new lists.
 */
export const RestrictedListsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <MountOnClick>
      <RestrictedHost />
    </MountOnClick>
  ),
  play: async ({ canvas }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Show the picker' }));
      const trigger = await canvas.findByRole('button', { name: 'Drained Teal, half, square' });
      await waitFor(() => expect(warn).toHaveBeenCalled());
      await expect(warn.mock.calls[0]![0]).toContain('intent "teal", fill "half"');

      await userEvent.click(canvas.getByRole('button', { name: 'Tick' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Tick' }));
      await expect(await canvas.findByText('Tick 2')).toBeVisible();

      await userEvent.click(trigger);
      const dialog = within(await page().findByRole('dialog', { name: 'Drained' }));
      const colors = dialog.getByRole('radiogroup', { name: 'Color' });
      const fills = dialog.getByRole('radiogroup', { name: 'Fill' });
      const shapes = dialog.getByRole('radiogroup', { name: 'Shape' });
      await expect(radioNames(colors)).toEqual(['Gray', 'Red', 'Amber', 'Green']);
      await expect(radioNames(fills)).toEqual(['Hollow', 'Hatched', 'Solid']);
      await expect(radioNames(shapes)).toEqual(['Square', 'Diamond', 'Circle']);
      // No category color is offered, so their line and its heading are left out.
      await expect(dialog.queryByText('Categories')).toBeNull();

      await expect(checkedIn(colors)).toHaveLength(0);
      await expect(checkedIn(fills)).toHaveLength(0);
      await expect(checkedIn(shapes)).toHaveLength(1);
      await waitFor(() => expect(dialog.getByRole('radio', { name: 'Gray' })).toHaveFocus());
      await expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  },
};

// Styles as an app reads them back from storage: a fill and a shape this version does not know,
// a style saved with a color only, a color of a later version.
const STORED = [
  { name: 'Unknown fill', value: { intent: 'teal', fill: 'bogus', shape: 'hexagon' } },
  { name: 'Color only', value: { intent: 'pink' } },
  { name: 'Unknown color', value: { intent: 'mauve', fill: 'hollow', shape: 'circle' } },
] as unknown as readonly { name: string; value: MarkStyle }[];

// A host that hands its stored styles again on every render.
const StoredHost = ({ onChange }: { onChange: (style: MarkStyle) => void }) => {
  const [tick, setTick] = useState(0);
  return (
    <div className="grid max-w-xl gap-3">
      <button type="button" onClick={() => setTick((count) => count + 1)}>
        Tick
      </button>
      <p>Tick {tick}</p>
      {STORED.map(({ name, value }) => (
        <FormRow key={name} label={name}>
          <MarkStylePicker value={{ ...value }} onChange={onChange} />
        </FormRow>
      ))}
    </div>
  );
};

/**
 * A style read back from storage may lack a part, or name one this version does not know. The
 * picker still draws: a missing or unknown fill reads as solid and a shape as square, as NodeGrid
 * draws them, and an unknown color is drawn gray and written as its key. It warns once, naming
 * the part, and a pick gives a whole style.
 */
export const StoredStyleChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <MountOnClick>
      <StoredHost onChange={args.onChange!} />
    </MountOnClick>
  ),
  play: async ({ args, canvas }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Show the picker' }));
      const unknownFill = await canvas.findByRole('button', {
        name: 'Unknown fill Teal, solid, square',
      });
      const colorOnly = canvas.getByRole('button', { name: 'Color only Pink, solid, square' });
      const unknownColor = canvas.getByRole('button', {
        name: 'Unknown color mauve, hollow, circle',
      });
      for (const trigger of [unknownFill, colorOnly, unknownColor]) {
        const mark = glyphOf(trigger);
        const style = getComputedStyle(mark);
        await expect(mark.getBoundingClientRect().width).toBeGreaterThan(0);
        // Painted: a fill, or the border of a hollow mark.
        await expect(
          style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.borderTopWidth !== '0px'
        ).toBe(true);
      }

      // One warning per picker, naming its parts, however often the host renders again.
      await userEvent.click(canvas.getByRole('button', { name: 'Tick' }));
      await expect(await canvas.findByText('Tick 1')).toBeVisible();
      await waitFor(() => expect(warn).toHaveBeenCalledTimes(3));
      await expect(warn.mock.calls.map(([message]) => String(message))).toEqual(
        expect.arrayContaining([
          expect.stringContaining('fill "bogus", shape "hexagon"'),
          expect.stringContaining('no fill, no shape'),
          expect.stringContaining('intent "mauve"'),
        ])
      );

      // The missing fill reads as solid in the panel too, and a pick gives a whole style.
      await userEvent.click(colorOnly);
      const dialog = within(await page().findByRole('dialog', { name: 'Color only' }));
      await expect(dialog.getByRole('radio', { name: 'Solid' })).toHaveAttribute(
        'aria-checked',
        'true'
      );
      await userEvent.click(dialog.getByRole('radio', { name: 'Violet' }));
      await expect(args.onChange).toHaveBeenLastCalledWith({
        intent: 'violet',
        fill: 'solid',
        shape: 'square',
      });
      await expect(warn).toHaveBeenCalledTimes(3);
    } finally {
      warn.mockRestore();
    }
  },
};

// Every style in words, in a language: what the trigger may have to show.
const everyStyle = (labels: MarkStylePickerLabels) =>
  Object.values(labels.intents).flatMap((color) =>
    Object.values(labels.fills).flatMap((fill) =>
      Object.values(labels.shapes).map((shape) => labels.value(color, fill, shape))
    )
  );

// The element of the words: the last id the trigger is labelled by.
const wordsOf = (trigger: HTMLElement) =>
  document.getElementById(trigger.getAttribute('aria-labelledby')!.split(' ').at(-1)!)!;

const SIZES: readonly FieldSize[] = ['sm', 'md', 'lg'];

/**
 * The trigger keeps one width, whatever its words, so the panel under it stays in place while
 * the parts are picked in a row. At each size that width holds the words of every style, in
 * English and in French.
 */
export const StableWidthChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="grid gap-4">
      <InRow>
        <MarkStylePicker />
      </InRow>
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap gap-4">
          <MarkStylePicker size={size} aria-label={`English ${size}`} />
          <LabelsProvider labels={frenchLabels} locale="fr-FR">
            <MarkStylePicker size={size} aria-label={`French ${size}`} />
          </LabelsProvider>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^Mixed/ });
    const before = trigger.getBoundingClientRect();
    await userEvent.click(trigger);
    const panel = await page().findByRole('dialog', { name: 'Mixed' });
    const panelStart = startEdge(panel.getBoundingClientRect());
    const dialog = within(panel);
    for (const name of ['Violet', 'Hatched', 'Diamond']) {
      await userEvent.click(dialog.getByRole('radio', { name }));
      await expect(startEdge(trigger.getBoundingClientRect())).toBe(startEdge(before));
    }
    await expect(trigger).toHaveAccessibleName('Mixed Violet, hatched, diamond');
    await expect(trigger.getBoundingClientRect().width).toBe(before.width);
    // Two frames: time for the panel to be measured again, had the trigger moved.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await expect(startEdge(panel.getBoundingClientRect())).toBe(panelStart);

    await document.fonts.ready;
    const context = document.createElement('canvas').getContext('2d')!;
    for (const size of SIZES) {
      for (const [language, labels] of [
        ['English', MARK_STYLE_PICKER_LABELS],
        ['French', frenchLabels.markStylePicker],
      ] as const) {
        const words = wordsOf(
          canvas.getByRole('button', { name: new RegExp(`^${language} ${size} `) })
        );
        const font = getComputedStyle(words);
        context.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
        const widest = Math.max(
          ...everyStyle(labels).map((text) => context.measureText(text).width)
        );
        await expect(widest, `the widest ${language} words at ${size}`).toBeLessThanOrEqual(
          words.clientWidth
        );
      }
    }
  },
};

/** The trigger shows the focus with the field's border; an option with the ring. */
export const FocusRingChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultValue: TEAL_HALF },
  render: (args) => (
    <InRow>
      <MarkStylePicker {...args} />
    </InRow>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^Mixed/ });
    await expectFocusBorder(trigger);
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = within(await page().findByRole('dialog', { name: 'Mixed' }));
    const teal = dialog.getByRole('radio', { name: 'Teal' });
    await waitFor(() => expect(teal).toHaveFocus());
    await expectFocusRing(teal);
    await userEvent.tab();
    await expectFocusRing(dialog.getByRole('radio', { name: 'Half' }));
  },
};

/** On a phone, the open panel stays in the viewport and the page does not scroll sideways. */
export const MobileChecks: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Mixed/ }));
    const panel = await page().findByRole('dialog', { name: 'Mixed' });
    const box = panel.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(0);
    await expect(box.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
    expectNoHorizontalOverflow();
  },
};

/**
 * The panel opens at the start side of the trigger, its right edges in right to left, and the
 * arrow keys follow the reading direction: ArrowLeft checks the next color in right to left.
 */
export const RightToLeftChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <MarkStylePicker defaultValue={TEAL_HALF} />),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const trigger = within(directionBox(canvasElement, dir)).getByRole('button');
      await userEvent.click(trigger);
      const panel = await page().findByRole('dialog', { name: 'Mark style' });
      const t = trigger.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      if (dir === 'rtl') await expect(Math.round(p.right)).toBe(Math.round(t.right));
      else await expect(Math.round(p.left)).toBe(Math.round(t.left));

      const dialog = within(panel);
      await waitFor(() => expect(dialog.getByRole('radio', { name: 'Teal' })).toHaveFocus());
      await userEvent.keyboard(dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}');
      await expect(dialog.getByRole('radio', { name: 'Violet' })).toHaveFocus();
      await expect(dialog.getByRole('radio', { name: 'Violet' })).toHaveAttribute(
        'aria-checked',
        'true'
      );
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(page().queryByRole('dialog', { name: 'Mark style' })).toBeNull());
    }
  },
};

/** In a Drawer, the panel opens inside it, and Escape closes the panel and not the Drawer. */
export const InsideADrawerChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultValue: TEAL_HALF },
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    return (
      <Drawer open={open} onClose={() => setOpen(false)}>
        <Drawer.Header title="Slurm states" />
        <Drawer.Body>
          <FormRow label="Mixed">
            <MarkStylePicker {...args} />
          </FormRow>
        </Drawer.Body>
      </Drawer>
    );
  },
  play: async () => {
    const drawer = await page().findByRole('dialog', { name: 'Slurm states' });
    await userEvent.click(within(drawer).getByRole('button', { name: /^Mixed/ }));
    const panel = await page().findByRole('dialog', { name: 'Mixed' });
    await expect(drawer.contains(panel)).toBe(true);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog', { name: 'Mixed' })).toBeNull());
    await expect(page().getByRole('dialog', { name: 'Slurm states' })).toBeVisible();
  },
};
