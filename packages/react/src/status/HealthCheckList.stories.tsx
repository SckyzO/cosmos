import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Card } from '../ui/Card';
import { DescriptionList } from '../data/DescriptionList';
import {
  DEPENDENCY_TREE,
  EVERY_STATUS,
  HEALTH_GROUPS,
  HEALTH_NOW,
  LONG_MESSAGE,
  MANY_GROUPS,
} from '../storybook-health';
import {
  bothDirections,
  directionBox,
  expectMirrored,
  expectFocusRing,
  expectNoHorizontalOverflow,
  expectGraphicContrast,
  expectReadsLeftToRight,
  expectTextContrastOnTint,
  inEachTheme,
  mobileViewport,
  tooltipReading,
} from '../storybook-helpers';
import { InEachDensity, expectDensitySteps } from '../storybook-density';
import {
  SlowFolds,
  clipOf,
  expectFoldClosed,
  expectFoldOpen,
  finishAnimations,
  foldOf,
  closedRotation,
  rotationOf,
} from '../storybook-folds';
import { COSMOS_ACCENTS } from '../settings/appearance';
import { HealthCheckList } from './HealthCheckList';
import { StatusBadge } from './StatusBadge';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Monitoring/Health Check List',
  component: HealthCheckList,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { groups: HEALTH_GROUPS, now: HEALTH_NOW },
} satisfies Meta<typeof HealthCheckList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four groups, in the order given. A row with an output has a toggle on its name. */
export const Default: Story = {};

/** One check of each status, outside any group. The status is a word, not only a colour. */
export const EveryStatus: Story = { args: { groups: undefined, checks: EVERY_STATUS } };

/** Thirty-two checks in four groups, a few failing. */
export const ManyChecks: Story = { args: { groups: MANY_GROUPS } };

/** A message that wraps, with an unbreakable URL in it: the row grows, nothing is cut. */
export const LongMessage: Story = {
  args: {
    groups: undefined,
    checks: [
      {
        id: 'tls',
        name: 'Payment gateway certificate chain',
        status: 'CRIT',
        target: 'https://pay.example.test/health',
        message: LONG_MESSAGE,
        latency: 5000,
        checkedAt: HEALTH_NOW - 30_000,
      },
      { id: 'ok', name: 'Primary DB', status: 'OK', message: 'Reachable', latency: 3 },
    ],
  },
};

/** `sort="severity"`: the groups with the worst check first, and in each the failing checks. */
export const SeveritySort: Story = { args: { sort: 'severity' } };

/** Groups collapse, and the OK ones start closed: the failing ones are what is left to read. */
export const GroupsCollapsed: Story = {
  args: { sort: 'severity', defaultCollapsedGroups: ['db', 'storage'] },
};

/** One small card per check, for a wall screen. The edge of each card carries its status. */
export const Grid: Story = { args: { variant: 'grid', sort: 'severity' } };

export const GridEveryStatus: Story = {
  args: { variant: 'grid', groups: undefined, checks: EVERY_STATUS },
};

/**
 * A dependency tree, read through nested groups: the API needs a database and an identity
 * provider, the database needs its storage. Each header shows the worst status under it, so a
 * failing leaf shows on every level above.
 */
export const DependencyTree: Story = {
  args: { groups: DEPENDENCY_TREE },
};

/** The same tree, worst branch first. */
export const DependencyTreeBySeverity: Story = {
  args: { groups: DEPENDENCY_TREE, sort: 'severity' },
};

/**
 * A check's output and a group unfold and fold back in 200 ms: the height runs from 0 to its size
 * while the content fades in and slides 4 px, and the chevron turns with it. A closed one is out of
 * the tab order and of the accessibility tree from the first frame.
 */
export const Folds: Story = {
  parameters: { settleMotion: false },
  args: { sort: 'severity' },
};

// A plain SVG line, as the stories of KpiCard draw: react stays chart-free. In an app, give the
// card a `Sparkline` from @sckyzo/cosmos-charts.
const LatencyTrend = () => {
  const points = [38, 41, 40, 44, 52, 61, 58, 73, 69, 84];
  const max = Math.max(...points);
  const path = points
    .map((p, i) => `${(i / (points.length - 1)) * 100},${36 - (p / max) * 32}`)
    .join(' ');
  return (
    <svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      role="img"
      aria-label="Latency, last 10 checks"
      className="text-brand-600 dark:text-brand-400 block h-10 w-28"
    >
      <polyline
        points={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

/** One check on its own, as a card: no component of its own, a `Card` with a `DescriptionList`. */
export const SingleCheckCard: Story = {
  render: () => (
    <Card className="max-w-md">
      <Card.Header>
        <span className="font-semibold text-[var(--color-text-primary)]">Prometheus API</span>
        <StatusBadge status="WARN" label="Warning" />
      </Card.Header>
      <Card.Body>
        <DescriptionList compact>
          <DescriptionList.Item label="Endpoint" mono>
            GET http://prometheus:9090/-/ready
          </DescriptionList.Item>
          <DescriptionList.Item label="Expected status">200</DescriptionList.Item>
          <DescriptionList.Item label="Interval">30 s</DescriptionList.Item>
          <DescriptionList.Item label="Last result">p95 1.8 s, above 1 s</DescriptionList.Item>
          <DescriptionList.Item label="Latency">
            <span className="flex items-center gap-3">
              <bdi>1,820 ms</bdi>
              <LatencyTrend />
            </span>
          </DescriptionList.Item>
        </DescriptionList>
      </Card.Body>
    </Card>
  ),
};

/** At 375px the rows stack, a long message wraps and nothing widens the page. */
const mobile: Story = {
  globals: mobileViewport,
  args: { groups: HEALTH_GROUPS.slice(0, 2), sort: 'severity' },
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: () => expectNoHorizontalOverflow(),
};

const mobileGrid: Story = {
  globals: mobileViewport,
  args: { variant: 'grid', groups: HEALTH_GROUPS.slice(0, 2), sort: 'severity' },
};

export const MobileGridChecks: Story = {
  ...mobileGrid,
  tags: ['!dev', '!autodocs'],
  play: () => expectNoHorizontalOverflow(),
};

const mobileLongMessage: Story = {
  ...LongMessage,
  globals: mobileViewport,
};

export const MobileLongMessageChecks: Story = {
  ...mobileLongMessage,
  tags: ['!dev', '!autodocs'],
  play: () => expectNoHorizontalOverflow(),
};

/** `nameWidth` widens the name column of a row, for check names that are long identifiers. */
const ECC_CHECK = {
  id: 'ecc',
  name: 'ssh_check_ram_ecc_errors',
  status: 'WARN' as const,
  message: 'Corrected errors on DIMM B2',
  latency: 120,
  checkedAt: HEALTH_NOW - 60_000,
};
const LONG_IDENTIFIER = 'ssh_check_ram_ecc_errors_corrected_and_uncorrected_total';

// The list measures its own width, which is the box minus its 1px border on each side: add them
// back to get a list of exactly 48rem, where the columns start.
const inList = (Story: () => React.ReactElement) => (
  <div style={{ width: 'calc(48rem + 2px)' }}>
    <Story />
  </div>
);

// Wide enough for both maximums: the name and the target share the free space equally until each
// reaches its own (14rem and 12rem), which takes about 56rem. In 48rem the name stops short.
const inWideList = (Story: () => React.ReactElement) => (
  <div style={{ width: 'calc(60rem + 2px)' }}>
    <Story />
  </div>
);

export const NameWidth: Story = {
  decorators: [inWideList],
  args: { groups: undefined, checks: [ECC_CHECK], nameWidth: '14rem' },
};

/** A name too long for its column wraps after a separator, never inside a word. */
export const LongNameWraps: Story = {
  decorators: [inList],
  args: {
    groups: undefined,
    checks: [{ ...ECC_CHECK, name: LONG_IDENTIFIER }],
  },
};

/**
 * In a list from 30rem to 48rem wide, a card or a two-thirds column, each check takes two lines:
 * the status, the name, the latency and the last check, then the target and the message under the
 * name. An output unfolds under them, lined up with the name. Here the list is 40rem wide.
 */
export const MiddleWidth: Story = {
  render: (args) => (
    <div style={{ width: 'calc(40rem + 2px)' }}>
      <HealthCheckList {...args} groups={undefined} checks={WIDTH_CHECKS} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /ssh_check_ram/ }));
    (document.activeElement as HTMLElement | null)?.blur();
  },
};

// ── Tests ────────────────────────────────────────────────────────────────────

/** Three boxes of the same checks: 360px stacks the parts, 560px lays two lines, 800px one row. */
const WIDTH_CHECKS = [
  {
    id: 'ram',
    name: 'ssh_check_ram',
    status: 'WARN' as const,
    target: 'node-12.example.net:22',
    message: 'Corrected errors on DIMM B2, replace the module at the next maintenance window',
    latency: 120,
    checkedAt: HEALTH_NOW - 60_000,
    output: 'EDAC MC0: 4 CE on DIMM_B2',
  },
  {
    id: 'disk',
    name: 'disk_smart',
    status: 'OK' as const,
    message: 'Healthy',
    latency: 80,
    checkedAt: HEALTH_NOW - 120_000,
  },
];

// A box is its list plus the 1px border on each side: the list measures `width` exactly, so 480 is
// 30rem and 768 is 48rem, where the layouts change.
const inBoxes = () => (
  <div className="space-y-4">
    {[360, 480, 560, 768, 800].map((width) => (
      <div key={width} style={{ width: width + 2 }}>
        <HealthCheckList
          ariaLabel={`${width}px`}
          checks={WIDTH_CHECKS}
          now={HEALTH_NOW}
          variant="list"
        />
      </div>
    ))}
  </div>
);

const startOf = (element: Element) => {
  const rect = element.getBoundingClientRect();
  // The page's direction: a <bdi> may be set the other way by its text, a row's start is the page's.
  return getComputedStyle(document.body).direction === 'rtl' ? rect.right : rect.left;
};

const partsOf = (list: HTMLElement) => {
  const row = within(list).getAllByRole('listitem')[0]!;
  const name = row.querySelector<HTMLElement>('.font-medium')!;
  const find = (text: string | RegExp) => within(row).getByText(text);
  return {
    row,
    name,
    target: find('node-12.example.net:22'),
    message: find(/Corrected errors/),
    latency: find('120 ms'),
    checkedAt: row.querySelector<HTMLElement>('time')!,
  };
};

/** A list sets its rows by its own width: stacked, two lines at the middle width, one row from 48rem. */
export const WidthChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: inBoxes,
  play: async ({ canvas }) => {
    // 360px: the name, the target and the message stack.
    const narrow = partsOf(canvas.getByRole('group', { name: '360px' }));
    const n = {
      name: narrow.name.getBoundingClientRect(),
      target: narrow.target.getBoundingClientRect(),
      message: narrow.message.getBoundingClientRect(),
    };
    await expect(n.target.top).toBeGreaterThanOrEqual(n.name.bottom - 1);
    await expect(n.message.top).toBeGreaterThanOrEqual(n.target.bottom - 1);

    // 560px: the latency and the last check sit on the name's line, at its end; the target and the
    // message are under the name, the target at the name's start.
    const mid = partsOf(canvas.getByRole('group', { name: '560px' }));
    const name = mid.name.getBoundingClientRect();
    for (const part of [mid.latency, mid.checkedAt]) {
      const rect = part.getBoundingClientRect();
      await expect(rect.top).toBeLessThan(name.bottom);
      await expect(rect.bottom).toBeGreaterThan(name.top);
    }
    const sign = getComputedStyle(mid.name).direction === 'rtl' ? -1 : 1;
    await expect(sign * (startOf(mid.latency) - startOf(mid.name))).toBeGreaterThan(0);
    await expect(sign * (startOf(mid.checkedAt) - startOf(mid.latency))).toBeGreaterThan(0);
    await expect(mid.target.getBoundingClientRect().top).toBeGreaterThanOrEqual(name.bottom - 1);
    // 7.25rem from the badge, the column of the name (the toggle of a name with an output is 4px out).
    await expect(
      Math.abs(sign * (startOf(mid.target) - startOf(mid.row.querySelector('span')!)) - 116)
    ).toBeLessThanOrEqual(1);
    await expect(mid.message.getBoundingClientRect().top).toBeGreaterThanOrEqual(name.bottom - 1);
    // A check with no target puts its message under the name, at the name's start.
    const second = within(canvas.getByRole('group', { name: '560px' })).getAllByRole(
      'listitem'
    )[1]!;
    await expect(
      Math.abs(
        startOf(within(second).getByText('Healthy')) -
          startOf(second.querySelector('.font-medium')!)
      )
    ).toBeLessThanOrEqual(1);

    // 480px is 30rem, the first width of the two lines: the latency is on the name's line.
    const edge = partsOf(canvas.getByRole('group', { name: '480px' }));
    await expect(edge.latency.getBoundingClientRect().top).toBeLessThan(
      edge.name.getBoundingClientRect().bottom
    );
    await expect(edge.target.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      edge.name.getBoundingClientRect().bottom - 1
    );
    // 768px is 48rem, the first width of the row: the target is on the name's line again.
    const row = partsOf(canvas.getByRole('group', { name: '768px' }));
    await expect(row.target.getBoundingClientRect().top).toBeLessThan(
      row.name.getBoundingClientRect().bottom
    );

    // 800px: one row, as before: every part on the name's line.
    const wide = partsOf(canvas.getByRole('group', { name: '800px' }));
    const w = wide.name.getBoundingClientRect();
    for (const part of [wide.target, wide.message, wide.latency, wide.checkedAt]) {
      const rect = part.getBoundingClientRect();
      await expect(rect.top).toBeLessThan(w.bottom);
    }
  },
};

/** The output of a check unfolds under it, lined up with the name, at the middle width too. */
export const MiddleWidthOutputChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: inBoxes,
  play: async ({ canvas }) => {
    const list = canvas.getByRole('group', { name: '560px' });
    const toggle = within(list).getByRole('button', { name: /ssh_check_ram/ });
    await userEvent.click(toggle);
    const output = list.ownerDocument.getElementById(toggle.getAttribute('aria-controls')!)!;
    // The name's column starts 7.25rem (6.5rem of badge and a 0.75rem gap) after the badge.
    const badge = toggle.closest('li')!.querySelector('span')!;
    const sign = getComputedStyle(toggle).direction === 'rtl' ? -1 : 1;
    await expect(Math.abs(sign * (startOf(output) - startOf(badge)) - 116)).toBeLessThanOrEqual(1);
  },
};

/**
 * `card={false}` drops the list's own border, corners and background, for a list placed in a card
 * of the host's. The card brings the panel color and clips its corners; the group headers keep
 * their tint.
 */
export const WithoutCard: Story = {
  args: { card: false },
  render: (args) => (
    <Card>
      <Card.Header>
        <span className="font-semibold text-[var(--color-text-primary)]">Probes</span>
      </Card.Header>
      <HealthCheckList {...args} />
    </Card>
  ),
};

export const CardlessChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { card: false, ariaLabel: 'Probes' },
  play: async ({ canvas }) => {
    const list = canvas.getByRole('group', { name: 'Probes' });
    const style = getComputedStyle(list);
    await expect(style.borderTopWidth).toBe('0px');
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(style.borderTopLeftRadius).toBe('0px');
    // A check's toggle still takes the focus.
    const toggle = within(list).getAllByRole('button', { expanded: false })[0]!;
    await expectFocusRing(toggle, { inset: true });
  },
};

/** The default draws the list's own card; the grid variant has none to drop. */
export const CardByDefaultChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ariaLabel: 'Probes' },
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByRole('group', { name: 'Probes' }));
    await expect(style.borderTopWidth).toBe('1px');
    await expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    await expect(parseFloat(style.borderTopLeftRadius)).toBeGreaterThan(0);
  },
};

const UNBREAKABLE =
  'https://metrics.example.net/api/v1/query_range?query=node_memory_MemAvailable_bytes_by_instance_and_job_for_the_last_hour_at_one_minute_steps';

/**
 * An unbreakable token in a message at the middle width must not widen the columns: the latency
 * and the last check stay inside the row, and nothing is clipped by the list's own overflow.
 */
export const LongUnbreakableMessageChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 562 }}>
      <HealthCheckList
        ariaLabel="long"
        checks={[{ ...WIDTH_CHECKS[0]!, id: 'long', message: `Corrected errors ${UNBREAKABLE}` }]}
        now={HEALTH_NOW}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('group', { name: 'long' });
    expectNoHorizontalOverflow(list);
    const { row, latency, checkedAt } = partsOf(list);
    const box = row.getBoundingClientRect();
    for (const part of [latency, checkedAt]) {
      const rect = part.getBoundingClientRect();
      await expect(rect.left).toBeGreaterThanOrEqual(box.left - 1);
      await expect(rect.right).toBeLessThanOrEqual(box.right + 1);
    }
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  },
};

const rowNames = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('li')).map(
    (row) => row.querySelector('.font-medium')?.textContent
  );

/** Every status is spelled out in a badge. */
export const ConveysStatusAsText: Story = {
  ...EveryStatus,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    for (const name of ['OK', 'Info', 'Unknown', 'Critical', 'Warning']) {
      await expect(canvas.getByText(name, { selector: 'span > bdi' })).toBeVisible();
    }
  },
};

/** `sort="severity"` orders the rows: critical, warning, unknown, info, OK. */
export const SeveritySortOrdersTheRows: Story = {
  ...EveryStatus,
  tags: ['!dev', '!autodocs'],
  args: { ...EveryStatus.args, sort: 'severity' },
  play: async ({ canvasElement }) => {
    await expect(rowNames(canvasElement)).toEqual([
      'Payment gateway',
      'Job queue',
      'Search index',
      'Certificate renewal',
      'Primary DB',
    ]);
  },
};

/** Groups are sorted too, the one holding the worst check first. */
export const SeveritySortOrdersTheGroups: Story = {
  tags: ['!dev', '!autodocs'],
  args: { sort: 'severity' },
  play: async ({ canvas }) => {
    const headers = canvas.getAllByRole('button', { expanded: true }).map((b) => b.textContent);
    await expect(headers[0]).toMatch(/^Queue/);
    await expect(headers[1]).toMatch(/^External APIs/);
    await expect(headers.at(-1)).toMatch(/^Cache and storage/);
  },
};

/** A group header shows the worst status and the counts, and collapses by keyboard. */
export const GroupHeaderShowsWorstAndCollapses: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const header = canvas.getByRole('button', { name: /^External APIs/ });
    await expect(header).toHaveTextContent('Warning');
    await expect(header).toHaveTextContent('1 Warning · 2 OK');
    await expect(header).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('Alertmanager')).toBeVisible();

    header.focus();
    await userEvent.keyboard('{Enter}');
    await expect(header).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByText('Alertmanager')).not.toBeVisible();

    await userEvent.keyboard(' ');
    await expect(header).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('Alertmanager')).toBeVisible();
  },
};

/** A nested group rolls the worst status of its leaves up to every header above. */
export const NestedHeadersShowTheWorstBelow: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: DEPENDENCY_TREE },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^API/ })).toHaveTextContent('Critical');
    await expect(canvas.getByRole('button', { name: /^Database/ })).toHaveTextContent('Warning');
    await expect(canvas.getByRole('button', { name: /^Block storage/ })).toHaveTextContent(
      'Warning'
    );
    await expect(canvas.getByRole('button', { name: /^Cache/ })).toHaveTextContent('OK');
  },
};

/** A row with an output opens it in a code block, and closes it again. */
export const OutputToggles: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Job queue' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByText(/oldest=94s/)).toBeNull();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText(/oldest=94s/)).toBeVisible();
    // Closed again, the block is folded, not unmounted: out of the page's reach and not shown.
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.getByText(/oldest=94s/)).not.toBeVisible();
  },
};

/**
 * A group's panel and a check's output are folds: closed, they are inert and out of the
 * accessibility tree at once, while the height is still moving, with their content mounted; open,
 * they are reachable at once and unclipped once at rest. Slowed to 2 s to read the middle.
 */
export const FoldsAreInertAtOnceAndKeepTheirContent: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: (args) => (
    <SlowFolds>
      <HealthCheckList {...args} />
    </SlowFolds>
  ),
  play: async ({ canvas }) => {
    // A group: open and at rest to begin with.
    const header = canvas.getByRole('button', { name: /^External APIs/ });
    const panel = foldOf(header);
    await expectFoldOpen(panel);
    await expect(canvas.getByRole('button', { name: 'Job queue' })).toBeVisible();

    // Closing: inert and hidden at once, the height still moving, the rows still mounted.
    await userEvent.click(header);
    await expect(header).toHaveAttribute('aria-expanded', 'false');
    expectFoldClosed(panel);
    await expect(panel.getBoundingClientRect().height).toBeGreaterThan(0);
    await expect(panel.getAnimations().length).toBeGreaterThan(0);
    await expect(getComputedStyle(clipOf(panel)).overflow).toBe('hidden');
    await expect(canvas.getByText('Alertmanager')).toBeInTheDocument();
    await finishAnimations(panel);
    await expect(panel.getBoundingClientRect().height).toBe(0);
    await expect(canvas.getByText('Alertmanager')).not.toBeVisible();

    // Opening: reachable at once, clipping while it moves, then at rest.
    await userEvent.click(header);
    await expect(header).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.inert).toBe(false);
    await expect(getComputedStyle(clipOf(panel)).overflow).toBe('hidden');
    await finishAnimations(panel);
    await expectFoldOpen(panel);
    await expect(panel.getBoundingClientRect().height).toBeGreaterThan(0);

    // An output: not mounted before it is first opened, then mounted for good.
    const toggle = canvas.getByRole('button', { name: 'Job queue' });
    const output = foldOf(toggle);
    expectFoldClosed(output);
    await expect(canvas.queryByText(/oldest=94s/)).toBeNull();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(output.inert).toBe(false);
    await expect(canvas.getByText(/oldest=94s/)).toBeInTheDocument();
    await finishAnimations(output);
    await expectFoldOpen(output);
    await userEvent.click(toggle);
    expectFoldClosed(output);
    await expect(canvas.getByText(/oldest=94s/)).toBeInTheDocument();
    await finishAnimations(output);
    await expect(output.getBoundingClientRect().height).toBe(0);
    await expect(canvas.getByText(/oldest=94s/)).not.toBeVisible();
  },
};

/** The chevron turns a quarter as the block opens: the same icon in both states, not a swap. */
export const ChevronTurnsWithTheBlock: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const group = canvas.getByRole('button', { name: /^External APIs/ });
    const check = canvas.getByRole('button', { name: 'Job queue' });
    const icon = group.querySelector('svg')!;
    await expect(rotationOf(icon)).toBe('90deg');
    await expect(rotationOf(check.querySelector('svg')!)).toBe(
      closedRotation(check.querySelector('svg')!)
    );
    await userEvent.click(group);
    await userEvent.click(check);
    await expect(group.querySelector('svg')).toBe(icon);
    await expect(rotationOf(icon)).toBe(closedRotation(icon));
    await expect(rotationOf(check.querySelector('svg')!)).toBe('90deg');
  },
};

/** Closed, an output takes no room: a row and a card are as tall as the same check with none. */
export const ClosedOutputTakesNoRoom: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [withOutput, without] = [
      EVERY_STATUS.find((c) => c.id === 'crit')!,
      { ...EVERY_STATUS.find((c) => c.id === 'crit')!, id: 'plain', output: undefined },
    ];
    return (
      <div className="max-w-md space-y-4">
        {(['list', 'grid'] as const).map((variant) => (
          <div key={variant} data-variant={variant} className="space-y-4">
            <HealthCheckList variant={variant} checks={[withOutput]} now={HEALTH_NOW} />
            <HealthCheckList variant={variant} checks={[without]} now={HEALTH_NOW} />
          </div>
        ))}
      </div>
    );
  },
  play: ({ canvasElement }) => {
    for (const variant of ['list', 'grid']) {
      const box = canvasElement.querySelector(`[data-variant="${variant}"]`)!;
      const [withOutput, without] = [...box.querySelectorAll('li')];
      expect(withOutput!.getBoundingClientRect().height, variant).toBe(
        without!.getBoundingClientRect().height
      );
    }
  },
};

/** With the Animations setting on "Reduced", a block opens and closes at once: nothing animates. */
export const ReducedMotionFoldsAtOnce: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  globals: { motion: 'reduced' },
  play: async ({ canvas }) => {
    const group = canvas.getByRole('button', { name: /^External APIs/ });
    const panel = foldOf(group);
    await expect(getComputedStyle(panel).transitionDuration).toBe('0s');
    await userEvent.click(group);
    expectFoldClosed(panel);
    await expect(panel.getAnimations({ subtree: true })).toHaveLength(0);
    await expect(panel.getBoundingClientRect().height).toBe(0);
    await userEvent.click(group);
    await expect(panel.getAnimations({ subtree: true })).toHaveLength(0);
    await expect(getComputedStyle(clipOf(panel)).overflow).toBe('visible');
  },
};

/** The collapsed groups are the host's to own. */
export const CollapsedGroupsControlled: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => {
    const [collapsed, setCollapsed] = useState<string[]>(['db']);
    return (
      <>
        <p data-testid="collapsed">{collapsed.join(',')}</p>
        <HealthCheckList
          {...args}
          collapsedGroups={collapsed}
          onCollapsedGroupsChange={setCollapsed}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Database/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    await userEvent.click(canvas.getByRole('button', { name: /^Queue/ }));
    await expect(canvas.getByTestId('collapsed')).toHaveTextContent('db,queue');
  },
};

/** A check row and a group header follow the page's `data-density`; the header is a control. */
export const RowsFollowPageDensity: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <InEachDensity>
      <HealthCheckList groups={HEALTH_GROUPS} now={HEALTH_NOW} />
    </InEachDensity>
  ),
  play: async ({ canvas }) => {
    await expectDensitySteps(canvas, (scope) => scope.getByText('Job queue').closest('li')!);
    await expectDensitySteps(canvas, (scope) => scope.getByRole('button', { name: /Queue/ }), {
      control: true,
    });
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The rows and the group headers follow the page: the status first, at the start, and the chevron
 * of a closed group turns around. The target, the message and the latency keep their order.
 */
export const RowsAndGroupsFollowTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultCollapsedGroups: ['db'] },
  render: (args) => bothDirections(() => <HealthCheckList {...args} />),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const canvas = within(box);
      const closed = canvas
        .getAllByRole('button', { expanded: false })
        .find((button) => button.textContent?.includes('Database'))!;
      expect(rotationOf(closed.querySelector('svg')!), `${dir}: closed group`).toBe(
        dir === 'rtl' ? '180deg' : 'none'
      );
      const open = canvas
        .getAllByRole('button', { expanded: true })
        .find((button) => button.textContent?.includes('Queue'))!;
      expect(rotationOf(open.querySelector('svg')!), `${dir}: open group`).toBe('90deg');
      expectReadsLeftToRight(canvas.getByText('312 jobs waiting (limit 200)'));
      expectReadsLeftToRight(canvas.getByText('redis://queue:6379/0'));
    }
    expectMirrored(canvasElement, (box) => within(box).getByText('Job queue'));
    expectMirrored(canvasElement, (box) => within(box).getByText('Queue'));
  },
};

// The width each message of EVERY_STATUS has to run in: the line under the name at a middle width.
const messageWidths = (canvasElement: HTMLElement) =>
  EVERY_STATUS.filter((check) => check.message).map(
    (check) =>
      within(canvasElement)
        .getByText(check.message!)
        .parentElement!.parentElement!.getBoundingClientRect().width
  );

/**
 * In a card about as wide as a tablet, the columns follow the list's own width, not the screen's:
 * the message keeps room to be read instead of one character per line.
 */
export const MessageKeepsRoomInACard: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: undefined, checks: EVERY_STATUS },
  render: (args) => (
    <div style={{ width: 700 }}>
      <HealthCheckList {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const width of messageWidths(canvasElement)) {
      await expect(width).toBeGreaterThanOrEqual(192);
    }
    // The message itself: every line but the last runs at least 192px, none is squeezed to a sliver.
    for (const check of EVERY_STATUS.filter((c) => c.message)) {
      const text = within(canvasElement).getByText(check.message!);
      const range = document.createRange();
      range.selectNodeContents(text);
      const lines = Array.from(range.getClientRects());
      for (const line of lines.slice(0, -1)) await expect(line.width).toBeGreaterThanOrEqual(192);
    }
  },
};

/** With room, a row stays one line of columns: the message beside the name. */
export const WideListKeepsItsColumns: Story = {
  tags: ['!dev', '!autodocs'],
  args: { groups: undefined, checks: EVERY_STATUS },
  render: (args) => (
    <div style={{ width: 1100 }}>
      <HealthCheckList {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const name = canvas.getByText('Job queue').getBoundingClientRect();
    const message = canvas.getByText('312 jobs waiting (limit 200)').getBoundingClientRect();
    await expect(Math.abs(message.top - name.top)).toBeLessThan(4);
  },
};

/** The provider writes the status names of the badges and of the counts. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        healthStatus: {
          OK: 'OK',
          WARN: 'Alerte',
          CRIT: 'Critique',
          UNKNOWN: 'Inconnu',
          INFO: 'Info',
        },
      }}
    >
      <HealthCheckList
        ariaLabel="Contrôles"
        groups={[
          {
            id: 'g',
            name: 'Base de données',
            checks: [
              { id: 'c1', name: 'Réplication', status: 'WARN' },
              { id: 'c2', name: 'Sauvegarde', status: 'CRIT' },
            ],
          },
        ]}
      />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Alerte').length).toBeGreaterThan(0);
    await expect(canvas.getAllByText('Critique').length).toBeGreaterThan(0);
    await expect(canvas.getByText(/1 Alerte/)).toBeVisible();
  },
};

const nameBox = (root: HTMLElement, name: string) => {
  const bdi = Array.from(root.querySelectorAll('li bdi')).find((b) => b.textContent === name);
  if (!bdi) throw new Error(`no check named ${name}`);
  return bdi as HTMLElement;
};

// The line each character of a name sits on: its top edge. A name cut by <wbr> is several text
// nodes, so `textLines` would count each one.
const charTops = (name: HTMLElement) => {
  const walker = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
  const char = document.createRange();
  const tops: number[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (let i = 0; i < node.textContent!.length; i++) {
      char.setStart(node, i);
      char.setEnd(node, i + 1);
      tops.push(Math.round(char.getClientRects()[0]!.top));
    }
  }
  return tops;
};

/** With `nameWidth="14rem"`, `ssh_check_ram_ecc_errors` fits on one line in a list 60rem wide. */
export const NameWidthKeepsALongNameOnOneLine: Story = {
  ...NameWidth,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const name = nameBox(canvasElement, 'ssh_check_ram_ecc_errors');
    await expect(new Set(charTops(name)).size).toBe(1);
  },
};

/** A name that does not fit breaks after `_`, `-` or `.`: every line but the last ends on one. */
export const LongNameWrapsAtASeparator: Story = {
  ...LongNameWraps,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const name = nameBox(canvasElement, LONG_IDENTIFIER);
    const tops = charTops(name);
    await expect(new Set(tops).size).toBeGreaterThan(1);
    for (let i = 1; i < tops.length; i++) {
      if (tops[i]! > tops[i - 1]!) await expect(LONG_IDENTIFIER[i - 1]).toMatch(/[_.-]/);
    }
  },
};

/** Without `nameWidth` the name column stops at 10rem, as it always did. */
export const NameColumnIsCappedAt10remByDefault: Story = {
  decorators: [inList],
  args: { groups: undefined, checks: [ECC_CHECK] },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const name = nameBox(canvasElement, 'ssh_check_ram_ecc_errors');
    const column = name.closest('span')!.getBoundingClientRect().width;
    await expect(column).toBeLessThanOrEqual(10 * rem + 1);
  },
};

/** Rows are separate grids: with `nameWidth`, every message still starts at the same x. */
export const NameWidthKeepsTheColumnsAligned: Story = {
  decorators: [inWideList],
  args: {
    groups: undefined,
    nameWidth: '14rem',
    checks: [
      { ...ECC_CHECK, id: 'a', name: 'ssh_check_ram_ecc_errors' },
      { ...ECC_CHECK, id: 'b', name: 'disk_usage', target: 'node-01.example.test' },
      { ...ECC_CHECK, id: 'c', name: 'cpu', target: 'a-very-long-hostname.cluster.example.test' },
    ],
  },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const starts = Array.from(canvasElement.querySelectorAll('li')).map((row) => {
      const message = Array.from(row.querySelectorAll('span')).find(
        (span) => span.textContent === 'Corrected errors on DIMM B2'
      );
      return Math.round(message!.getBoundingClientRect().left);
    });
    await expect(starts).toHaveLength(3);
    await expect(new Set(starts).size).toBe(1);
  },
};

// ── Highlighted checks ──────────────────────────────────────────────────────

/**
 * `highlightedChecks` marks some checks by id, whatever the `sort`: here those a group beside the
 * list sets, while the reader points at it. A bar at the start of the row and a tint, or a frame
 * around the card.
 */
export const HighlightedChecks: Story = {
  render: () => (
    <div className="space-y-6">
      {(['list', 'grid'] as const).map((variant) => (
        <HealthCheckList
          key={variant}
          variant={variant}
          checks={EVERY_STATUS}
          sort="severity"
          highlightedChecks={['ok', 'warn']}
          now={HEALTH_NOW}
        />
      ))}
    </div>
  ),
};

const highlightedNames = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('li'))
    .filter((row) => within(row).queryByText('Highlighted'))
    .map((row) => row.querySelector('.font-medium')?.textContent);

/**
 * The right checks are marked in both variants, before and after a status changes and the sort moves
 * them. The mark is a shape, a solid 3:1 bar or frame, and a word for a screen reader; the text of a
 * marked check stays readable on its tint.
 */
export const HighlightedChecksFollowTheSort: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [failed, setFailed] = useState(false);
    const checks = EVERY_STATUS.map((check) =>
      failed && check.id === 'ok' ? { ...check, status: 'CRIT' as const } : check
    );
    return (
      <>
        <button type="button" onClick={() => setFailed(true)}>
          Fail the database
        </button>
        {(['list', 'grid'] as const).map((variant) => (
          <HealthCheckList
            key={variant}
            ariaLabel={variant}
            variant={variant}
            checks={checks}
            sort="severity"
            highlightedChecks={['ok', 'warn', 'gone']}
            now={HEALTH_NOW}
          />
        ))}
      </>
    );
  },
  play: async ({ canvas }) => {
    const lists = () => ['list', 'grid'].map((name) => canvas.getByRole('group', { name }));
    for (const list of lists())
      await expect(highlightedNames(list)).toEqual(['Job queue', 'Primary DB']);
    await userEvent.click(canvas.getByRole('button', { name: 'Fail the database' }));
    for (const list of lists()) {
      await expect(highlightedNames(list)).toEqual(['Primary DB', 'Job queue']);
      await expect(rowNames(list).indexOf('Primary DB')).toBeLessThan(2);
    }

    const [rows, cards] = lists();
    const markedRow = within(rows!).getByText('Job queue').closest('li')!;
    const plainRow = within(rows!).getByText('Payment gateway').closest('li')!;
    const markedCard = within(cards!).getByText('Job queue').closest('li')!;
    const plainCard = within(cards!).getByText('Payment gateway').closest('li')!;
    await expect(getComputedStyle(plainRow, '::before').content).toBe('none');
    await expect(getComputedStyle(plainCard).outlineStyle).toBe('none');
    const probe = document.createElement('div');
    probe.className = 'h-1 bg-brand-500';
    markedRow.after(probe);
    inEachTheme(() => {
      const bar = getComputedStyle(markedRow, '::before');
      expect(bar.borderInlineStartWidth).toBe('3px');
      expect(bar.borderInlineStartColor).toBe(getComputedStyle(probe).backgroundColor);
      expect(getComputedStyle(markedCard).outlineWidth).toBe('2px');
      expect(getComputedStyle(markedCard).outlineColor).toBe(
        getComputedStyle(probe).backgroundColor
      );
      expectGraphicContrast(probe, { against: rows! });
    });
    // The text of a marked check, in every theme and accent.
    const root = document.documentElement;
    const accent = root.dataset.accent;
    try {
      for (const { id } of COSMOS_ACCENTS) {
        root.dataset.accent = id;
        inEachTheme(() => {
          for (const item of [markedRow, markedCard])
            expectTextContrastOnTint(within(item).getByText('312 jobs waiting (limit 200)'));
        });
      }
    } finally {
      if (accent === undefined) delete root.dataset.accent;
      else root.dataset.accent = accent;
    }
    probe.remove();
  },
};

/** The bar of a marked row is at the start of the line: the right in right to left. */
export const HighlightFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <HealthCheckList checks={EVERY_STATUS} highlightedChecks={['ok']} now={HEALTH_NOW} />
    )),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const row = within(directionBox(canvasElement, dir)).getByText('Primary DB').closest('li')!;
      const bar = getComputedStyle(row, '::before');
      const [start, end] = dir === 'rtl' ? [bar.right, bar.left] : [bar.left, bar.right];
      expect(start, dir).toBe('0px');
      expect(parseFloat(end), dir).toBeGreaterThan(0);
    }
  },
};

// ── Cut targets ─────────────────────────────────────────────────────────────

const SHORT_TARGET = 'tcp 10.0.0.1:22';
const LONG_TARGET = 'check_http --host api.example.test --uri /v1/status --expect 200';
const OTHER_TARGET = 'check_http --host api.example.test --uri /v1/ready --expect 204';

const TARGET_CHECKS = [
  { id: 'short', name: 'SSH', status: 'OK' as const, target: SHORT_TARGET, message: 'Open' },
  { id: 'status', name: 'Status', status: 'OK' as const, target: LONG_TARGET, message: '200' },
  { id: 'ready', name: 'Ready', status: 'WARN' as const, target: OTHER_TARGET, message: '503' },
];

/**
 * From 48rem wide the target keeps one line, and a longer one is cut. A tooltip then gives the whole
 * of it, on hover and on keyboard focus: here two probes that read the same until the cut.
 */
export const LongTargets: Story = {
  decorators: [inWideList],
  args: { groups: undefined, checks: TARGET_CHECKS },
  play: async ({ canvasElement }) => {
    const cut = await waitFor(() => {
      const target = canvasElement.querySelector<HTMLElement>('[tabindex="0"]');
      if (!target) throw new Error('no cut target yet');
      return target;
    });
    cut.focus();
  },
};

const focusableTargets = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('[tabindex="0"]')).map((target) => target.textContent);

/** A cut target is a tab stop that shows the whole of it; one that fits adds none. */
export const CutTargetIsReadFromTheKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  decorators: [inWideList],
  args: { groups: undefined, checks: TARGET_CHECKS },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(focusableTargets(canvasElement)).toEqual([LONG_TARGET, OTHER_TARGET])
    );
    await userEvent.tab();
    const target = document.activeElement as HTMLElement;
    await expect(target).toHaveTextContent(LONG_TARGET);
    await expect(target.scrollWidth).toBeGreaterThan(target.clientWidth);
    await expectFocusRing(target, { inset: true });
    await waitFor(() => expect(tooltipReading(LONG_TARGET)).toBeVisible());
    await userEvent.tab();
    await waitFor(() => expect(tooltipReading(OTHER_TARGET)).toBeVisible());
    // Past the last cut target, nothing else takes the focus in the list.
    await userEvent.tab();
    await expect(canvasElement.contains(document.activeElement)).toBe(false);
  },
};

/**
 * The tab stop follows the cut: it goes when the list narrows and the target wraps, comes back with
 * the width, and goes again when the target gets short with the width unchanged.
 */
export const TheTabStopFollowsTheCut: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [width, setWidth] = useState('60rem');
    const [target, setTarget] = useState(LONG_TARGET);
    return (
      <>
        <button type="button" onClick={() => setWidth('40rem')}>
          Narrow
        </button>
        <button type="button" onClick={() => setWidth('60rem')}>
          Widen
        </button>
        <button type="button" onClick={() => setTarget(SHORT_TARGET)}>
          Shorten
        </button>
        <div data-testid="box" style={{ width }}>
          <HealthCheckList checks={[{ ...TARGET_CHECKS[1]!, target }]} />
        </div>
      </>
    );
  },
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    const press = (name: string) => userEvent.click(canvas.getByRole('button', { name }));
    await waitFor(() => expect(focusableTargets(box)).toEqual([LONG_TARGET]));
    await press('Narrow');
    await waitFor(() => expect(focusableTargets(box)).toEqual([]));
    await expect(within(box).getByText(LONG_TARGET)).toBeVisible();
    await press('Widen');
    await waitFor(() => expect(focusableTargets(box)).toEqual([LONG_TARGET]));
    await press('Shorten');
    await waitFor(() => expect(focusableTargets(box)).toEqual([]));
    await expect(within(box).getByText(SHORT_TARGET)).toBeVisible();
  },
};

// jsdom, which the tests of many apps run in, has neither `document.fonts` nor `ResizeObserver`.
const asInJsdom = async (run: () => Promise<void>) => {
  const { ResizeObserver } = window;
  Object.defineProperty(document, 'fonts', { configurable: true, value: undefined });
  Reflect.set(window, 'ResizeObserver', undefined);
  try {
    await run();
  } finally {
    // The browser's own `fonts` is a getter of the prototype, which this one hid.
    Reflect.deleteProperty(document, 'fonts');
    Reflect.set(window, 'ResizeObserver', ResizeObserver);
  }
};

/** In jsdom's conditions, a list with a target mounts, finds its cut and unmounts. */
export const TargetsMountAsInJsdom: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [shown, setShown] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setShown(!shown)}>
          Toggle
        </button>
        <div data-testid="box" style={{ width: '60rem' }}>
          {shown && <HealthCheckList checks={TARGET_CHECKS} />}
        </div>
      </>
    );
  },
  play: async ({ canvas }) => {
    const toggle = () => userEvent.click(canvas.getByRole('button', { name: 'Toggle' }));
    await asInJsdom(async () => {
      await expect(document.fonts).toBeUndefined();
      await expect(typeof ResizeObserver).toBe('undefined');
      await toggle();
      await waitFor(() =>
        expect(focusableTargets(canvas.getByTestId('box'))).toEqual([LONG_TARGET, OTHER_TARGET])
      );
      await toggle();
      // An error thrown while unmounting would take the box away too.
      await waitFor(() => expect(canvas.getByTestId('box')).toBeEmptyDOMElement());
    });
    await expect(document.fonts).toBeDefined();
    await expect(typeof ResizeObserver).toBe('function');
  },
};
