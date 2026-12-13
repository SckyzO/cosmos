import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { beatsFrom, FLAPPING_BEATS, GAPPY_BEATS, MIXED_BEATS } from '../storybook-uptime';
import {
  bothDirections,
  directionBox,
  expectGraphicContrast,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectReadsLeftToRight,
  inEachTheme,
  mobileViewport,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { InEachDensity, expectDensitySteps } from '../storybook-density';
import { MonitorRow, type MonitorRowProps } from './MonitorRow';
import { LabelsProvider } from '../labels/LabelsProvider';

const ALL_UP = beatsFrom('u'.repeat(60));

const meta = {
  title: 'Monitoring/Monitor Row',
  component: MonitorRow,
  parameters: portalDocsParams.md(),
  tags: ['autodocs'],
  args: { name: 'API', type: 'HTTP', beats: ALL_UP, uptime: 1 },
} satisfies Meta<typeof MonitorRow>;

export default meta;
type Story = StoryObj<typeof meta>;

type Monitor = MonitorRowProps & { id: string };

// One monitor per case of the mockup: up, degraded, down, paused.
const MONITORS: Monitor[] = [
  { id: 'api', name: 'API', type: 'HTTP', beats: ALL_UP, uptime: 1 },
  {
    id: 'prometheus',
    name: 'Prometheus',
    type: 'keyword',
    beats: beatsFrom('u'.repeat(38) + 'ggguugggguggg'.slice(0, 22)),
    uptime: 0.9992,
  },
  {
    id: 'dns',
    name: 'DNS resolver',
    type: 'DNS',
    beats: beatsFrom('u'.repeat(41) + 'dddudddddd'),
    uptime: 0.974,
  },
  {
    id: 'backup',
    name: 'Backup host',
    type: 'ping',
    beats: GAPPY_BEATS,
    uptime: null,
    paused: true,
  },
];

const Rows = ({ list = MONITORS }: { list?: Monitor[] }) => (
  <ul className="m-0 list-none divide-y divide-[var(--color-border)] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-0">
    {list.map(({ id, ...monitor }) => (
      <li key={id}>
        <MonitorRow {...monitor} />
      </li>
    ))}
  </ul>
);

/** One monitor as a line of a list. The state is a chip named in words. */
export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)]">
        <Story />
      </div>
    ),
  ],
};

/** A list of monitors: up, degraded, down, and paused. */
export const List: Story = { render: () => <Rows /> };

/** The same monitors as tiles of a grid. */
export const Cards: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      {MONITORS.map(({ id, ...monitor }) => (
        <MonitorRow key={id} {...monitor} variant="card" />
      ))}
    </div>
  ),
};

/** A monitor that keeps going down and coming back. */
export const Flapping: Story = {
  render: () => (
    <Rows
      list={[{ id: 'flap', name: 'Edge proxy', type: 'TCP', beats: FLAPPING_BEATS, uptime: 0.931 }]}
    />
  ),
};

/** Long gaps: checks that did not run stand as stubs, and the latest are pending. */
export const LongGaps: Story = {
  render: () => (
    <Rows
      list={[
        {
          id: 'gap',
          name: 'Batch runner',
          type: 'ping',
          beats: GAPPY_BEATS,
          status: 'pending',
          uptime: 0.97,
        },
      ]}
    />
  ),
};

/** A monitor in a maintenance window, and one with no beats at all. */
export const MaintenanceAndNew: Story = {
  render: () => (
    <Rows
      list={[
        {
          id: 'maint',
          name: 'Database',
          type: 'TCP',
          beats: beatsFrom('u'.repeat(50) + 'mmmmmmmmmm'),
          uptime: 1,
        },
        { id: 'new', name: 'New monitor', type: 'HTTP', beats: [], uptime: null },
      ]}
    />
  ),
};

/** The name is a link when `href` is set. */
export const WithLink: Story = { args: { href: '#api', name: 'API' } };

/** The type is any string: a protocol, a kind of check. */
export const TypesAreFreeStrings: Story = {
  render: () => (
    <Rows
      list={['HTTP', 'TCP', 'DNS', 'ping', 'keyword', 'gRPC', 'TLS certificate'].map((type) => ({
        id: type,
        name: `Monitor ${type}`,
        type,
        beats: ALL_UP,
        uptime: 1,
      }))}
    />
  ),
};

const STALE_SINCE = Date.UTC(2026, 0, 15, 9, 56, 0);
const NOW = Date.UTC(2026, 0, 15, 10, 0, 0);

/**
 * `stale` is when the last data came in: the status colours go grey, a "Stale · 4 minutes ago" tag
 * sits under the name and the state is read as stale. The monitor keeps its last known state.
 */
export const Stale: Story = {
  render: () => (
    <Rows
      list={MONITORS.slice(1, 3).map((monitor) => ({ ...monitor, stale: STALE_SINCE, now: NOW }))}
    />
  ),
};

export const StaleCards: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      {MONITORS.slice(1, 3).map(({ id, ...monitor }) => (
        <MonitorRow key={id} {...monitor} variant="card" stale={STALE_SINCE} now={NOW} />
      ))}
    </div>
  ),
};

const staleMobile: Story = {
  ...Stale,
  globals: mobileViewport,
};

export const StaleMobileChecks: Story = {
  ...staleMobile,
  tags: ['!dev', '!autodocs'],
  play: () => expectNoHorizontalOverflow(),
};

/** At 375px a row stacks: the status and name, then the beats, with the figures on the first line. */
const mobileRows: Story = {
  render: () => <Rows />,
  globals: mobileViewport,
};

export const MobileRowsChecks: Story = {
  ...mobileRows,
  tags: ['!dev', '!autodocs'],
  play: ({ canvasElement }) => {
    expectNoHorizontalOverflow();
    const rows = canvasElement.querySelectorAll('li > div');
    expect(rows.length).toBe(MONITORS.length);
  },
};

const mobileCards: Story = {
  render: Cards.render,
  globals: mobileViewport,
};

export const MobileCardsChecks: Story = {
  ...mobileCards,
  tags: ['!dev', '!autodocs'],
  play: () => expectNoHorizontalOverflow(),
};

// ── Tests ────────────────────────────────────────────────────────────────────

/** The state is read from the last beat, overridden by `status`, and paused wins over both. */
export const StateIsNamedInWords: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <ul className="m-0 list-none p-0">
      <li>
        <MonitorRow name="Last up" beats={beatsFrom('dddu')} />
      </li>
      <li>
        <MonitorRow name="Last down" beats={beatsFrom('uudd')} />
      </li>
      <li>
        <MonitorRow name="Forced" beats={beatsFrom('uuuu')} status="degraded" />
      </li>
      <li>
        <MonitorRow name="Paused one" beats={beatsFrom('uuuu')} status="down" paused />
      </li>
      <li>
        <MonitorRow name="Empty" beats={[]} />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    const item = (name: string) => within(canvas.getByText(name).closest('li')!);
    await expect(item('Last up').getByRole('img', { name: 'Up' })).toBeInTheDocument();
    await expect(item('Last down').getByRole('img', { name: 'Down' })).toBeInTheDocument();
    await expect(item('Forced').getByRole('img', { name: 'Degraded' })).toBeInTheDocument();
    await expect(item('Paused one').getByRole('img', { name: 'Paused' })).toBeInTheDocument();
    await expect(item('Paused one').getByText('Paused', { selector: 'span' })).toBeVisible();
    await expect(item('Empty').getByRole('img', { name: 'Pending' })).toBeInTheDocument();
  },
};

/** The tag says how old the data is, and the state is named as stale. */
export const StaleIsWrittenAndNamed: Story = {
  tags: ['!dev', '!autodocs'],
  args: { stale: STALE_SINCE, now: NOW, beats: beatsFrom('uudd'), uptime: 0.97 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Stale/)).toHaveTextContent('Stale · 4 minutes ago');
    await expect(canvas.getByRole('img', { name: 'Down, stale' })).toBeInTheDocument();
    await expect(canvas.queryByRole('img', { name: 'Down' })).toBeNull();
  },
};

/** The state chip, the beats and the uptime turn grey; the tag does not. */
export const StaleMutesTheStatusColours: Story = {
  tags: ['!dev', '!autodocs'],
  args: { stale: STALE_SINCE, now: NOW, beats: beatsFrom('uudd'), uptime: 0.97 },
  play: async ({ canvas }) => {
    // A mark is muted when it, or one of its ancestors, carries a grayscale filter.
    const muted = (el: Element | null): boolean =>
      el !== null && (getComputedStyle(el).filter.includes('grayscale') || muted(el.parentElement));
    await expect(muted(canvas.getByRole('img', { name: 'Down, stale' }))).toBe(true);
    await expect(muted(canvas.getByLabelText('API: recent checks'))).toBe(true);
    await expect(muted(canvas.getByText('97%'))).toBe(true);
    await expect(muted(canvas.getByText(/^Stale/))).toBe(false);
  },
};

export const FreshDataSaysNothingOfStaleness: Story = {
  tags: ['!dev', '!autodocs'],
  args: { beats: beatsFrom('uudd'), uptime: 0.97 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/^Stale/)).toBeNull();
    await expect(canvas.getByRole('img', { name: 'Down' })).toBeInTheDocument();
  },
};

/** The uptime and the latency are read in words as well as shown: with a name, and "No data". */
export const FiguresAreNamed: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <ul className="m-0 list-none p-0">
      <li>
        <MonitorRow name="Healthy" beats={ALL_UP} uptime={0.9995} />
      </li>
      <li>
        <MonitorRow name="Down" beats={beatsFrom('uudd')} uptime={0.97} />
      </li>
      <li>
        <MonitorRow name="Fresh monitor" beats={[]} />
      </li>
      <li>
        <MonitorRow name="Fixed latency" beats={ALL_UP} latency={1480} uptime={0.9992} />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    const item = (name: string) => within(canvas.getByText(name).closest('li')!);
    await expect(item('Healthy').getByText('99.95%')).toBeVisible();
    await expect(item('Healthy').getByText(/Latency:/)).toBeInTheDocument();
    // A down monitor has no response time to show.
    await expect(item('Down').getByText('No response time')).toBeInTheDocument();
    await expect(item('Fresh monitor').getByText('No data')).toBeInTheDocument();
    await expect(item('Fixed latency').getByText('1,480 ms')).toBeVisible();
  },
};

/** The beats keep the HeartbeatBar's keyboard model and tooltips inside a row. */
export const BeatsAreReachableInARow: Story = {
  tags: ['!dev', '!autodocs'],
  args: { beats: MIXED_BEATS },
  render: (args) => (
    <div style={{ width: 720 }}>
      <MonitorRow {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const group = within(canvasElement).getByRole('group', { name: 'API: recent checks' });
    await userEvent.tab();
    await waitFor(() => expect(group.contains(document.activeElement)).toBe(true));
    await expect(await body.findByRole('tooltip')).toBeVisible();
    // The bar of a row is 24px high.
    await expect(group.getBoundingClientRect().height).toBe(24);
  },
};

/** A monitor row follows the page's `data-density`. */
export const RowFollowsPageDensity: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <InEachDensity>
      <MonitorRow {...args} />
    </InEachDensity>
  ),
  play: async ({ canvas }) => {
    await expectDensitySteps(canvas, (_scope, region) => region.firstElementChild!);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The row follows the page: the state chip and the name at the start, the figures at the end,
 * each one in its own order. The beats between them keep their time order.
 */
export const RowFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) =>
    bothDirections(() => (
      <div style={{ width: 720 }}>
        <MonitorRow {...args} uptime={0.9995} beats={MIXED_BEATS} />
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const canvas = within(box);
      await waitFor(() => expect(canvas.getAllByRole('img').length).toBeGreaterThan(5));
      const chip = canvas.getAllByRole('img')[0]!;
      expect(startOffset(chip, box), `${dir}: chip first`).toBeLessThan(
        startOffset(canvas.getByText('API'), box)
      );
      expectReadsLeftToRight(canvas.getByText('99.95%'));
      const beats = canvas.getByRole('group');
      const marks = within(beats).getAllByRole('img');
      expect(marks[0]!.getBoundingClientRect().left, `${dir}: oldest beat`).toBeLessThan(
        marks.at(-1)!.getBoundingClientRect().left
      );
    }
    expectMirrored(canvasElement, (box) => within(box).getByText('API'));
    expectMirrored(canvasElement, (box) => within(box).getByText('99.95%'));
  },
};

/** The provider writes the row's labels, and the row's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        uptime: {
          up: 'En ligne',
          down: 'Hors ligne',
          paused: 'En pause',
          noData: 'Pas de données',
          noChecks: 'Aucun contrôle',
          lastChecks: (count, summary) => `${count} derniers contrôles : ${summary}`,
          legend: 'Légende',
          downBars: 'barre plus haute',
          downLegend: (name, shape) => `${name} (${shape})`,
          uptimeOf: (uptime) => `${uptime} de disponibilité`,
          noDays: 'Aucune disponibilité',
          dailyUptime: (count) => `Disponibilité sur ${count} jours`,
          daysAgo: (count) => `Il y a ${count} jours`,
          today: "Aujourd'hui",
          limitBelow: (limit) => `Moins de ${limit}`,
          uptimeGroup: 'Disponibilité',
          uptimeCard: (period) => `Disponibilité, ${period}`,
          dailyUptimeCard: (period) => `Disponibilité par jour, ${period}`,
          avgResponse: 'Réponse moy.',
          certificate: 'Certificat',
          warning: 'Avertissement',
          daysLeft: (days) => `${days} jours restants`,
          uptime24h: 'Disponibilité 24 h',
          latency: 'Latence',
          recentChecks: (name) => `${name} : derniers contrôles`,
        },
      }}
    >
      <MonitorRow
        name="API"
        beats={[
          { time: '2026-01-15T10:00:00Z', status: 'up' as const },
          { time: '2026-01-15T10:01:00Z', status: 'down' as const },
        ]}
        paused
        uptime={0.999}
        variant="card"
      />
      <MonitorRow name="Base" beats={[]} labels={{ latency: 'Délai' }} variant="card" />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('En pause').length).toBeGreaterThan(0);
    await expect(canvas.getAllByText('Disponibilité 24 h').length).toBeGreaterThan(0);
    await expect(canvas.getByLabelText('API : derniers contrôles')).toBeVisible();
    // The row's own label wins over the provider's.
    await expect(canvas.getByText('Délai')).toBeVisible();
  },
};

// The state dot sits on a tint of its status, not on the panel: WCAG 1.4.11 asks 3:1 against that
// chip, and the beats of the row against the card, in every theme. A pending or paused row is
// gray on purpose and left out.
export const MarksReachContrast: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-3 bg-[var(--color-bg-panel)] p-4">
      {(['u', 'g', 'd', 'm'] as const).map((letter) => (
        <MonitorRow
          key={letter}
          name={`Monitor ${letter}`}
          beats={beatsFrom(letter.repeat(8))}
          variant="card"
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const chips = [
      ...canvasElement.querySelectorAll<HTMLElement>('[role="img"][aria-label]'),
    ].filter((el) => el.firstElementChild?.getAttribute('aria-hidden') === 'true');
    const beats = [...canvasElement.querySelectorAll('[role="group"] [data-mark]')];
    await expect(chips).toHaveLength(4);
    await expect(beats).toHaveLength(32);
    inEachTheme(() => {
      for (const chip of chips) {
        expectGraphicContrast(chip.firstElementChild!, { against: chip });
      }
      for (const beat of beats) expectGraphicContrast(beat);
    });
  },
};
