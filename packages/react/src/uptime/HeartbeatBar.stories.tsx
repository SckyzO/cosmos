import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  beatsFrom,
  FLAPPING_BEATS,
  GAPPY_BEATS,
  MIXED_BEATS,
  UPTIME_NOW,
} from '../storybook-uptime';
import {
  bothDirections,
  directionBox,
  expectGraphicContrast,
  expectNoHorizontalOverflow,
  inDirection,
  inEachTheme,
  mobileViewport,
  portalDocsParams,
} from '../storybook-helpers';
import { HeartbeatBar } from './HeartbeatBar';
import { BEAT_NAME, BEAT_STATUSES, type BeatStatus } from './types';
import { beatName, fitCount, formatBeatTime } from './uptime';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Monitoring/Heartbeat Bar',
  component: HeartbeatBar,
  parameters: portalDocsParams.md(),
  tags: ['autodocs'],
  args: { beats: MIXED_BEATS },
} satisfies Meta<typeof HeartbeatBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Thin bars, the default. The down beats are taller than the rest. */
export const Default: Story = {};

/** The `legend` writes the statuses, and what sets a down beat apart besides its colour. */
export const WithLegend: Story = { args: { legend: true } };

export const Blocks: Story = { args: { variant: 'blocks', legend: true } };

export const Dots: Story = { args: { variant: 'dots', legend: true } };

/** `size="sm"` is 24px high, the height inside a `MonitorRow`. */
export const Small: Story = { args: { size: 'sm' } };

/** Every variant at both heights. */
export const VariantsAndHeights: Story = {
  render: (args) => (
    <div className="space-y-5">
      {(['bars', 'blocks', 'dots'] as const).flatMap((variant) =>
        (['md', 'sm'] as const).map((size) => (
          <div key={`${variant}-${size}`} className="flex items-center gap-4">
            <span className="w-28 shrink-0 text-sm text-[var(--color-text-secondary)]">
              {variant} · {size === 'md' ? '32' : '24'} px
            </span>
            <HeartbeatBar
              {...args}
              beats={MIXED_BEATS.slice(-40)}
              variant={variant}
              size={size}
              ariaLabel={`${variant}, ${size}`}
            />
          </div>
        ))
      )}
    </div>
  ),
};

const EVERY_STATUS = beatsFrom('uuuuuuuuggggmmmmdddddpppp');

/** One of each status, in the three variants: colour, and for a down beat, shape. */
export const EveryStatus: Story = {
  render: (args) => (
    <div className="space-y-5">
      {(['bars', 'blocks', 'dots'] as const).map((variant) => (
        <HeartbeatBar
          key={variant}
          {...args}
          beats={EVERY_STATUS}
          variant={variant}
          legend
          ariaLabel={`Every status, ${variant}`}
        />
      ))}
    </div>
  ),
};

/** A monitor that keeps going down and coming back. */
export const Flapping: Story = { args: { beats: FLAPPING_BEATS, legend: true } };

/** Long gaps: checks that did not run (pending) stand as stubs, between answers. */
export const LongGaps: Story = { args: { beats: GAPPY_BEATS, legend: true } };

/** Fewer beats than the width holds: the bar is as long as the history. */
export const FewBeats: Story = { args: { beats: MIXED_BEATS.slice(-8) } };

/**
 * No check has run yet: the bar draws nothing. Its frame is dashed here, to show the room it keeps
 * for the checks to come; a screen reader hears "No checks yet".
 */
export const NoBeats: Story = {
  args: { beats: [] },
  render: (args) => (
    <div className="space-y-2 p-4">
      <div className="rounded-lg border border-dashed border-gray-300 p-2 dark:border-gray-600">
        <HeartbeatBar {...args} />
      </div>
      <p className="text-sm text-[var(--color-text-secondary)]">
        The monitor was just added: no check has run yet.
      </p>
    </div>
  ),
};

/** A narrow container keeps the newest beats and drops the oldest. */
export const NarrowContainer: Story = {
  render: (args) => (
    <div className="w-60">
      <HeartbeatBar {...args} />
    </div>
  ),
};

/** At 375px the bar keeps the latest history and the page does not scroll sideways. */
const mobile: Story = {
  globals: mobileViewport,
  args: { legend: true },
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: ({ canvasElement }) => {
    expectNoHorizontalOverflow();
    const strip = canvasElement.querySelector<HTMLElement>('[role="group"]')!;
    const marks = strip.querySelectorAll('[role="img"]');
    expect(marks.length).toBeLessThan(MIXED_BEATS.length);
    expect(marks.length).toBe(fitCount(strip.clientWidth, 5, 3));
  },
};

const mobileDots: Story = {
  ...mobile,
  args: { variant: 'dots', legend: true },
  play: undefined,
};

export const MobileDotsChecks: Story = {
  ...mobileDots,
  tags: ['!dev', '!autodocs'],
  play: ({ canvasElement }) => {
    expectNoHorizontalOverflow();
    const strip = canvasElement.querySelector<HTMLElement>('[role="group"]')!;
    expect(strip.querySelectorAll('[role="img"]').length).toBe(fitCount(strip.clientWidth, 9, 5));
  },
};

// ── Tests ────────────────────────────────────────────────────────────────────

const marksOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('[role="img"]')];

/** Resized narrower, the bar keeps the newest beats; wider again, it gets the older ones back. */
export const KeepsTheNewestBeatsWhenNarrow: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div data-testid="box" style={{ width: 600 }}>
      <HeartbeatBar {...args} />
    </div>
  ),
  play: async ({ canvasElement, canvas }) => {
    const box = canvas.getByTestId('box');
    const strip = canvas.getByRole('group');
    // 600px hold 75 beats: the whole history of 60 is drawn.
    await waitFor(() => expect(marksOf(canvasElement)).toHaveLength(MIXED_BEATS.length));

    box.style.width = '120px';
    await waitFor(() => expect(marksOf(canvasElement)).toHaveLength(fitCount(120, 5, 3)));
    const kept = marksOf(canvasElement);
    // The beats that stay are the last ones of the history, in order, ending on the newest.
    const names = kept.map((mark) => mark.getAttribute('aria-label'));
    await expect(names).toEqual(MIXED_BEATS.slice(-kept.length).map((beat) => beatName(beat)));
    await expect(strip).toHaveAccessibleName(new RegExp(`^Last ${kept.length} checks: `));
    await expect(strip.scrollWidth).toBeLessThanOrEqual(strip.clientWidth);

    box.style.width = '600px';
    await waitFor(() => expect(marksOf(canvasElement)).toHaveLength(MIXED_BEATS.length));
  },
};

const NARROW_BOX: Story['render'] = (args) => (
  <div style={{ width: 200 }}>
    <HeartbeatBar {...args} />
  </div>
);

/** One tab stop, on the newest beat; arrows, Home and End move between beats. */
export const KeyboardNavigation: Story = {
  tags: ['!dev', '!autodocs'],
  render: NARROW_BOX,
  play: async ({ canvasElement, canvas }) => {
    const stops = () => canvasElement.querySelectorAll('[role="img"][tabindex="0"]');
    const marks = () => marksOf(canvasElement);
    await waitFor(() => expect(marks().length).toBeGreaterThan(3));
    await expect(stops()).toHaveLength(1);
    await expect(stops()[0]).toBe(marks().at(-1));

    await userEvent.tab();
    await expect(marks().at(-1)).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    await expect(marks().at(-2)).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(marks().at(-1)).toHaveFocus();
    // The ends stop the arrows.
    await userEvent.keyboard('{ArrowRight}');
    await expect(marks().at(-1)).toHaveFocus();

    await userEvent.keyboard('{Home}');
    await expect(marks()[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(marks()[0]).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(marks().at(-1)).toHaveFocus();

    // The tab stop followed the focus: still one.
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(stops()).toHaveLength(1);
    await expect(stops()[0]).toBe(marks().at(-3));

    // Tab leaves the bar, and coming back lands on the beat it remembered.
    await userEvent.tab();
    await expect(canvasElement.contains(document.activeElement)).toBe(false);
    await userEvent.tab({ shift: true });
    await expect(marks().at(-3)).toHaveFocus();
    await expect(canvas.getByRole('group')).toBeVisible();
  },
};

/** Focusing or hovering a beat shows its time, status, latency and message; Escape hides it. */
export const TooltipOnABeat: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    beats: [
      ...beatsFrom('uuu'),
      { time: UPTIME_NOW, status: 'down', latency: 5003, message: 'Timeout after 5 s' },
    ],
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(body.queryByRole('tooltip')).toBeNull();

    await userEvent.tab();
    const tip = await body.findByRole('tooltip');
    await expect(tip).toHaveTextContent('Down');
    await expect(tip).toHaveTextContent(formatBeatTime(UPTIME_NOW));
    await expect(tip).toHaveTextContent('5,003 ms');
    await expect(tip).toHaveTextContent('Timeout after 5 s');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('tooltip')).toBeNull());

    // The pointer shows it too, on the beat under it.
    const marks = marksOf(canvasElement);
    await userEvent.hover(marks[1]!);
    await expect(await body.findByRole('tooltip')).toHaveTextContent('Up');
    await userEvent.unhover(marks[1]!);
    await waitFor(() => expect(body.queryByRole('tooltip')).toBeNull());
  },
};

// The horizontal centre of an element.
const centreX = (element: Element) => {
  const box = element.getBoundingClientRect();
  return box.left + box.width / 2;
};

/**
 * The tooltip stays on the beat it describes when the focus or the pointer moves from one beat to
 * the next without it ever closing: the arrows batch the blur of one beat with the focus of the
 * next, and the pointer goes from a beat to its neighbour with nothing between them.
 */
export const TooltipFollowsTheBeat: Story = {
  tags: ['!dev', '!autodocs'],
  // Centred, so the tooltip has room on both sides in either direction: next to an edge of the
  // page it moves back inside and is no longer centred on its beat.
  render: (args) => (
    <div className="mx-auto" style={{ width: 200 }}>
      <HeartbeatBar {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const marks = marksOf(canvasElement);
    const sits = (mark: HTMLElement) => async () => {
      const tip = body.getByRole('tooltip');
      await expect(
        Math.abs(centreX(tip) - centreX(mark)),
        'tooltip centred on the beat'
      ).toBeLessThan(2);
    };

    await userEvent.tab();
    await expect(marks.at(-1)).toHaveFocus();
    await waitFor(sits(marks.at(-1)!));
    await userEvent.keyboard('{ArrowLeft}');
    await expect(marks.at(-2)).toHaveFocus();
    await waitFor(sits(marks.at(-2)!));
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await waitFor(sits(marks.at(-4)!));
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(sits(marks.at(-3)!));
    await expect(body.getAllByRole('tooltip')).toHaveLength(1);

    // The pointer, from one beat to the next.
    await userEvent.keyboard('{Escape}');
    await userEvent.hover(marks.at(-1)!);
    await waitFor(sits(marks.at(-1)!));
    await userEvent.hover(marks.at(-2)!);
    await waitFor(sits(marks.at(-2)!));
    await userEvent.hover(marks.at(-5)!);
    await waitFor(sits(marks.at(-5)!));
    await expect(body.getAllByRole('tooltip')).toHaveLength(1);
  },
};

/** Every status is in the name of its beat and in the legend, whatever its colour. */
export const StatusesReadWithoutColour: Story = {
  tags: ['!dev', '!autodocs'],
  args: { beats: EVERY_STATUS, legend: true, variant: 'blocks' },
  play: async ({ canvas, canvasElement }) => {
    const statuses = ['up', 'degraded', 'maintenance', 'down', 'pending'] as const;
    for (const status of statuses) {
      const beat = EVERY_STATUS.find((b) => b.status === status)!;
      await expect(
        canvas.getAllByRole('img', { name: new RegExp(`^${BEAT_NAME[beat.status]}, `) }).length
      ).toBeGreaterThan(0);
    }
    const legend = within(canvas.getByRole('list', { name: 'Legend' }));
    for (const status of Object.keys(BEAT_NAME) as BeatStatus[]) {
      await expect(legend.getByText(new RegExp(`^${BEAT_NAME[status]}`))).toBeVisible();
    }
    await expect(legend.getByText('Down (crossed block)')).toBeVisible();
    // A down beat has a shape of its own: the cross, a block of the others has not.
    const blocks = marksOf(canvasElement);
    const down = blocks.find((m) => m.getAttribute('aria-label')?.startsWith('Down'))!;
    const up = blocks.find((m) => m.getAttribute('aria-label')?.startsWith('Up'))!;
    await expect(getComputedStyle(down).backgroundImage).toContain('linear-gradient');
    await expect(getComputedStyle(up).backgroundImage).toBe('none');
  },
};

/** A down bar is taller than an up bar; a down dot is square where the others are round. */
export const DownBeatsDifferByShape: Story = {
  tags: ['!dev', '!autodocs'],
  args: { beats: beatsFrom('uudu'), variant: 'bars' },
  play: async ({ canvasElement }) => {
    const heights = () => marksOf(canvasElement).map((m) => m.getBoundingClientRect().height);
    await waitFor(() => expect(heights()).toHaveLength(4));
    const [up, , down] = heights() as [number, number, number];
    await expect(down).toBeGreaterThan(up);
  },
};

export const DownDotIsSquare: Story = {
  tags: ['!dev', '!autodocs'],
  args: { beats: beatsFrom('uudu'), variant: 'dots' },
  play: async ({ canvasElement }) => {
    const [up, , down] = marksOf(canvasElement) as [HTMLElement, HTMLElement, HTMLElement];
    await expect(getComputedStyle(up).borderTopLeftRadius).not.toBe(
      getComputedStyle(down).borderTopLeftRadius
    );
    await expect(parseFloat(getComputedStyle(down).borderTopLeftRadius)).toBeLessThan(3);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * Time runs from the left to the right, as the axis of a chart does: the oldest beat is at the
 * left and the newest at the right in both directions, and the arrow keys follow the screen.
 */
export const TimeKeepsItsOrderInBothDirections: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) =>
    bothDirections(() => (
      <div style={{ width: 300 }}>
        <HeartbeatBar {...args} />
      </div>
    )),
  play: async ({ canvasElement }) => {
    const lefts: number[] = [];
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      await waitFor(() => expect(marksOf(box).length).toBeGreaterThan(3));
      const marks = marksOf(box);
      const first = marks[0]!.getBoundingClientRect().left;
      expect(first, `${dir}: oldest at the left`).toBeLessThan(
        marks.at(-1)!.getBoundingClientRect().left
      );
      // From the left edge of the 300px frame, which sits at the end of a right-to-left box.
      const frame = within(box).getByRole('group').parentElement!.parentElement!;
      lefts.push(first - frame.getBoundingClientRect().left);
    }
    expect(lefts[1]).toBeCloseTo(lefts[0]!, 0);
  },
};

/** ArrowLeft goes to the older beat, the one on the left, whatever the direction of the page. */
export const ArrowsFollowTheScreen: Story = {
  tags: ['!dev', '!autodocs'],
  render: NARROW_BOX,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(marksOf(canvasElement).length).toBeGreaterThan(3));
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, async () => {
        const marks = marksOf(canvasElement);
        marks.at(-1)!.focus();
        await userEvent.keyboard('{ArrowLeft}');
        await expect(marks.at(-2)).toHaveFocus();
        await userEvent.keyboard('{ArrowRight}');
        await expect(marks.at(-1)).toHaveFocus();
      });
    }
  },
};

/** The provider writes the bar's name and legend, and the bar's own `labels` win over it. */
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
      <HeartbeatBar
        beats={[
          { time: '2026-01-15T10:00:00Z', status: 'up' as const },
          { time: '2026-01-15T10:01:00Z', status: 'down' as const },
        ]}
        legend
      />
      <HeartbeatBar beats={[]} labels={{ noChecks: 'Rien encore' }} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByLabelText('2 derniers contrôles : 1 en ligne, 1 hors ligne')
    ).toBeVisible();
    await expect(canvas.getByRole('list', { name: 'Légende' })).toHaveTextContent(
      'Hors ligne (barre plus haute)'
    );
    await expect(canvas.getByLabelText('Rien encore')).toBeVisible();
  },
};

// A beat is a graphic with no text: WCAG 1.4.11 asks 3:1 between its fill and the panel it sits
// on, in every theme (axe's color-contrast only reads text). A `pending` beat is left out: it is
// the absence of an answer, a gray stub, and the bar names it in words.
export const MarksReachContrast: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4 bg-[var(--color-bg-panel)] p-4">
      {(['bars', 'blocks', 'dots'] as const).map((variant) => (
        <HeartbeatBar
          key={variant}
          beats={beatsFrom('uuggmmdd')}
          variant={variant}
          legend
          ariaLabel={variant}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const beats = [...canvasElement.querySelectorAll('[role="group"] [data-mark]')];
    // Each key draws one swatch per status, in the order of BEAT_STATUSES.
    const swatches = [...canvasElement.querySelectorAll('ul[aria-label] li > span[aria-hidden]')];
    const used = swatches.filter(
      (_, index) => BEAT_STATUSES[index % BEAT_STATUSES.length] !== 'pending'
    );
    await expect(beats).toHaveLength(24);
    await expect(used).toHaveLength(12);
    inEachTheme(() => {
      for (const mark of [...beats, ...used]) expectGraphicContrast(mark);
    });
  },
};
