import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectBeyondEnd,
  expectFocusRing,
  expectGraphicContrast,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectReadsLeftToRight,
  inDirection,
  inEachTheme,
  keyToEnd,
  keyToStart,
  mobileViewport,
  portalDocsParams,
  startOffset,
  withCanvasPadding,
} from '../storybook-helpers';
import { SegmentedControl } from '../forms/SegmentedControl';
import { Card } from '../ui/Card';
import { NodeGrid, type NodeGridProps } from './NodeGrid';
import { nodeGridStateClass } from './nodeGridLook';
import { StateMark } from './StateMark';
import type {
  NodeGridFill,
  NodeGridGroup,
  NodeGridIntent,
  NodeGridMark,
  NodeGridMarker,
  NodeGridNode,
  NodeGridState,
} from './nodeGridModel';
import type { HealthStatus } from './types';
import { LabelsProvider } from '../labels/LabelsProvider';

// ── Data ─────────────────────────────────────────────────────────────────────

// A seeded generator: the same grid on every run, in every capture.
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const DETAIL = {
  CRIT: ['No answer for 3 checks', 'Disk 98% full', 'Power supply lost', 'Fan failure'],
  WARN: ['Load above 8 for 15 minutes', 'Temperature 78 °C', 'Memory 91% used'],
  OK: ['Up 41 days'],
} as const;

// Three rooms, 136 nodes: 40 critical, 19 warning, 77 OK.
const ROOMS = [
  { id: 'a', label: 'Room A', total: 72, crit: 30, warn: 12 },
  { id: 'b', label: 'Room B', total: 40, crit: 8, warn: 5 },
  { id: 'c', label: 'Room C', total: 24, crit: 2, warn: 2 },
];

const GROUPS: NodeGridGroup[] = (() => {
  const random = seeded(7);
  return ROOMS.map(({ id, label, total, crit, warn }) => {
    const statuses = Array.from({ length: total }, (_, index): 'CRIT' | 'WARN' | 'OK' =>
      index < crit ? 'CRIT' : index < crit + warn ? 'WARN' : 'OK'
    );
    for (let index = statuses.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [statuses[index], statuses[other]] = [statuses[other]!, statuses[index]!];
    }
    return {
      id,
      label,
      nodes: statuses.map((status, index) => {
        const number = String(index + 1).padStart(2, '0');
        const details = DETAIL[status];
        return {
          id: `${id}-${number}`,
          label: `node-${id}-${number}`,
          status,
          detail: details[index % details.length],
        };
      }),
    };
  });
})();

const ALL_NODES = GROUPS.flatMap((group) => group.nodes);
const firstWith = (status: HealthStatus) => ALL_NODES.find((node) => node.status === status)!;
const nameOf = (node: (typeof ALL_NODES)[number], word: string) => `${node.label}, ${word}`;

const SHAPES = { CRIT: 'square', WARN: 'diamond', OK: 'circle' } as const;

// A cluster of 488 hosts in six groups, read through five layers: what a mark says about a host
// changes with the layer. Each layer declares its states, and each host names one, keeping a
// status for the counts.
const FUNCTIONS = [
  { id: 'fn_compute', size: 384, prefix: 'c', slurm: true, wide: true },
  { id: 'fn_gpu', size: 64, prefix: 'g', slurm: true, wide: true },
  { id: 'fn_storage', size: 24, prefix: 's', slurm: false, wide: false },
  { id: 'fn_login', size: 8, prefix: 'l', slurm: true, wide: false },
  { id: 'fn_management', size: 4, prefix: 'mg', slurm: false, wide: false },
  { id: 'fn_service', size: 4, prefix: 'sv', slurm: false, wide: false },
];

type Host = {
  name: string;
  fn: string;
  rack: number;
  supervision: 'ok' | 'error' | 'maintenance' | 'unknown';
  hiddenError: boolean;
  power: 'on' | 'off' | 'bmc' | 'unknown';
  slurm: 'idle' | 'mixed' | 'allocated' | 'drained' | 'down' | 'unknown' | 'none';
  alert: 'critical' | 'warning' | 'none';
};

const HOSTS: Host[] = (() => {
  const random = seeded(11);
  const pick = <T extends string>(odds: readonly (readonly [T, number])[], rest: T): T => {
    let roll = random();
    for (const [value, chance] of odds) {
      if (roll < chance) return value;
      roll -= chance;
    }
    return rest;
  };
  return FUNCTIONS.flatMap(({ id, size, prefix, slurm }) =>
    Array.from({ length: size }, (_, index): Host => {
      const supervision = pick(
        [
          ['maintenance', 0.03],
          ['error', 0.02],
          ['unknown', 0.01],
        ] as const,
        'ok'
      );
      const power = pick(
        [
          ['off', 0.02],
          ['bmc', 0.005],
          ['unknown', 0.01],
        ] as const,
        'on'
      );
      const running = pick(
        [
          ['drained', 0.03],
          ['down', 0.02],
          ['unknown', 0.01],
          ['idle', 0.3],
          ['mixed', 0.2],
        ] as const,
        'allocated'
      );
      return {
        name: `${prefix}${String(index + 1).padStart(3, '0')}`,
        fn: id,
        rack: Math.floor(index / 32) + 1,
        supervision,
        // An error the maintenance hides: the federated layer keeps it as a marker.
        hiddenError: supervision === 'maintenance' && random() < 0.4,
        power,
        slurm: !slurm ? 'none' : power === 'off' ? 'down' : running,
        alert: pick(
          [
            ['critical', 0.03],
            ['warning', 0.06],
          ] as const,
          'none'
        ),
      };
    })
  );
})();

type Layer = 'federated' | 'supervision' | 'power' | 'slurm' | 'alerts';

type LayerView = {
  label: string;
  states: NodeGridState[];
  markers?: NodeGridMarker[];
  node: (host: Host) => Pick<NodeGridNode, 'status' | 'state' | 'marker'>;
};

const UNKNOWN_STATE: NodeGridState = {
  id: 'unknown',
  label: 'Unknown or old data',
  intent: 'neutral',
};

const SUPERVISION_STATUS = {
  ok: 'OK',
  error: 'CRIT',
  maintenance: 'INFO',
  unknown: 'UNKNOWN',
} as const satisfies Record<Host['supervision'], HealthStatus>;

const SUPERVISION_STATES: NodeGridState[] = [
  { id: 'ok', label: 'OK', intent: 'success' },
  { id: 'error', label: 'Error', intent: 'danger' },
  { id: 'maintenance', label: 'Maintenance', intent: 'info', fill: 'hatched' },
];

const LAYERS: Record<Layer, LayerView> = {
  federated: {
    label: 'Federated',
    states: [...SUPERVISION_STATES, UNKNOWN_STATE],
    markers: [{ id: 'hidden', label: 'Error under maintenance', intent: 'danger' }],
    node: (host) => {
      const state = host.power === 'bmc' ? 'error' : host.supervision;
      return {
        status: SUPERVISION_STATUS[state],
        state,
        ...(host.hiddenError ? { marker: 'hidden' } : {}),
      };
    },
  },
  supervision: {
    label: 'Supervision',
    states: [...SUPERVISION_STATES, { ...UNKNOWN_STATE, label: 'Never probed' }],
    node: (host) => ({ status: SUPERVISION_STATUS[host.supervision], state: host.supervision }),
  },
  power: {
    label: 'Power',
    states: [
      { id: 'on', label: 'On', intent: 'success' },
      // Not a fault: a ring, never an error color.
      { id: 'off', label: 'Off', intent: 'neutral', fill: 'hollow' },
      { id: 'bmc', label: 'BMC error', intent: 'danger' },
      UNKNOWN_STATE,
    ],
    node: (host) => ({
      status: ({ on: 'OK', off: 'INFO', bmc: 'CRIT', unknown: 'UNKNOWN' } as const)[host.power],
      state: host.power,
    }),
  },
  slurm: {
    label: 'Slurm',
    states: [
      { id: 'idle', label: 'Idle', intent: 'success', fill: 'hollow' },
      { id: 'mixed', label: 'Mixed', intent: 'teal', fill: 'half' },
      { id: 'allocated', label: 'Allocated', intent: 'violet' },
      { id: 'drained', label: 'Drained', intent: 'warning', fill: 'hatched' },
      { id: 'down', label: 'Down', intent: 'danger' },
      UNKNOWN_STATE,
      { id: 'none', label: 'Not a Slurm node', intent: 'neutral', fill: 'dashed' },
    ],
    node: (host) => ({
      status: (
        {
          idle: 'OK',
          mixed: 'OK',
          allocated: 'OK',
          drained: 'WARN',
          down: 'CRIT',
          unknown: 'UNKNOWN',
          none: 'OK',
        } as const
      )[host.slurm],
      state: host.slurm,
    }),
  },
  alerts: {
    label: 'Alerts',
    states: [
      { id: 'critical', label: 'Critical', intent: 'danger' },
      { id: 'warning', label: 'Warning', intent: 'warning' },
      { id: 'none', label: 'No alert', intent: 'neutral', fill: 'hollow' },
    ],
    node: (host) => ({
      status: ({ critical: 'CRIT', warning: 'WARN', none: 'OK' } as const)[host.alert],
      state: host.alert,
    }),
  },
};

const LAYER_IDS = Object.keys(LAYERS) as Layer[];

// The groups of each layer, built once: the hosts, by function, in the order of the cluster.
const LAYER_GROUPS = Object.fromEntries(
  LAYER_IDS.map((layer) => [
    layer,
    FUNCTIONS.map(({ id, wide }) => ({
      id,
      label: id,
      wide,
      nodes: HOSTS.filter((host) => host.fn === id).map((host) => ({
        id: host.name,
        ...LAYERS[layer].node(host),
        detail: `${host.fn} · rack ${host.rack}`,
      })),
    })),
  ])
) as Record<Layer, NodeGridGroup[]>;

// Every intent in each fill and on each shape: the states of the `Fills` story.
const INTENTS: NodeGridIntent[] = [
  'success',
  'warning',
  'danger',
  'info',
  'neutral',
  'teal',
  'violet',
  'orange',
  'pink',
  'indigo',
];
const FILLS: NodeGridFill[] = ['solid', 'hatched', 'half', 'hollow', 'dashed'];
const MARK_SHAPES: NodeGridMark[] = ['square', 'diamond', 'circle'];
const INTENT_STATUS: Record<NodeGridIntent, HealthStatus> = {
  success: 'OK',
  warning: 'WARN',
  danger: 'CRIT',
  info: 'INFO',
  neutral: 'UNKNOWN',
  teal: 'OK',
  violet: 'OK',
  orange: 'OK',
  pink: 'OK',
  indigo: 'OK',
};
const capitalized = (word: string) => word[0]!.toUpperCase() + word.slice(1);

const FILL_STATES: NodeGridState[] = FILLS.flatMap((fill) =>
  MARK_SHAPES.flatMap((shape) =>
    INTENTS.map((intent) => ({
      id: `${intent}-${fill}-${shape}`,
      label: `${capitalized(intent)} ${fill} ${shape}`,
      intent,
      fill,
      shape,
    }))
  )
);
const FLAG: NodeGridMarker = { id: 'flag', label: 'Flagged', intent: 'danger' };

// One group per fill: every intent on each shape, then the same with a marker.
const FILL_GROUPS: NodeGridGroup[] = FILLS.map((fill) => ({
  id: fill,
  label: capitalized(fill),
  nodes: [false, true].flatMap((flagged) =>
    MARK_SHAPES.flatMap((shape) =>
      INTENTS.map((intent) => ({
        id: `${fill}-${shape}-${intent}${flagged ? '-flagged' : ''}`,
        label: `${intent}-${shape}`,
        status: INTENT_STATUS[intent],
        state: `${intent}-${fill}-${shape}`,
        ...(flagged ? { marker: FLAG.id } : {}),
      }))
    )
  ),
}));

const meta = {
  title: 'Monitoring/Node Grid',
  component: NodeGrid,
  parameters: portalDocsParams.md(),
  decorators: [withCanvasPadding],
  tags: ['autodocs'],
  args: { groups: GROUPS, title: 'Node health' },
} satisfies Meta<typeof NodeGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── Stories ──────────────────────────────────────────────────────────────────

/**
 * Three rooms and 136 nodes, one mark each, in the order given. The counts at the end of the
 * header come from every node. Hover or focus a node for its tooltip.
 */
export const Default: Story = {};

/**
 * `show="alerting"` draws the nodes that are not OK, as an operations card does. The 77 OK nodes
 * are still counted in the header, and a room with nothing to show is left out.
 */
export const AlertingOnly: Story = { args: { show: 'alerting' } };

/**
 * `marks` picks the shape of each status: here critical stays a square, warning is a diamond
 * and OK is a circle, so the grid reads without the colors. Every status is a square until
 * the host says otherwise.
 */
export const Shapes: Story = { args: { marks: SHAPES } };

/** `legend` adds one entry per status in the grid, each with its mark. */
export const WithLegend: Story = { args: { marks: SHAPES, legend: true } };

const SelectableDemo = (args: NodeGridProps) => {
  const [picked, setPicked] = useState<string>();
  return (
    <div className="space-y-3">
      <NodeGrid
        {...args}
        onNodeSelect={(node, group) => setPicked(`${node.label ?? node.id} in ${group.label}`)}
      />
      <p className="m-0 text-sm text-[var(--color-text-secondary)]">
        {picked ? `Opened ${picked}` : 'Pick a node'}
      </p>
    </div>
  );
};

/** `onNodeSelect` makes every node a button, called with the node and its group. */
export const Selectable: Story = {
  args: { show: 'alerting' },
  render: (args) => <SelectableDemo {...args} />,
};

/** With `show="alerting"` and every node OK, the card says so. */
export const Empty: Story = {
  args: {
    show: 'alerting',
    groups: GROUPS.map((group) => ({
      ...group,
      nodes: group.nodes.map((node) => ({ ...node, status: 'OK' as const })),
    })),
  },
};

/** `maxHeight` scrolls the groups inside the card; the header and the legend stay in view. */
export const MaxHeight: Story = { args: { maxHeight: 160, legend: true } };

// One node of each status.
const EVERY_STATUS: NodeGridGroup[] = [
  {
    id: 'every',
    label: 'Every status',
    nodes: (['CRIT', 'WARN', 'UNKNOWN', 'INFO', 'OK'] as const).flatMap((status) =>
      Array.from({ length: 4 }, (_, index) => ({
        id: `${status}-${index}`,
        label: `${status.toLowerCase()}-${index + 1}`,
        status,
      }))
    ),
  },
];

/** The five statuses, as squares: unknown is grey and info is blue. */
export const EveryStatus: Story = { args: { groups: EVERY_STATUS, legend: true } };

/**
 * A mark is a graphic with no text: 3:1 against the card behind it in every theme (WCAG 1.4.11),
 * in the grid and in the legend.
 */
export const MarksReachContrast: Story = {
  ...EveryStatus,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const marks = [
      ...canvasElement.querySelectorAll<HTMLElement>('span[aria-hidden="true"].block'),
    ];
    // Twenty nodes and five legend entries.
    await expect(marks).toHaveLength(25);
    inEachTheme(() => {
      for (const mark of marks) expectGraphicContrast(mark);
    });
  },
};

/**
 * The words after the counts (`statusBadge`) and the status in a node's name, its tooltip and the
 * legend (`healthStatus`) are the provider's labels.
 */
export const Translated: Story = {
  render: (args) => (
    <LabelsProvider
      labels={{
        statusBadge: { CRIT: 'CRIT', WARN: 'ALERTE', OK: 'OK' },
        healthStatus: { CRIT: 'Critique', WARN: 'Avertissement', OK: 'OK' },
      }}
    >
      <NodeGrid {...args} />
    </LabelsProvider>
  ),
  args: {
    title: 'Santé des nœuds',
    ariaLabel: 'Santé des nœuds',
    groups: GROUPS.map((group) => ({ ...group, label: group.label.replace('Room', 'Salle') })),
    marks: SHAPES,
    legend: true,
  },
};

const ClusterMap = (args: NodeGridProps) => {
  const [layer, setLayer] = useState<Layer>('federated');
  const view = LAYERS[layer];
  return (
    <div className="space-y-3">
      <SegmentedControl
        aria-label="Layer"
        size="sm"
        options={LAYER_IDS.map((id) => ({ value: id, label: LAYERS[id].label }))}
        value={layer}
        onChange={setLayer}
      />
      <NodeGrid
        {...args}
        ariaLabel={`Cluster map, ${view.label} layer`}
        groups={LAYER_GROUPS[layer]}
        states={view.states}
        markers={view.markers}
      />
    </div>
  );
};

/**
 * States of the app's own: a cluster of 488 hosts, read through five layers. Each layer declares
 * its `states` (a label, an intent, a fill, a shape) and each host names one, keeping a status for
 * the counts: a powered-off host is a hollow ring, not an error; a drained node is hatched. On the
 * federated layer an error under maintenance is a dot on the hatched mark (`markers`). The Slurm
 * layer reads its five fills: idle is hollow, mixed half filled, allocated solid, drained hatched
 * and a node that is not in Slurm a small dashed outline. The legend lists every state of the
 * layer with its count, 0 included. `showGroupCounts` writes each group's size and its nodes that
 * need a look. With `groupLayout="wrap"`, the compute and GPU groups, marked `wide`, run full
 * width, and the four small ones share a line at equal widths.
 */
export const States: Story = {
  args: { title: 'Cluster map', legend: true, showGroupCounts: true, groupLayout: 'wrap' },
  render: (args) => <ClusterMap {...args} />,
};

/**
 * Every intent in each of the five fills, on the three shapes, then the same with a marker.
 * `teal`, `violet`, `orange`, `pink` and `indigo` are category colors; the others mean what they
 * mean everywhere. A hatched mark lets the card show between its stripes, a half one is filled
 * in its lower half, a hollow one is a border of its color and a dashed one a smaller dashed
 * outline.
 */
export const Fills: Story = {
  args: {
    title: 'Every intent in each fill',
    showCounts: false,
    groups: FILL_GROUPS,
    states: FILL_STATES,
    markers: [FLAG],
  },
};

const ClusterCard = (args: NodeGridProps) => {
  const [layer, setLayer] = useState<Layer>('slurm');
  const view = LAYERS[layer];
  return (
    <Card padding="none">
      <Card.Header>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 text-sm font-semibold text-[var(--color-text-primary)]">
              Cluster map
            </p>
            <p className="m-0 text-xs text-[var(--color-text-secondary)]">
              {HOSTS.length} hosts, {view.label.toLowerCase()} layer
            </p>
          </div>
          <SegmentedControl
            aria-label="Layer"
            size="sm"
            options={LAYER_IDS.map((id) => ({ value: id, label: LAYERS[id].label }))}
            value={layer}
            onChange={setLayer}
          />
        </div>
      </Card.Header>
      <Card.Body>
        <NodeGrid
          {...args}
          ariaLabel={`Cluster map, ${view.label} layer`}
          groups={LAYER_GROUPS[layer]}
          states={view.states}
          markers={view.markers}
        />
      </Card.Body>
    </Card>
  );
};

/**
 * `card={false}` drops the grid's own card (its border, background, corners and outer padding) to
 * sit in a card of the host's, here under a header with a title, a subtitle and a layer switch. The
 * groups, the group lines, the legend, the keyboard and the tooltip stay.
 */
export const WithoutCard: Story = {
  args: {
    card: false,
    title: undefined,
    showCounts: false,
    legend: true,
    showGroupCounts: true,
    groupLayout: 'wrap',
  },
  render: (args) => <ClusterCard {...args} />,
};

/** At 375px the marks wrap in the card and the page does not scroll sideways. */
const mobile: Story = {
  globals: mobileViewport,
  args: { marks: SHAPES, legend: true },
};

// ── Tests ────────────────────────────────────────────────────────────────────

const nodesOf = (root: ParentNode) => Array.from(root.querySelectorAll<HTMLElement>('[data-node]'));
const body = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);
const centre = (element: Element) => {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};

/** The header counts every node, worst first, and each room is a list of its nodes. */
export const CountsAndGroups: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(nodesOf(canvasElement)).toHaveLength(136);
    const counts = ['40 CRIT', '19 WARN', '77 OK'].map((text) => canvas.getByText(text));
    // Worst first: critical, warning, then OK.
    await expect(counts[0]!.compareDocumentPosition(counts[1]!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    await expect(counts[1]!.compareDocumentPosition(counts[2]!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    await expect(canvas.getByText('Node health')).toBeVisible();
    for (const [name, size] of [
      ['Room A', 72],
      ['Room B', 40],
      ['Room C', 24],
    ] as const) {
      const list = canvas.getByRole('list', { name });
      await expect(within(list).getAllByRole('listitem')).toHaveLength(size);
    }
  },
};

/** Critical and warning are written only above 0, OK always; `showCounts` hides them all. */
export const CountsAppearWhenAboveZero: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid
        {...args}
        ariaLabel="Healthy"
        groups={[{ id: 'a', label: 'Room A', nodes: [{ id: 'n1', status: 'OK' }] }]}
      />
      <NodeGrid
        {...args}
        ariaLabel="Warning only"
        groups={[
          {
            id: 'a',
            label: 'Room A',
            nodes: [
              { id: 'n1', status: 'OK' },
              { id: 'n2', status: 'WARN' },
            ],
          },
        ]}
      />
      <NodeGrid {...args} ariaLabel="Hidden" showCounts={false} />
      <NodeGrid {...args} ariaLabel="Nothing" title={undefined} groups={[]} />
    </div>
  ),
  play: async ({ canvas }) => {
    const healthy = within(canvas.getByRole('group', { name: 'Healthy' }));
    await expect(healthy.getByText('1 OK')).toBeVisible();
    await expect(healthy.queryByText(/CRIT|WARN/)).toBeNull();
    const warning = within(canvas.getByRole('group', { name: 'Warning only' }));
    await expect(warning.getByText('1 WARN')).toBeVisible();
    await expect(warning.getByText('1 OK')).toBeVisible();
    await expect(warning.queryByText(/CRIT/)).toBeNull();
    const hidden = within(canvas.getByRole('group', { name: 'Hidden' }));
    await expect(hidden.getByText('Node health')).toBeVisible();
    await expect(hidden.queryByText(/ OK$/)).toBeNull();
    // Nothing at all: "0 OK", and no title.
    await expect(
      within(canvas.getByRole('group', { name: 'Nothing' })).getByText('0 OK')
    ).toBeVisible();
  },
};

/** Only the nodes that are not OK are drawn, the OK ones still counted, healthy rooms dropped. */
export const AlertingOnlyDrawsTheNodesThatNeedALook: Story = {
  ...AlertingOnly,
  tags: ['!dev', '!autodocs'],
  args: {
    show: 'alerting',
    groups: [
      ...GROUPS,
      { id: 'd', label: 'Room D', nodes: [{ id: 'd-01', status: 'OK' as const }] },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const nodes = nodesOf(canvasElement);
    await expect(nodes).toHaveLength(59);
    for (const node of nodes) {
      await expect(node.getAttribute('aria-label')).toMatch(/, (Critical|Warning)$/);
    }
    await expect(canvas.getByText('40 CRIT')).toBeVisible();
    await expect(canvas.getByText('19 WARN')).toBeVisible();
    // The header counts the 77 OK nodes of the rooms and the one of the healthy room.
    await expect(canvas.getByText('78 OK')).toBeVisible();
    await expect(
      within(canvas.getByRole('list', { name: 'Room A' })).getAllByRole('listitem')
    ).toHaveLength(42);
    await expect(canvas.queryByText('Room D')).toBeNull();
  },
};

/** A node is named by its label and its status in words, with no shape or color needed. */
export const NodesAreNamedWithTheirStatus: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    for (const [status, word] of [
      ['CRIT', 'Critical'],
      ['WARN', 'Warning'],
      ['OK', 'OK'],
    ] as const) {
      await expect(
        canvas.getByRole('img', { name: nameOf(firstWith(status), word) })
      ).toBeVisible();
    }
    // Every node, all squares: the status is in the name of each.
    for (const node of nodesOf(canvasElement)) {
      await expect(node.getAttribute('aria-label')).toMatch(
        /^node-[abc]-\d\d, (Critical|Warning|OK)$/
      );
    }
  },
};

/** Every mark is a 16px square, 4px from the next, until `marks` says otherwise. */
export const MarksAreSquaresByDefault: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const nodes = nodesOf(canvasElement);
    for (const node of nodes) {
      const mark = node.firstElementChild!;
      const style = getComputedStyle(mark);
      await expect(node.getBoundingClientRect().width).toBe(16);
      await expect(node.getBoundingClientRect().height).toBe(16);
      await expect((mark as HTMLElement).offsetWidth).toBe(16);
      await expect(style.rotate).toBe('none');
      await expect(parseFloat(style.borderTopLeftRadius)).toBeLessThan(4);
    }
    const [first, second] = nodes.map((node) => node.getBoundingClientRect()) as [DOMRect, DOMRect];
    await expect(
      Math.min(Math.abs(second.left - first.right), Math.abs(first.left - second.right))
    ).toBe(4);
  },
};

/** `marks` gives each status its own shape: a square, a rotated diamond, a circle. */
export const MarksTakeTheShapeOfTheirStatus: Story = {
  ...Shapes,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const markOf = (status: HealthStatus, word: string) =>
      canvas.getByRole('img', { name: nameOf(firstWith(status), word) })
        .firstElementChild as HTMLElement;
    const crit = markOf('CRIT', 'Critical');
    const warn = markOf('WARN', 'Warning');
    const ok = markOf('OK', 'OK');
    // The square is as big as the node and almost square-cornered.
    await expect(crit.offsetWidth).toBe(16);
    await expect(getComputedStyle(crit).rotate).toBe('none');
    await expect(parseFloat(getComputedStyle(crit).borderTopLeftRadius)).toBeLessThan(4);
    // The diamond is a smaller square turned by 45 degrees.
    await expect(warn.offsetWidth).toBeLessThan(16);
    await expect(getComputedStyle(warn).rotate).toBe('45deg');
    // The circle has a corner of half its side or more.
    await expect(ok.offsetWidth).toBeLessThan(16);
    await expect(parseFloat(getComputedStyle(ok).borderTopLeftRadius)).toBeGreaterThanOrEqual(
      ok.offsetWidth / 2
    );
    // Every status keeps its own color.
    const fills = [crit, warn, ok].map((mark) => getComputedStyle(mark).backgroundColor);
    await expect(new Set(fills).size).toBe(3);
  },
};

/** The legend has one entry per status in the grid, in words, with the mark the grid uses. */
export const LegendFollowsTheStatusesInUse: Story = {
  ...WithLegend,
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid {...args} />
      <NodeGrid
        {...args}
        ariaLabel="Alerting"
        title="Alerting"
        show="alerting"
        groups={GROUPS.slice(0, 1)}
      />
      <NodeGrid {...args} ariaLabel="No legend" title="No legend" legend={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const [all, alerting] = canvas.getAllByRole('list', { name: 'Legend' });
    await expect(
      within(all!)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual(['Critical', 'Warning', 'OK']);
    await expect(
      within(alerting!)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual(['Critical', 'Warning']);
    await expect(canvas.getAllByRole('list', { name: 'Legend' })).toHaveLength(2);
    // The mark beside "Warning" is the diamond of the grid.
    const legendWarn = within(all!).getByText('Warning').firstElementChild as HTMLElement;
    const gridWarn = canvas.getAllByRole('img', { name: nameOf(firstWith('WARN'), 'Warning') })[0]!
      .firstElementChild as HTMLElement;
    await expect(getComputedStyle(legendWarn).rotate).toBe(getComputedStyle(gridWarn).rotate);
    await expect(getComputedStyle(legendWarn).rotate).toBe('45deg');
    await expect(getComputedStyle(legendWarn).backgroundColor).toBe(
      getComputedStyle(gridWarn).backgroundColor
    );
  },
};

export const LegendListsEveryStatus: Story = {
  ...EveryStatus,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const items = within(canvas.getByRole('list', { name: 'Legend' })).getAllByRole('listitem');
    await expect(items.map((li) => li.textContent)).toEqual([
      'Critical',
      'Warning',
      'Unknown',
      'Info',
      'OK',
    ]);
    // Header: critical and warning, then unknown and info, then OK.
    for (const text of ['4 CRIT', '4 WARN', '4 UNKNOWN', '4 INFO', '4 OK']) {
      await expect(canvas.getByText(text)).toBeVisible();
    }
  },
};

/** Hovering or focusing a node shows its name, its status and its detail; Escape hides it. */
export const TooltipShowsTheNodeItsStatusAndItsDetail: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const page = body(canvasElement);
    const nodes = nodesOf(canvasElement);
    const crit = firstWith('CRIT');
    const node = nodes.find((el) => el.getAttribute('aria-label') === nameOf(crit, 'Critical'))!;
    await expect(page.queryByRole('tooltip')).toBeNull();

    // The pointer.
    await userEvent.hover(node);
    const tip = await page.findByRole('tooltip');
    await expect(tip).toHaveTextContent(crit.label!);
    await expect(tip).toHaveTextContent('Critical');
    await expect(tip).toHaveTextContent(String(crit.detail));
    await expect(node).toHaveAttribute('aria-describedby', tip.id);
    await userEvent.unhover(node);
    await waitFor(() => expect(page.queryByRole('tooltip')).toBeNull());
    await expect(node).not.toHaveAttribute('aria-describedby');

    // The keyboard, and Escape. The tooltip stays closed until the focus moves again.
    await userEvent.tab();
    const first = nodes[0]!;
    await expect(first).toHaveFocus();
    await expect(await page.findByRole('tooltip')).toHaveTextContent(
      first.getAttribute('aria-label')!.split(', ')[0]!
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('tooltip')).toBeNull());
    await expect(first).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(await page.findByRole('tooltip')).toBeVisible();
  },
};

/** The tooltip sits above the node it is for, also when the focus moves from node to node. */
export const TooltipFollowsTheFocusedNode: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const page = body(canvasElement);
    const nodes = nodesOf(canvasElement);
    const near = (node: HTMLElement) => async () => {
      const tip = await page.findByRole('tooltip');
      await expect(Math.abs(centre(tip).x - centre(node).x)).toBeLessThan(2);
      // Above the node, or below it when the page has no room above: never over it.
      const tipBox = tip.getBoundingClientRect();
      const nodeBox = node.getBoundingClientRect();
      await expect(tipBox.bottom <= nodeBox.top + 1 || tipBox.top >= nodeBox.bottom - 1).toBe(true);
    };
    nodes[10]!.focus();
    await waitFor(near(nodes[10]!));
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(nodes[11]).toHaveFocus();
    await waitFor(near(nodes[11]!));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(near(document.activeElement as HTMLElement));
    await expect(page.getAllByRole('tooltip')).toHaveLength(1);
  },
};

// Twenty nodes and five more, in 200px: eight marks to a row, so the first group wraps to three.
const RACKS: NodeGridGroup[] = [
  {
    id: 'x',
    label: 'Rack X',
    nodes: Array.from({ length: 20 }, (_, index) => ({
      id: `x${index + 1}`,
      status: index % 5 === 3 ? ('CRIT' as const) : ('OK' as const),
    })),
  },
  {
    id: 'y',
    label: 'Rack Y',
    nodes: Array.from({ length: 5 }, (_, index) => ({
      id: `y${index + 1}`,
      status: 'OK' as const,
    })),
  },
];

/**
 * One tab stop for the grid. Left and right follow the reading order, mirrored in right to left,
 * across the end of a row and the end of a group; up and down follow the visual column, into
 * the next group; Home and End go to the first and the last node; the ends stop the arrows.
 */
export const KeyboardMovesAcrossTheWrappingGrid: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: RACKS },
  render: (args) =>
    bothDirections(() => (
      <div className="w-[200px]">
        <NodeGrid {...args} />
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const nodes = nodesOf(box);
      await expect(nodes).toHaveLength(25);
      // Eight to a row: the second row starts at the ninth.
      const tops = nodes.map((node) => Math.round(node.getBoundingClientRect().top));
      await expect(tops[7]).toBe(tops[0]);
      await expect(tops[8]).toBeGreaterThan(tops[7]!);
      // Reading order runs from the start edge of the line.
      const lefts = nodes.map((node) => node.getBoundingClientRect().left);
      await expect(dir === 'rtl' ? lefts[1]! < lefts[0]! : lefts[1]! > lefts[0]!).toBe(true);

      const stops = () => box.querySelectorAll('[data-node][tabindex="0"]');
      await expect(stops()).toHaveLength(1);
      const end = keyToEnd(box);
      const start = keyToStart(box);
      const go = async (key: string, index: number) => {
        await userEvent.keyboard(`{${key}}`);
        await expect(nodes[index], `${dir}: ${key} lands on node ${index}`).toHaveFocus();
      };

      nodes[0]!.focus();
      await go(end, 1);
      await go('ArrowDown', 9);
      await go('ArrowDown', 17);
      // The third row of rack X holds four marks, and the second group sits under them: the
      // column of the focused node is kept into Rack Y.
      await go('ArrowDown', 21);
      // The last row: nothing under it.
      await go('ArrowDown', 21);
      await go('ArrowUp', 17);
      await go('ArrowUp', 9);
      await go('ArrowUp', 1);
      await go('ArrowUp', 1);
      // End and Home are the ends of the whole grid, and stop the arrows there.
      await go('End', 24);
      await go(end, 24);
      await go('Home', 0);
      await go(start, 0);
      for (let step = 1; step <= 8; step += 1) await go(end, step);
      await go(start, 7);

      // The tab stop moved with the focus: still one.
      await expect(stops()).toHaveLength(1);
      await expect(stops()[0]).toBe(nodes[7]);
      (document.activeElement as HTMLElement).blur();
    }
  },
};

/** Tab lands on the first node and leaves the grid at once; Shift+Tab returns where it was. */
export const OneTabStopForTheWholeGrid: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const nodes = nodesOf(canvasElement);
    await expect(canvasElement.querySelectorAll('[data-node][tabindex="0"]')).toHaveLength(1);
    await userEvent.tab();
    await expect(nodes[0]).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}{${keyToEnd()}}{${keyToEnd()}}`);
    await expect(nodes[3]).toHaveFocus();
    await userEvent.tab();
    await expect(canvasElement.contains(document.activeElement)).toBe(false);
    await userEvent.tab({ shift: true });
    await expect(nodes[3]).toHaveFocus();
    await expectFocusRing(nodes[3]!);
  },
};

const ShowToggle = (args: NodeGridProps) => {
  const [alerting, setAlerting] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAlerting(true)}>
        Only alerting
      </button>
      <NodeGrid {...args} show={alerting ? 'alerting' : 'all'} />
    </>
  );
};

/** A node of a group that is no longer drawn cannot hold the tab stop: the first node takes it. */
export const TabStopFallsBackWhenItsNodeLeaves: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: GROUPS },
  render: (args) => <ShowToggle {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const okNode = nodesOf(canvasElement).find((node) =>
      node.getAttribute('aria-label')!.endsWith(', OK')
    )!;
    okNode.focus();
    await expect(canvasElement.querySelector('[data-node][tabindex="0"]')).toBe(okNode);
    await userEvent.click(canvas.getByRole('button', { name: 'Only alerting' }));
    await waitFor(() => expect(nodesOf(canvasElement)).toHaveLength(59));
    const stops = canvasElement.querySelectorAll('[data-node][tabindex="0"]');
    await expect(stops).toHaveLength(1);
    await expect(stops[0]).toBe(nodesOf(canvasElement)[0]);
  },
};

/** Without `onNodeSelect` a node is a picture with a name; with it, a button. */
export const NodesAreButtonsOnlyWhenSelectable: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid {...args} ariaLabel="Plain" title="Plain" groups={GROUPS.slice(2)} />
      <NodeGrid
        {...args}
        ariaLabel="Selectable"
        title="Selectable"
        groups={GROUPS.slice(2)}
        onNodeSelect={fn()}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const plain = within(canvas.getByRole('group', { name: 'Plain' }));
    await expect(plain.queryAllByRole('button')).toHaveLength(0);
    await expect(plain.getAllByRole('img')).toHaveLength(24);
    const selectable = within(canvas.getByRole('group', { name: 'Selectable' }));
    await expect(selectable.queryAllByRole('img')).toHaveLength(0);
    await expect(selectable.getAllByRole('button')).toHaveLength(24);
  },
};

/** A click, Enter or Space on a node calls `onNodeSelect` with the node and its group. */
export const SelectionCallsBackWithTheNodeAndItsGroup: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onNodeSelect: fn() },
  play: async ({ args, canvas, canvasElement }) => {
    const crit = firstWith('CRIT');
    const group = GROUPS.find((g) => g.nodes.includes(crit))!;
    const button = canvas.getByRole('button', { name: nameOf(crit, 'Critical') });
    await userEvent.click(button);
    await expect(args.onNodeSelect).toHaveBeenCalledTimes(1);
    await expect(args.onNodeSelect).toHaveBeenLastCalledWith(crit, group);

    const warn = firstWith('WARN');
    const warnGroup = GROUPS.find((g) => g.nodes.includes(warn))!;
    canvas.getByRole('button', { name: nameOf(warn, 'Warning') }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onNodeSelect).toHaveBeenLastCalledWith(warn, warnGroup);
    await userEvent.keyboard(' ');
    await expect(args.onNodeSelect).toHaveBeenCalledTimes(3);
    // The arrows move the focus and select nothing.
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(args.onNodeSelect).toHaveBeenCalledTimes(3);
    await expect(canvasElement.querySelectorAll('button[data-node]')).toHaveLength(136);
  },
};

/** With `show="alerting"` and nothing alerting, the card says so, and the counts stay. */
export const EmptyMessageSaysAllNodesAreHealthy: Story = {
  ...Empty,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('All nodes healthy')).toBeVisible();
    await expect(nodesOf(canvasElement)).toHaveLength(0);
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(canvas.getByText('136 OK')).toBeVisible();
    await expect(canvas.queryByText(/CRIT|WARN/)).toBeNull();
  },
};

/** The message can be replaced, and a grid with no nodes at all is not "healthy". */
export const EmptyMessageIsTheHosts: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid
        {...args}
        ariaLabel="Custom"
        show="alerting"
        emptyMessage="Nothing to report"
        groups={[{ id: 'a', label: 'Room A', nodes: [{ id: 'n1', status: 'OK' }] }]}
      />
      <NodeGrid {...args} ariaLabel="No nodes, all" show="all" groups={[]} />
      <NodeGrid {...args} ariaLabel="No nodes, alerting" show="alerting" groups={[]} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Nothing to report')).toBeVisible();
    await expect(canvas.queryByText('All nodes healthy')).toBeNull();
    await expect(canvas.getAllByText('No nodes')).toHaveLength(2);
  },
};

/** `maxHeight` scrolls the groups in the card, and the focus brings a node into view. */
export const MaxHeightScrollsTheGroups: Story = {
  ...MaxHeight,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const nodes = nodesOf(canvasElement);
    const scroller = nodes[0]!.closest<HTMLElement>('.overflow-y-auto')!;
    await expect(scroller.clientHeight).toBeLessThanOrEqual(160);
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    await expect(scroller.scrollTop).toBe(0);
    const pageScroll = window.scrollY;
    nodes[0]!.focus();
    await userEvent.keyboard('{End}');
    await expect(nodes.at(-1)).toHaveFocus();
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
    // The header and the legend did not move with the groups.
    await expect(canvas.getByText('40 CRIT')).toBeVisible();
    await expect(canvas.getByRole('list', { name: 'Legend' })).toBeVisible();
    await expect(window.scrollY).toBe(pageScroll);
  },
};

/** The status words, the counts and the legend follow the provider's labels. */
export const LabelsTranslateTheTexts: Story = {
  ...Translated,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('40 CRIT')).toBeVisible();
    await expect(canvas.getByText('19 ALERTE')).toBeVisible();
    await expect(canvas.getByText('77 OK')).toBeVisible();
    await expect(
      canvas.getByRole('img', { name: nameOf(firstWith('WARN'), 'Avertissement') })
    ).toBeVisible();
    await expect(canvas.getByRole('list', { name: 'Salle A' })).toBeVisible();
    const legend = within(canvas.getByRole('list', { name: 'Legend' }));
    await expect(legend.getByText('Critique')).toBeVisible();
  },
};

/** At 375px the page does not scroll sideways and the marks wrap inside the card. */
export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    expectNoHorizontalOverflow();
    const card = canvas.getByRole('group', { name: 'Node health' });
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
    const nodes = nodesOf(canvasElement);
    await expect(nodes).toHaveLength(136);
    const list = canvas.getByRole('list', { name: 'Room A' });
    const rows = new Set(nodesOf(list).map((node) => Math.round(node.getBoundingClientRect().top)));
    await expect(rows.size).toBeGreaterThan(2);
  },
};

/** The header, the groups and the legend start at the start edge; the counts end the header. */
export const LayoutMirrorsInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  args: { marks: SHAPES, legend: true },
  render: (args) =>
    bothDirections(() => (
      <div className="w-[320px]">
        <NodeGrid {...args} />
      </div>
    )),
  play: async ({ canvasElement }) => {
    const find = (box: HTMLElement, selector: string) => box.querySelector(selector);
    expectMirrored(canvasElement, (box) => find(box, '[data-node]'));
    expectMirrored(canvasElement, (box) => within(box).getByText('Room A'));
    expectMirrored(canvasElement, (box) => within(box).getByText('Node health'));
    expectMirrored(canvasElement, (box) => find(box, 'ul[aria-label="Legend"] li'));
    const ltr = directionBox(canvasElement, 'ltr');
    const rtl = directionBox(canvasElement, 'rtl');
    const countsLtr = within(ltr).getByText('77 OK').closest('p')!;
    const countsRtl = within(rtl).getByText('77 OK').closest('p')!;
    await expect(endOffset(countsRtl, rtl)).toBeCloseTo(endOffset(countsLtr, ltr), 0);
    // Each count reads "40 CRIT" in both directions.
    for (const box of [ltr, rtl]) {
      for (const text of ['40 CRIT', '19 WARN', '77 OK']) {
        expectReadsLeftToRight(within(box).getByText(text));
      }
    }
    // And the header reads worst first from the start edge in both.
    await expect(within(rtl).getByText('40 CRIT').getBoundingClientRect().left).toBeGreaterThan(
      within(rtl).getByText('77 OK').getBoundingClientRect().left
    );
  },
};

/** The provider writes the grid's texts and the status names, and the grid's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        nodeGrid: {
          grid: 'Santé des nœuds',
          legend: 'Légende',
          allHealthy: 'Tous les nœuds sont sains',
          noNodes: 'Aucun nœud',
        },
        healthStatus: {
          OK: 'OK',
          WARN: 'Alerte',
          CRIT: 'Critique',
          UNKNOWN: 'Inconnu',
          INFO: 'Info',
        },
        statusBadge: { OK: 'OK', WARN: 'ALERTE', CRIT: 'CRIT.', UNKNOWN: 'INC.', INFO: 'INFO' },
      }}
    >
      <div className="space-y-4">
        <NodeGrid
          legend
          groups={[{ id: 'g', label: 'Baie A', nodes: [{ id: 'n1', status: 'CRIT' }] }]}
        />
        <NodeGrid
          groups={[{ id: 'h', label: 'Baie B', nodes: [{ id: 'n2', status: 'OK' }] }]}
          show="alerting"
          ariaLabel="Baie B"
        />
        <NodeGrid groups={[]} labels={{ noNodes: 'Rien' }} ariaLabel="Vide" />
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const grid = within(canvas.getByRole('group', { name: 'Santé des nœuds' }));
    await expect(grid.getByRole('list', { name: 'Légende' })).toBeVisible();
    await expect(grid.getByText('1 CRIT.')).toBeVisible();
    await expect(
      within(canvas.getByRole('group', { name: 'Baie B' })).getByText('Tous les nœuds sont sains')
    ).toBeVisible();
    // The grid's own label wins over the provider's.
    await expect(canvas.getByText('Rien')).toBeVisible();
  },
};

// ── Custom states ────────────────────────────────────────────────────────────

// Two racks with a state on most nodes, a marker on one, and two nodes with none. Local rows: the
// names and counts each check reads are easier to follow on ten nodes than on the cluster.
const RACK_STATES: NodeGridState[] = [
  { id: 'up', label: 'Up', intent: 'success' },
  { id: 'error', label: 'Error', intent: 'danger' },
  { id: 'maintenance', label: 'Maintenance', intent: 'info', fill: 'hatched' },
  { id: 'off', label: 'Off', intent: 'neutral', fill: 'hollow', shape: 'circle' },
  { id: 'drained', label: 'Drained', intent: 'warning', fill: 'hatched', shape: 'diamond' },
];
const RACK_MARKERS: NodeGridMarker[] = [
  { id: 'hidden', label: 'error under maintenance', intent: 'danger' },
];
const rackNode = (id: string, status: HealthStatus, state?: string, marker?: string) => ({
  id,
  status,
  detail: `${id} · rack ${id < 'c024' ? 1 : 2}`,
  ...(state === undefined ? {} : { state }),
  ...(marker === undefined ? {} : { marker }),
});
const RACKS_WITH_STATES: NodeGridGroup[] = [
  {
    id: 'r1',
    label: 'Rack 1',
    nodes: [
      rackNode('c016', 'OK', 'up'),
      rackNode('c017', 'INFO', 'maintenance'),
      rackNode('c018', 'INFO', 'maintenance', 'hidden'),
      rackNode('c019', 'CRIT', 'error'),
      rackNode('c020', 'INFO', 'off'),
      rackNode('c021', 'WARN', 'drained'),
      rackNode('c022', 'OK'),
      rackNode('c023', 'CRIT'),
    ],
  },
  {
    id: 'r2',
    label: 'Rack 2',
    nodes: [rackNode('c024', 'OK', 'up'), rackNode('c025', 'OK', 'up')],
  },
];
const withStates = {
  groups: RACKS_WITH_STATES,
  states: RACK_STATES,
  markers: RACK_MARKERS,
  legend: true,
} satisfies Partial<NodeGridProps>;

const markOf = (node: Element) => node.firstElementChild as HTMLElement;
const dotOf = (node: Element) => node.children[1] as HTMLElement | undefined;
const legendTexts = (legend: HTMLElement) =>
  within(legend)
    .getAllByRole('listitem')
    .map((item) => item.textContent);

/** The header counts and `show="alerting"` follow `status`, whatever state a node names. */
export const StatesKeepTheStatusCounts: Story = {
  tags: ['!dev', '!autodocs'],
  args: withStates,
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid {...args} ariaLabel="All" />
      <NodeGrid {...args} ariaLabel="Alerting" show="alerting" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ['All', 'Alerting']) {
      const grid = within(canvas.getByRole('group', { name }));
      for (const text of ['2 CRIT', '1 WARN', '3 INFO', '4 OK']) {
        await expect(grid.getByText(text)).toBeVisible();
      }
    }
    // Alerting draws the nodes that are not OK: the OK ones are left out, "Up" or no state.
    const alerting = canvas.getByRole('group', { name: 'Alerting' });
    await expect(nodesOf(alerting).map((node) => node.getAttribute('aria-label'))).toEqual([
      'c017, Maintenance',
      'c018, Maintenance, error under maintenance',
      'c019, Error',
      'c020, Off',
      'c021, Drained',
      'c023, Critical',
    ]);
    await expect(within(alerting).queryByRole('list', { name: 'Rack 2' })).toBeNull();
  },
};

/**
 * A node with a state is named by the state's label in place of its status, with its marker
 * after it; the tooltip says the same, the marker on a line of its own, then the detail.
 */
export const NodesAreNamedByTheirState: Story = {
  tags: ['!dev', '!autodocs'],
  args: withStates,
  play: async ({ canvas, canvasElement }) => {
    await expect(nodesOf(canvasElement).map((node) => node.getAttribute('aria-label'))).toEqual([
      'c016, Up',
      'c017, Maintenance',
      'c018, Maintenance, error under maintenance',
      'c019, Error',
      'c020, Off',
      'c021, Drained',
      'c022, OK',
      'c023, Critical',
      'c024, Up',
      'c025, Up',
    ]);
    const marked = canvas.getByRole('img', { name: 'c018, Maintenance, error under maintenance' });
    await userEvent.hover(marked);
    const tip = await body(canvasElement).findByRole('tooltip');
    await expect(Array.from(tip.children, (line) => (line as HTMLElement).textContent)).toEqual([
      'c018',
      'Maintenance',
      'error under maintenance',
      'c018 · rack 1',
    ]);
    await userEvent.unhover(marked);
    // A node with no state keeps its status, in the tooltip as in its name.
    await userEvent.hover(canvas.getByRole('img', { name: 'c023, Critical' }));
    await waitFor(() =>
      expect(
        Array.from(
          body(canvasElement).getByRole('tooltip').children,
          (line) => (line as HTMLElement).textContent
        )
      ).toEqual(['c023', 'Critical', 'c023 · rack 1'])
    );
  },
};

/**
 * With states, the legend lists every state with its count, 0 included, then the statuses of the
 * nodes with none, then the markers; the counts cover every node, also under `show="alerting"`.
 * Each swatch is drawn as its nodes are.
 */
export const LegendCountsEveryState: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...withStates,
    showGroupCounts: true,
    groups: [
      ...RACKS_WITH_STATES,
      {
        id: 'r3',
        label: 'Rack 3',
        nodes: [rackNode('c026', 'INFO', 'mixed'), rackNode('c027', 'INFO', 'none')],
      },
    ],
    states: [
      ...RACK_STATES,
      { id: 'down', label: 'Down', intent: 'danger' },
      { id: 'mixed', label: 'Mixed', intent: 'teal', fill: 'half' },
      { id: 'none', label: 'Not in Slurm', intent: 'neutral', fill: 'dashed', shape: 'circle' },
    ],
  },
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid {...args} ariaLabel="All" />
      <NodeGrid {...args} ariaLabel="Alerting" show="alerting" />
    </div>
  ),
  play: async ({ canvas }) => {
    const expected = [
      'Up 3',
      'Error 1',
      'Maintenance 2',
      'Off 1',
      'Drained 1',
      'Down 0',
      'Mixed 1',
      'Not in Slurm 1',
      'Critical 1',
      'OK 1',
      'error under maintenance 1',
    ];
    const all = canvas.getByRole('group', { name: 'All' });
    const legend = within(all).getByRole('list', { name: 'Legend' });
    await expect(legendTexts(legend)).toEqual(expected);
    await expect(
      legendTexts(
        within(canvas.getByRole('group', { name: 'Alerting' })).getByRole('list', {
          name: 'Legend',
        })
      )
    ).toEqual(expected);

    // Each swatch has the shape, the fill and the color of its nodes.
    const swatch = (text: string) => markOf(within(legend).getByText(text).closest('li')!);
    const look = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      return [
        element.offsetWidth,
        style.rotate,
        style.borderTopLeftRadius,
        style.backgroundColor,
        style.borderTopWidth,
        // A border of no width takes the color of the text, which differs and draws nothing.
        style.borderTopWidth === '0px' ? 'none' : style.borderTopColor,
        style.maskImage,
        style.backgroundImage,
        style.borderTopStyle,
      ];
    };
    for (const [text, name] of [
      ['Up', 'c016, Up'],
      ['Maintenance', 'c017, Maintenance'],
      ['Off', 'c020, Off'],
      ['Drained', 'c021, Drained'],
      ['Critical', 'c023, Critical'],
      ['Mixed', 'c026, Mixed'],
      ['Not in Slurm', 'c027, Not in Slurm'],
    ] as const) {
      await expect(look(swatch(text)), text).toEqual(
        look(markOf(within(all).getByRole('img', { name })))
      );
    }
    // The group counts draw the same look, in the legend's words turned around.
    const rack3 = within(all).getByRole('list', { name: 'Rack 3' });
    for (const [text, name] of [
      ['1 Mixed', 'c026, Mixed'],
      ['1 Not in Slurm', 'c027, Not in Slurm'],
    ] as const) {
      const label = rack3.ownerDocument.getElementById(rack3.getAttribute('aria-labelledby')!)!;
      const entry = Array.from(label.closest('p')!.nextElementSibling!.children).find(
        (part) => part.textContent === text
      )!;
      await expect(look(markOf(entry)), text).toEqual(
        look(markOf(within(all).getByRole('img', { name })))
      );
    }
    // A marker's swatch is its dot alone, as it sits on the node.
    const markerSwatch = swatch('error under maintenance').firstElementChild as HTMLElement;
    const dot = dotOf(
      within(all).getByRole('img', { name: 'c018, Maintenance, error under maintenance' })
    )!;
    await expect(look(markerSwatch)).toEqual(look(dot));
  },
};

/**
 * Every node keeps its 16px box, 4px from the next, in every fill and shape. A hatched mark is
 * masked with stripes, a hollow one is a 2px border with no background, and a marker's dot sits
 * at the centre of the box.
 */
export const FillsKeepTheGrid: Story = {
  ...Fills,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const nodes = nodesOf(canvasElement);
    await expect(nodes).toHaveLength(300);
    for (const node of nodes) {
      const box = node.getBoundingClientRect();
      await expect([box.width, box.height]).toEqual([16, 16]);
    }
    for (const group of ['Solid', 'Hatched', 'Half', 'Hollow', 'Dashed']) {
      const [first, second] = nodesOf(canvas.getByRole('list', { name: group })).map((node) =>
        node.getBoundingClientRect()
      ) as [DOMRect, DOMRect];
      await expect(
        Math.min(Math.abs(second.left - first.right), Math.abs(first.left - second.right))
      ).toBe(4);
    }
    const mark = (name: string) => markOf(canvas.getByRole('img', { name }));
    for (const shape of ['square', 'diamond', 'circle']) {
      const solid = getComputedStyle(mark(`danger-${shape}, Danger solid ${shape}`));
      await expect(solid.maskImage).toBe('none');
      await expect(solid.borderTopWidth).toBe('0px');
      const hatched = getComputedStyle(mark(`danger-${shape}, Danger hatched ${shape}`));
      await expect(hatched.maskImage).toMatch(/^repeating-linear-gradient/);
      await expect(hatched.backgroundColor).toBe(solid.backgroundColor);
      const hollow = getComputedStyle(mark(`danger-${shape}, Danger hollow ${shape}`));
      await expect(hollow.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      await expect(hollow.borderTopWidth).toBe('2px');
      await expect(hollow.borderTopColor).toBe(solid.backgroundColor);
    }
    // A diamond's stripes are drawn at 90° and turned with it, to land at 135° as the others.
    await expect(
      getComputedStyle(mark('danger-diamond, Danger hatched diamond')).maskImage
    ).toMatch(/^repeating-linear-gradient\(90deg/);
    for (const node of nodes) {
      const dot = dotOf(node);
      if (!node.getAttribute('aria-label')!.endsWith(', Flagged')) {
        await expect(dot).toBeUndefined();
        continue;
      }
      const at = centre(dot!);
      const of = centre(markOf(node));
      await expect(Math.abs(at.x - of.x)).toBeLessThan(0.5);
      await expect(Math.abs(at.y - of.y)).toBeLessThan(0.5);
      // Layout keeps a half pixel, so equal centres are not enough: the screen snaps a dot that
      // starts between two pixels to one side of its mark.
      const box = node.getBoundingClientRect();
      const rect = dot!.getBoundingClientRect();
      await expect([rect.left - box.left, rect.top - box.top, rect.width, rect.height]).toEqual([
        4, 4, 8, 8,
      ]);
      await expect(getComputedStyle(dot!).borderTopWidth).toBe('1px');
    }
  },
};

// The color of the gradient's second stop: the first is the transparent upper half.
const gradientColor = (backgroundImage: string) =>
  Array.from(backgroundImage.matchAll(/((?:rgba?|color|oklch)\([^)]*\))\s+50%/g)).at(-1)?.[1];

/**
 * A half mark is the 2px border of a hollow one and its lower half filled with the color of the
 * solid mark, in every theme. The line is horizontal on the screen whatever the shape, and it does
 * not mirror in right to left.
 */
export const HalfFillFillsTheLowerHalf: Story = {
  ...Fills,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const mark = (intent: string, fill: string, shape: string) =>
      markOf(
        canvas.getByRole('img', {
          name: `${intent}-${shape}, ${capitalized(intent)} ${fill} ${shape}`,
        })
      );
    const angles = { square: 180, circle: 180, diamond: 135 };
    for (const shape of MARK_SHAPES) {
      const style = getComputedStyle(mark('danger', 'half', shape));
      await expect(style.borderTopWidth, shape).toBe('2px');
      await expect(style.rotate, shape).toBe(shape === 'diamond' ? '45deg' : 'none');
      await expect(style.borderTopColor, shape).toBe(
        getComputedStyle(mark('danger', 'solid', shape)).backgroundColor
      );
      await expect(style.backgroundImage, shape).toMatch(/^linear-gradient\(/);
      // The default direction is serialized without its angle: it runs to the bottom.
      const angle = /^linear-gradient\((?:(\d+)deg|to bottom)?/.exec(style.backgroundImage)?.[1];
      await expect(angle === undefined ? 180 : Number(angle), shape).toBe(angles[shape]);
    }
    const before = new Map<string, string>();
    for (const intent of INTENTS) {
      for (const shape of MARK_SHAPES) {
        before.set(
          `${intent}-${shape}`,
          getComputedStyle(mark(intent, 'half', shape)).backgroundImage
        );
      }
    }
    inEachTheme(() => {
      for (const intent of INTENTS) {
        for (const shape of MARK_SHAPES) {
          const half = getComputedStyle(mark(intent, 'half', shape));
          const solid = getComputedStyle(mark(intent, 'solid', shape));
          // A color Tailwind did not emit would leave the lower half transparent, with no error.
          expect(gradientColor(half.backgroundImage), `${intent} ${shape}`).toBe(
            solid.backgroundColor
          );
          expect(half.borderTopColor, `${intent} ${shape} border`).toBe(solid.backgroundColor);
        }
      }
    });
    // Under dir="rtl" on <html>, no half mark's gradient changes.
    await inDirection('rtl', () => {
      for (const intent of INTENTS) {
        for (const shape of MARK_SHAPES) {
          expect(getComputedStyle(mark(intent, 'half', shape)).backgroundImage).toBe(
            before.get(`${intent}-${shape}`)
          );
        }
      }
    });
  },
};

/**
 * A dashed mark is a 1.5px dashed border around nothing, smaller than its cell: 12px square and
 * circle, 10px diamond, even sides so that it is centered to the pixel. The dashes of the last two
 * are cut by a mask. Its node keeps the 16px box, 4px from the next.
 */
export const DashedFillIsSmallerInItsCell: Story = {
  ...Fills,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const sizes = { square: 12, circle: 12, diamond: 10 };
    for (const shape of MARK_SHAPES) {
      const node = canvas.getByRole('img', {
        name: `danger-${shape}, Danger dashed ${shape}`,
      });
      const style = getComputedStyle(markOf(node));
      if (shape === 'square') await expect(style.borderTopStyle, shape).toBe('dashed');
      else await expect(style.maskImage, shape).toContain('gradient');
      // 1.5px, which Chromium draws as 1px on a screen of one pixel per pixel.
      await expect(style.borderTopWidth, shape).toMatch(/^1(\.5)?px$/);
      await expect(style.backgroundColor, shape).toBe('rgba(0, 0, 0, 0)');
      await expect(markOf(node).offsetWidth, shape).toBe(sizes[shape]);
      await expect(style.rotate, shape).toBe(shape === 'diamond' ? '45deg' : 'none');
      const box = node.getBoundingClientRect();
      await expect([box.width, box.height], shape).toEqual([16, 16]);
    }
    const [first, second] = nodesOf(canvas.getByRole('list', { name: 'Dashed' })).map((node) =>
      node.getBoundingClientRect()
    ) as [DOMRect, DOMRect];
    await expect(
      Math.min(Math.abs(second.left - first.right), Math.abs(first.left - second.right))
    ).toBe(4);
  },
};

/**
 * The five category colors are the theme's: in every theme a solid mark is the color of the
 * theme's `--color-category-*` variable, and a hollow one has it as its border.
 */
export const CategoryColorsComeFromTheTheme: Story = {
  ...Fills,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const mark = (name: string) => markOf(canvas.getByRole('img', { name }));
    const probe = document.createElement('span');
    document.body.append(probe);
    try {
      inEachTheme(() => {
        for (const intent of ['teal', 'violet', 'orange', 'pink', 'indigo']) {
          probe.style.backgroundColor = `var(--color-category-${intent})`;
          const color = getComputedStyle(probe).backgroundColor;
          const solid = mark(`${intent}-square, ${capitalized(intent)} solid square`);
          const hollow = mark(`${intent}-square, ${capitalized(intent)} hollow square`);
          expect(getComputedStyle(solid).backgroundColor, `${intent} solid`).toBe(color);
          expect(getComputedStyle(hollow).borderTopColor, `${intent} hollow`).toBe(color);
        }
      });
    } finally {
      probe.remove();
    }
  },
};

// A marker of every intent, each on a hollow neutral square, after the groups of `Fills`.
const INTENT_MARKERS: NodeGridMarker[] = INTENTS.map((intent) => ({
  id: `dot-${intent}`,
  label: `${capitalized(intent)} dot`,
  intent,
}));
const MARKER_GROUP: NodeGridGroup = {
  id: 'markers',
  label: 'Markers',
  nodes: INTENTS.map((intent) => ({
    id: `dot-${intent}`,
    label: `dot-${intent}`,
    status: 'OK',
    state: 'neutral-hollow-square',
    marker: `dot-${intent}`,
  })),
};

/**
 * A mark is a graphic with no text: in every theme each solid mark and each marker's dot reach 3:1
 * against the card (WCAG 1.4.11). A hatched mark is the solid one's color, and so is the border
 * of a half, a hollow and a dashed one, which reach 3:1 too. Every mark and dot keeps its colors
 * in forced colors.
 */
export const StatesReachContrast: Story = {
  ...Fills,
  tags: ['!dev', '!autodocs'],
  args: {
    ...Fills.args,
    groups: [...FILL_GROUPS, MARKER_GROUP],
    markers: [FLAG, ...INTENT_MARKERS],
  },
  play: async ({ canvas, canvasElement }) => {
    const mark = (name: string) => markOf(canvas.getByRole('img', { name }));
    const nodes = nodesOf(canvasElement);
    const dots = nodes.flatMap((node) => dotOf(node) ?? []);
    // A flagged node in each fill, shape and intent, and the ten markers.
    await expect(dots).toHaveLength(150 + 10);
    for (const element of [...nodes.map(markOf), ...dots]) {
      await expect(getComputedStyle(element).forcedColorAdjust).toBe('none');
    }
    inEachTheme(() => {
      for (const intent of INTENTS) {
        for (const shape of MARK_SHAPES) {
          const name = (fill: NodeGridFill) =>
            `${intent}-${shape}, ${capitalized(intent)} ${fill} ${shape}`;
          const solid = mark(name('solid'));
          const hatched = mark(name('hatched'));
          const hollow = mark(name('hollow'));
          const half = mark(name('half'));
          const dashed = mark(name('dashed'));
          expectGraphicContrast(solid);
          const color = getComputedStyle(solid).backgroundColor;
          expect(getComputedStyle(hatched).backgroundColor, name('hatched')).toBe(color);
          expect(getComputedStyle(hollow).borderTopColor, name('hollow')).toBe(color);
          expectGraphicContrast(hollow, { property: 'border-color' });
          expect(getComputedStyle(half).borderTopColor, name('half')).toBe(color);
          expectGraphicContrast(half, { property: 'border-color' });
          expect(getComputedStyle(dashed).borderTopColor, name('dashed')).toBe(color);
          expectGraphicContrast(dashed, { property: 'border-color' });
        }
      }
      for (const dot of dots) expectGraphicContrast(dot);
    });
  },
};

/**
 * `nodeGridStateClass` paints an element of the app as the grid paints the marks of that state:
 * the same fill, stripes and border, in every theme, here a 16px square per state beside the grid.
 */
export const StateClassPaintsAsTheMarks: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid {...args} {...Fills.args} />
      <ul aria-label="Swatches" className="m-0 flex list-none flex-wrap gap-1 p-0">
        {FILL_STATES.filter((state) => state.shape === 'square').map((state) => (
          <li key={state.id} aria-label={state.label}>
            <span className={`block size-4 rounded-xs ${nodeGridStateClass(state)}`} />
          </li>
        ))}
      </ul>
    </div>
  ),
  play: async ({ canvas }) => {
    const paint = (element: Element) => {
      const style = getComputedStyle(element);
      return [
        style.backgroundColor,
        style.backgroundImage,
        style.borderTopWidth,
        style.borderTopStyle,
        style.borderTopColor,
        style.maskImage,
      ];
    };
    const swatches = within(canvas.getByRole('list', { name: 'Swatches' }));
    inEachTheme(() => {
      for (const state of FILL_STATES.filter((each) => each.shape === 'square')) {
        const swatch = swatches.getByLabelText(state.label).firstElementChild!;
        const mark = markOf(
          canvas.getByRole('img', { name: `${state.intent}-square, ${state.label}` })
        );
        expect(paint(swatch), state.label).toEqual(paint(mark));
      }
    });
  },
};

const MountOnClick = ({ children }: { children: ReactNode }) => {
  const [shown, setShown] = useState(false);
  return shown ? (
    children
  ) : (
    <button type="button" onClick={() => setShown(true)}>
      Show the grid
    </button>
  );
};

// A live screen's host: every tick builds its groups again, so the grid gets a new `groups` array
// each time, as it would from a snapshot that refreshes.
const TickingRack = () => {
  const [tick, setTick] = useState(0);
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setTick((count) => count + 1)}>
        Tick
      </button>
      <NodeGrid
        title={`Tick ${tick}`}
        states={RACK_STATES}
        markers={RACK_MARKERS}
        groups={[
          {
            id: 'r',
            label: 'Rack',
            nodes: [
              { id: 'x1', status: 'CRIT', state: 'busy', marker: 'muted' },
              { id: 'x2', status: 'CRIT' },
              { id: 'x3', status: 'INFO', state: 'maintenance', marker: 'muted' },
            ],
          },
        ]}
      />
    </div>
  );
};

/**
 * A node that names a state or a marker the grid does not declare is drawn and named by its
 * status, with no dot, and the grid warns once, however often its host hands it new groups.
 */
export const UndeclaredStatesFallBackToTheStatus: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <MountOnClick>
      <TickingRack />
    </MountOnClick>
  ),
  play: async ({ canvas }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Show the grid' }));
      const undeclared = await canvas.findByRole('img', { name: 'x1, Critical' });
      const plain = canvas.getByRole('img', { name: 'x2, Critical' });
      await expect(getComputedStyle(markOf(undeclared)).backgroundColor).toBe(
        getComputedStyle(markOf(plain)).backgroundColor
      );
      await expect(dotOf(undeclared)).toBeUndefined();
      // A declared state keeps its look; only the undeclared marker is left out.
      await expect(dotOf(canvas.getByRole('img', { name: 'x3, Maintenance' }))).toBeUndefined();
      await waitFor(() => expect(warn).toHaveBeenCalled());
      await expect(warn.mock.calls[0]![0]).toContain('state "busy", marker "muted"');
      // Two ticks: two new `groups` arrays, which run the check again. It does not warn again.
      await userEvent.click(canvas.getByRole('button', { name: 'Tick' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Tick' }));
      await expect(await canvas.findByText('Tick 2')).toBeVisible();
      await userEvent.hover(canvas.getByRole('img', { name: 'x1, Critical' }));
      await expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  },
};

/** The provider's `node` label writes the names, with the state and the marker it is handed. */
export const NodeNamesFollowTheLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        nodeGrid: {
          node: (name, status, marker) => `${name} : ${status}${marker ? ` (${marker})` : ''}`,
        },
      }}
    >
      <NodeGrid {...withStates} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: 'c018 : Maintenance (error under maintenance)' })
    ).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'c023 : Critical' })).toBeVisible();
  },
};

/** The counted legend starts at the start edge, and each entry reads "Maintenance 2" in both directions. */
export const CountedLegendMirrorsInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  args: withStates,
  render: (args) =>
    bothDirections(() => (
      <div className="w-[320px]">
        <NodeGrid {...args} />
      </div>
    )),
  play: async ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => box.querySelector('ul[aria-label="Legend"] li'));
    const { rtl } = expectMirrored(canvasElement, (box) =>
      within(box).getByRole('img', { name: 'c018, Maintenance, error under maintenance' })
    );
    // The dot stays at the centre of its mark.
    await expect(Math.abs(centre(dotOf(rtl)!).x - centre(rtl).x)).toBeLessThan(0.5);
    for (const dir of ['ltr', 'rtl'] as const) {
      const legend = within(directionBox(canvasElement, dir)).getByRole('list', { name: 'Legend' });
      expectReadsLeftToRight(within(legend).getByText('Maintenance'));
    }
  },
};

/** Switching the layer redraws the 488 hosts with that layer's states, every host counted once. */
export const StatesFollowTheLayer: Story = {
  ...States,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    for (const layer of LAYER_IDS) {
      const { label, states } = LAYERS[layer];
      await userEvent.click(canvas.getByRole('radio', { name: label }));
      const grid = await canvas.findByRole('group', { name: `Cluster map, ${label} layer` });
      await expect(nodesOf(canvasElement)).toHaveLength(488);
      const entries = legendTexts(within(grid).getByRole('list', { name: 'Legend' }));
      // Every state of the layer, in its order, and every host in one of them.
      await expect(
        entries.slice(0, states.length).map((text) => text!.replace(/ \d+$/, ''))
      ).toEqual(states.map((state) => state.label));
      const total = entries
        .slice(0, states.length)
        .reduce((sum, text) => sum + Number(text!.match(/(\d+)$/)![1]), 0);
      await expect(total, label).toBe(488);
    }
  },
};

// ── Group counts and the wrap layout ─────────────────────────────────────────

// The line written after a group's label: its parts, as read.
const lineOf = (list: HTMLElement) => {
  const label = list.ownerDocument.getElementById(list.getAttribute('aria-labelledby')!)!;
  // The label's paragraph, then the line's; the list itself when there is no line.
  const line = label.closest('p')!.nextElementSibling;
  return line?.tagName === 'P' ? Array.from(line.children, (part) => part.textContent) : [];
};

/**
 * `showGroupCounts` writes after each group's label its size, then its nodes that are not OK by
 * state in the legend's order, then by status for the ones with none, each with its mark. It counts
 * the group as given, whatever `show` hides, and the list keeps the group's label as its name.
 */
export const GroupCountsListTheNodesThatNeedALook: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...withStates, showGroupCounts: true },
  render: (args) => (
    <div className="space-y-4">
      <NodeGrid {...args} ariaLabel="All" />
      <NodeGrid {...args} ariaLabel="Alerting" show="alerting" />
      <NodeGrid ariaLabel="Statuses" groups={GROUPS.slice(0, 1)} showGroupCounts legend={false} />
      <NodeGrid {...args} ariaLabel="Off" showGroupCounts={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const rack1 = ['8 nodes', '1 Error', '2 Maintenance', '1 Off', '1 Drained', '1 CRIT'];
    for (const name of ['All', 'Alerting']) {
      const grid = within(canvas.getByRole('group', { name }));
      await expect(lineOf(grid.getByRole('list', { name: 'Rack 1' }))).toEqual(rack1);
    }
    // The OK nodes of an "Up" state are quiet: only the size.
    const all = within(canvas.getByRole('group', { name: 'All' }));
    await expect(lineOf(all.getByRole('list', { name: 'Rack 2' }))).toEqual(['2 nodes']);
    // Every entry but the size carries the mark of its nodes.
    const line = all
      .getByText('2 Maintenance')
      .closest('span:has(> [aria-hidden="true"])') as HTMLElement;
    const swatch = markOf(line);
    await expect(getComputedStyle(swatch).maskImage).toMatch(/^repeating-linear-gradient/);
    await expect(getComputedStyle(swatch).backgroundColor).toBe(
      getComputedStyle(markOf(all.getByRole('img', { name: 'c017, Maintenance' }))).backgroundColor
    );
    // Without states, by status in the words of the header, worst first.
    const statuses = within(canvas.getByRole('group', { name: 'Statuses' }));
    await expect(lineOf(statuses.getByRole('list', { name: 'Room A' }))).toEqual([
      '72 nodes',
      '30 CRIT',
      '12 WARN',
    ]);
    // Off by default: the label alone.
    const off = within(canvas.getByRole('group', { name: 'Off' }));
    await expect(lineOf(off.getByRole('list', { name: 'Rack 1' }))).toEqual([]);
  },
};

// A rack of 36 nodes and two of a few, for a 400px card: the big one wraps on two rows of 18, the
// small ones fit side by side under it.
const WRAP_GROUPS: NodeGridGroup[] = [
  { id: 'x', label: 'Rack X', size: 36, wide: true },
  { id: 'y', label: 'Rack Y', size: 4, wide: false },
  { id: 'z', label: 'Rack Z', size: 3, wide: false },
].map(({ id, label, size, wide }) => ({
  id,
  label,
  wide,
  nodes: Array.from({ length: size }, (_, index) => ({
    id: `${id}${index + 1}`,
    status: index % 7 === 3 ? ('WARN' as const) : ('OK' as const),
  })),
}));

/**
 * `groupLayout="wrap"`: a `wide` group takes a line of its own and wraps; the others share the
 * next lines at equal widths. The arrow keys move as the marks are drawn: down from the big group
 * into the small one under it, right from the end of one small group to the next.
 */
export const WrapLayoutPutsTheSmallGroupsSideBySide: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: WRAP_GROUPS, groupLayout: 'wrap', title: 'Racks' },
  render: (args) => (
    <div className="w-[400px]">
      <NodeGrid {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [x, y, z] = ['Rack X', 'Rack Y', 'Rack Z'].map((name) =>
      canvas.getByRole('list', { name })
    ) as [HTMLElement, HTMLElement, HTMLElement];
    const top = (element: Element) => Math.round(element.getBoundingClientRect().top);
    // The small racks share the line under the big one, at the same width.
    await expect(top(y)).toBe(top(z));
    await expect(top(y)).toBeGreaterThan(top(x));
    await expect(
      Math.abs(y.getBoundingClientRect().width - z.getBoundingClientRect().width)
    ).toBeLessThan(1);
    // The big one runs the full width and wraps: two rows of 18.
    const rows = new Set(nodesOf(x).map(top));
    await expect(rows.size).toBe(2);
    await expect(x.getBoundingClientRect().width).toBeGreaterThan(
      y.getBoundingClientRect().width + z.getBoundingClientRect().width
    );

    const nodes = nodesOf(canvasElement);
    const inList = (list: HTMLElement) => list.contains(document.activeElement);
    nodes[18]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(inList(y), 'down from the start of the second row lands in Rack Y').toBe(true);
    nodes[35]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(inList(z), 'down from the end of Rack X lands in Rack Z').toBe(true);
    nodes[39]!.focus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(nodes[40]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(inList(x)).toBe(true);
    await expect(top(document.activeElement!)).toBe(top(nodes[18]!));
  },
};

// The shape of the cluster the BlueBanquise UI maps: two big functions, wide, and four small
// ones of 2, 4, 26 and 8 hosts.
const CLUSTER_SHAPE: NodeGridGroup[] = [
  { id: 'fn_compute', size: 384, wide: true },
  { id: 'fn_gpu', size: 64, wide: true },
  { id: 'fn_management', size: 2, wide: false },
  { id: 'fn_service', size: 4, wide: false },
  { id: 'fn_storage', size: 26, wide: false },
  { id: 'fn_login', size: 8, wide: false },
].map(({ id, size, wide }) => ({
  id,
  label: id,
  wide,
  nodes: Array.from({ length: size }, (_, index) => ({
    id: `${id}-${index + 1}`,
    status: index % 9 === 4 ? ('CRIT' as const) : ('OK' as const),
  })),
}));

const SMALL = ['fn_management', 'fn_service', 'fn_storage', 'fn_login'];

/**
 * `groupLabelCase="asWritten"` keeps the group labels as the host wrote them (`fn_compute`) instead
 * of capitals, with the letter spacing that goes with them. The status words of the header and of
 * the group lines are the `statusBadge` labels: pass those to change them.
 */
export const GroupLabelCase: Story = {
  args: { groups: CLUSTER_SHAPE, groupLabelCase: 'asWritten' },
};

export const GroupLabelCaseChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: CLUSTER_SHAPE },
  render: (args) => (
    <div className="space-y-4">
      <div data-testid="upper">
        <NodeGrid {...args} ariaLabel="Default" />
      </div>
      <div data-testid="written">
        <NodeGrid {...args} ariaLabel="As written" groupLabelCase="asWritten" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const labelOf = (id: string) => within(canvas.getByTestId(id)).getByText('fn_compute');
    await expect(getComputedStyle(labelOf('upper')).textTransform).toBe('uppercase');
    await expect(getComputedStyle(labelOf('written')).textTransform).toBe('none');
  },
};

// The wide groups run the full width of the body, and the four small ones share one line at
// equal widths, each wrapping its marks inside its share.
const expectSharedLine = async (root: HTMLElement) => {
  const list = (name: string) => within(root).getByRole('list', { name });
  const body = list('fn_compute').closest<HTMLElement>('.overflow-y-auto')!;
  const inner = body.clientWidth - parseFloat(getComputedStyle(body).paddingLeft) * 2;
  for (const name of ['fn_compute', 'fn_gpu']) {
    await expect(Math.abs(list(name).getBoundingClientRect().width - inner), name).toBeLessThan(1);
  }
  // The groups, label and marks: they start on one line. Their marks may not, under lines of
  // counts that wrap differently in each share.
  const small = SMALL.map((name) => list(name).parentElement!.getBoundingClientRect());
  await expect(new Set(small.map((box) => Math.round(box.top))).size).toBe(1);
  const widths = small.map((box) => box.width);
  await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
  // Each group is as tall as what it holds, not stretched to the tallest of the line: its label
  // sits at its top, not centred in a stretched line of counts.
  for (const name of SMALL) {
    const group = list(name).parentElement!.getBoundingClientRect();
    const label = within(list(name).parentElement!).getByText(name).getBoundingClientRect();
    await expect(label.top - group.top, name).toBeLessThan(3);
  }
  // The 26 storage hosts wrap inside their share.
  const rows = new Set(
    nodesOf(list('fn_storage')).map((node) => Math.round(node.getBoundingClientRect().top))
  );
  await expect(rows.size).toBeGreaterThan(1);
};

/**
 * In a map body 707px wide, the width the BlueBanquise UI gives its map at 1600px, the two wide
 * groups run full width and the four small ones share one line at equal widths, their marks
 * wrapping inside. The arrow keys follow the marks as drawn, also inside a share that wraps and
 * between shares whose marks start at different heights.
 */
export const WrapSharesALineAtEqualWidths: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    groups: CLUSTER_SHAPE,
    groupLayout: 'wrap',
    card: false,
    showCounts: false,
    showGroupCounts: true,
    ariaLabel: 'Cluster map',
  },
  render: (args) => (
    <div className="w-[707px]">
      <NodeGrid {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expectSharedLine(canvasElement);
    const list = (name: string) => canvas.getByRole('list', { name });
    const storage = nodesOf(list('fn_storage'));
    const top = (element: Element) => Math.round(element.getBoundingClientRect().top);
    const perRow = storage.filter((node) => top(node) === top(storage[0]!)).length;
    // Down and up inside the storage share: the same column, one row lower, then back.
    storage[1]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(storage[1 + perRow]).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(storage[1]).toHaveFocus();
    // Along the line, from the end of one share to the start of the next, in reading order.
    const service = nodesOf(list('fn_service'));
    service.at(-1)!.focus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(storage[0]).toHaveFocus();
    // Up from the first row of a share, to the row drawn above it: the first row of a share
    // beside, when its line of counts is shorter, else the last row of the wide group.
    await userEvent.keyboard('{ArrowUp}');
    await expect(top(document.activeElement!)).toBeLessThan(top(storage[0]!));
    const firsts = SMALL.map((name) => nodesOf(list(name))[0]!);
    const highest = firsts.reduce((a, b) => (top(a) <= top(b) ? a : b));
    highest.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(list('fn_gpu').contains(document.activeElement)).toBe(true);
  },
};

/** At 1920px, with the room for many more, the four small groups still share a single line. */
export const WrapSharesALineOnADesktop: Story = {
  ...WrapSharesALineAtEqualWidths,
  tags: ['!dev', '!autodocs'],
  globals: { viewport: { value: 'desktop', isRotated: false } },
  render: (args) => <NodeGrid {...args} />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(1920);
    await expectSharedLine(canvasElement);
  },
};

/** At 375px the wrapped groups and their lines stay in the card; the page does not scroll sideways. */
export const WrapLayoutMobileChecks: Story = {
  ...States,
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const card = canvas.getByRole('group', { name: 'Cluster map, Federated layer' });
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
};

/**
 * The wrapped groups and the group lines start at the start edge; each count reads left to right.
 * The box gives each share room for its line of counts beside its label.
 */
export const GroupLinesMirrorInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: WRAP_GROUPS, groupLayout: 'wrap', showGroupCounts: true },
  render: (args) =>
    bothDirections(() => (
      <div className="w-[560px]">
        <NodeGrid {...args} />
      </div>
    )),
  play: async ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => within(box).getByRole('list', { name: 'Rack Z' }));
    expectMirrored(canvasElement, (box) => within(box).getByText('Rack Y'));
    // The line follows the label in the reading direction. Not at the same distance from the
    // edge: the label drops its letter spacing in right to left.
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = within(directionBox(canvasElement, dir));
      // The label's paragraph: its `bdi` takes the direction of its own words.
      expectBeyondEnd(box.getByText('4 nodes'), box.getByText('Rack Y').closest('p')!);
      expectReadsLeftToRight(box.getByText('4 nodes'));
      expectReadsLeftToRight(box.getByText('5 WARN'));
    }
  },
};

/** The provider's `groupSize` writes a group's size. */
export const GroupSizeFollowsTheLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ nodeGrid: { groupSize: (count) => `${count} hôtes` } }}>
      <NodeGrid groups={WRAP_GROUPS} showGroupCounts />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(lineOf(canvas.getByRole('list', { name: 'Rack X' }))[0]).toBe('36 hôtes');
  },
};

// ── Without a card ───────────────────────────────────────────────────────────

/**
 * `card={false}` takes away the border, the background, the corners and the outer padding, and
 * nothing else: the marks sit at the host card's padding, with room left for the focus ring, and
 * the grid is still one tab stop with its tooltip, its group lines and its legend.
 */
export const WithoutCardDropsOnlyTheFrame: Story = {
  ...WithoutCard,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const grid = canvas.getByRole('group', { name: 'Cluster map, Slurm layer' });
    const style = getComputedStyle(grid);
    await expect(style.borderTopWidth).toBe('0px');
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(style.borderTopLeftRadius).toBe('0px');
    // The marks start within 4px of the host's padding: the room the focus ring needs.
    const nodes = nodesOf(grid);
    const inset = startOffset(nodes[0]!, grid);
    await expect(inset).toBeGreaterThanOrEqual(2);
    await expect(inset).toBeLessThanOrEqual(4);
    // What the frame held stays.
    await expect(within(grid).getByRole('list', { name: 'Legend' })).toBeVisible();
    await expect(lineOf(within(grid).getByRole('list', { name: 'fn_compute' }))[0]).toBe(
      '384 nodes'
    );
    await expect(grid.querySelectorAll('[data-node][tabindex="0"]')).toHaveLength(1);
    await userEvent.click(canvas.getByRole('radio', { name: 'Slurm' }));
    await userEvent.tab();
    await expect(nodes[0]).toHaveFocus();
    await expectFocusRing(nodes[0]!);
    await expect(await body(canvasElement).findByRole('tooltip')).toHaveTextContent(
      nodes[0]!.getAttribute('aria-label')!.split(', ')[0]!
    );
  },
};

const MARKED_GROUPS = [
  {
    id: 'rack',
    label: 'Rack',
    nodes: [
      {
        id: 'n1',
        status: 'OK' as const,
        'data-testid': 'n1',
        // The grid finds its nodes by these two: what a node carries must not replace them.
        'data-key': 'mine',
      },
    ],
  },
];

export const DataAttributesGoOnTheNode: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <NodeGrid groups={MARKED_GROUPS} onNodeSelect={() => {}} />,
  play: async ({ canvas }) => {
    const node = canvas.getByRole('button', { name: /n1/ });
    await expect(node).toHaveAttribute('data-testid', 'n1');
    await expect(node).toHaveAttribute('data-key', expect.stringContaining('rack'));
  },
};

export const DataAttributesGoOnAPictureNode: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <NodeGrid groups={MARKED_GROUPS} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: /n1/ })).toHaveAttribute('data-testid', 'n1');
  },
};

const CHECK_STATES: NodeGridState[] = [
  { id: 'failed', label: 'Check failed', intent: 'danger' },
  { id: 'waiting', label: 'Review pending', intent: 'warning', shape: 'diamond' },
  { id: 'passed', label: 'Passed', intent: 'success', shape: 'circle' },
];
const reason = (state: NodeGridState) => (
  <span key={state.id} className="flex items-center gap-1.5">
    <StateMark state={state} size="sm" />
    {state.label}
  </span>
);
const SERVICES: NodeGridNode[] = [
  {
    id: 'api',
    status: 'CRIT',
    state: 'failed',
    detail: CHECK_STATES.slice(0, 2).map(reason),
    detailReplacesStatus: true,
  },
  { id: 'web', status: 'OK', state: 'passed' },
  {
    id: 'worker',
    status: 'OK',
    state: 'passed',
    nameDetail: 'last reading 2 h ago',
    detail: 'Last reading 2 h ago',
  },
];

/**
 * A node's own words. `detail` may list the reasons, each with its mark: `detailReplacesStatus`
 * then leaves out the status line, which would say the first one twice. `nameDetail` ends the
 * node's name ("worker, Passed, last reading 2 h ago") and is not drawn, so it is in `detail` too.
 */
export const NodeWords: Story = {
  parameters: portalDocsParams.md(),
  render: () => (
    <div className="max-w-xs pt-28">
      <NodeGrid
        states={CHECK_STATES}
        groups={[{ id: 'services', label: 'Services', nodes: SERVICES }]}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.hover(canvas.getByRole('img', { name: 'api, Check failed' }));
    await body(canvasElement).findByRole('tooltip');
  },
};

const tipLines = async (canvasElement: HTMLElement, node: HTMLElement) => {
  await userEvent.hover(node);
  const tip = await body(canvasElement).findByRole('tooltip');
  const lines = Array.from(tip.children, (line) => line.textContent);
  await userEvent.unhover(node);
  await waitFor(() => expect(body(canvasElement).queryByRole('tooltip')).toBeNull());
  return lines;
};

// Every `detail` that draws nothing: the status line is all the tooltip has to say the state.
const NOTHING = { empty: '', none: null, no: false, list: [] } as const;

export const NodeWordsReachTheNameAndTheTooltip: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <NodeGrid
      states={CHECK_STATES}
      markers={[{ id: 'muted', label: 'muted', intent: 'info' }]}
      groups={[
        {
          id: 'services',
          label: 'Services',
          nodes: [
            ...SERVICES,
            {
              id: 'queue',
              status: 'WARN',
              marker: 'muted',
              nameDetail: 'last reading 2 h ago',
              detail: 'Backlog',
              detailReplacesStatus: true,
            },
            { id: 'cron', status: 'WARN', nameDetail: '', detail: 'Late' },
            ...Object.entries(NOTHING).map(([id, detail]) => ({
              id,
              status: 'CRIT' as const,
              detail,
              detailReplacesStatus: true,
            })),
          ],
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(nodesOf(canvasElement).map((node) => node.getAttribute('aria-label'))).toEqual([
      'api, Check failed',
      'web, Passed',
      'worker, Passed, last reading 2 h ago',
      'queue, Warning, muted, last reading 2 h ago',
      'cron, Warning',
      'empty, Critical',
      'none, Critical',
      'no, Critical',
      'list, Critical',
    ]);
    const lines = (name: string) =>
      tipLines(canvasElement, canvas.getByRole('img', { name: new RegExp(`^${name},`) }));
    await expect(await lines('api')).toEqual(['api', 'Check failedReview pending']);
    await expect(await lines('worker')).toEqual(['worker', 'Passed', 'Last reading 2 h ago']);
    await expect(await lines('queue')).toEqual(['queue', 'muted', 'Backlog']);
    await expect(await lines('cron')).toEqual(['cron', 'Warning', 'Late']);
    for (const id of Object.keys(NOTHING)) {
      await expect((await lines(id)).slice(0, 2), id).toEqual([id, 'Critical']);
    }
  },
};

const nameLabels = (node: NodeGridProps['labels']) => (
  <NodeGrid
    labels={node}
    groups={[
      {
        id: 'services',
        label: 'Services',
        nodes: [{ id: 'worker', status: 'OK', nameDetail: 'last reading 2 h ago' }],
      },
    ]}
  />
);

/** A `labels.node` written for three arguments names as it did; a fourth gets `nameDetail`. */
export const NodeNameLabelTakesTheExtraWords: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      {nameLabels({ node: (name, status) => `${status}: ${name}` })}
      {nameLabels({ node: (name, status, _marker, detail) => `${name} (${detail}), ${status}` })}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'OK: worker' })).toBeVisible();
    await expect(
      canvas.getByRole('img', { name: 'worker (last reading 2 h ago), OK' })
    ).toBeVisible();
  },
};
