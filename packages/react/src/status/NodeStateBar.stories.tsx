import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import type { NodeGridFill, NodeGridState } from './nodeGridModel';
import { NodeStateBar } from './NodeStateBar';

// The Slurm states of a partition: occupancy reads without the colour (hollow, half, solid).
const SLURM: NodeGridState[] = [
  { id: 'idle', label: 'Idle', intent: 'success', fill: 'hollow' },
  { id: 'mixed', label: 'Mixed', intent: 'success', fill: 'half' },
  { id: 'allocated', label: 'Allocated', intent: 'success' },
  { id: 'drained', label: 'Drained', intent: 'warning', fill: 'hatched' },
  { id: 'down', label: 'Down', intent: 'danger' },
  { id: 'unknown', label: 'Not a Slurm node', intent: 'neutral', fill: 'dashed' },
];

const COUNTS = { idle: 6, mixed: 4, allocated: 18, drained: 2, down: 1 };

const meta = {
  title: 'Monitoring/Node State Bar',
  component: NodeStateBar,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { states: SLURM, counts: COUNTS },
} satisfies Meta<typeof NodeStateBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** As wide as its parent, a segment per state with nodes, in the look of the state's marks. */
export const Default: Story = {};

/** A `max-w-*` class caps it, for a table cell or a card's header. */
export const MaxWidth: Story = {
  args: { className: 'max-w-72' },
};

const FILLS: NodeGridFill[] = ['solid', 'hatched', 'half', 'hollow', 'dashed'];
const FILL_STATES: NodeGridState[] = FILLS.map((fill) => ({
  id: fill,
  label: fill,
  intent: 'info',
  fill,
}));

/** Every fill of NodeGrid, one segment each. */
export const EveryFill: Story = {
  args: {
    states: FILL_STATES,
    counts: Object.fromEntries(FILLS.map((fill) => [fill, 1])),
  },
};

/** No node in any state: an empty track, named `No nodes`. */
export const Empty: Story = {
  args: { counts: {} },
};

// ── Checks ───────────────────────────────────────────────────────────────────

export const NamedByItsStates: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    // In the order of the states, zero and missing counts left out.
    const bar = canvas.getByRole('img', {
      name: 'Idle 6, Mixed 4, Allocated 18, Drained 2, Down 1',
    });
    const segments = bar.querySelectorAll<HTMLElement>('[data-state]');
    await expect([...segments].map((s) => s.dataset.state)).toEqual([
      'idle',
      'mixed',
      'allocated',
      'drained',
      'down',
    ]);
    // The colour is the data: forced colors leave it alone.
    for (const segment of segments) {
      await expect(getComputedStyle(segment.firstElementChild!).forcedColorAdjust).toBe('none');
    }
  },
};

export const SegmentsShareTheWidthByCount: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 402 }}>
      <NodeStateBar states={SLURM} counts={{ idle: 1, allocated: 3 }} />
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('img');
    await expect(bar.getBoundingClientRect().width).toBe(402);
    const [idle, allocated] = bar.querySelectorAll('[data-state]');
    // 400px once the 2px gap is out: 100 and 300.
    await expect(idle.getBoundingClientRect().width).toBeCloseTo(100, 0);
    await expect(allocated.getBoundingClientRect().width).toBeCloseTo(300, 0);
  },
};

export const OneNodeStaysVisible: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 300 }}>
      <NodeStateBar states={SLURM} counts={{ allocated: 5000, down: 1 }} />
    </div>
  ),
  play: async ({ canvas }) => {
    const down = canvas.getByRole('img').querySelector('[data-state="down"]')!;
    await expect(down.getBoundingClientRect().width).toBeGreaterThanOrEqual(4);
  },
};

export const MaxWidthCapsIt: Story = {
  ...MaxWidth,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img').getBoundingClientRect().width).toBeLessThanOrEqual(288);
  },
};

export const EmptyIsNamed: Story = {
  ...Empty,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('img', { name: 'No nodes' });
    await expect(bar.querySelectorAll('[data-state]')).toHaveLength(0);
    await expect(bar.getBoundingClientRect().height).toBe(12);
  },
};

/** The provider's French names the bar, and the bar's own `labels` win over the provider's. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        nodeStateBar: {
          count: (label, count) => `${label} : ${count}`,
          summary: (parts) => parts.join(' ; '),
          empty: 'Aucun nœud',
        },
      }}
    >
      <div className="space-y-4">
        <div role="group" aria-label="Partition">
          <NodeStateBar
            states={[
              { id: 'idle', label: 'Inactif', intent: 'success', fill: 'hollow' },
              { id: 'alloc', label: 'Alloué', intent: 'success' },
            ]}
            counts={{ idle: 6, alloc: 4 }}
          />
        </div>
        <div role="group" aria-label="Vide">
          <NodeStateBar states={SLURM} counts={{}} labels={{ empty: 'Rien' }} />
        </div>
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const partition = within(canvas.getByRole('group', { name: 'Partition' }));
    await expect(partition.getByRole('img', { name: 'Inactif : 6 ; Alloué : 4' })).toBeVisible();
    const empty = within(canvas.getByRole('group', { name: 'Vide' }));
    await expect(empty.getByRole('img', { name: 'Rien' })).toBeVisible();
  },
};
