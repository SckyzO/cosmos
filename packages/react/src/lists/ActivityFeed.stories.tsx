import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Check, Power, Send, ThumbsUp, TriangleAlert, User, Wrench } from 'lucide-react';
import { bothDirections, directionBox, endOffset, expectMirrored } from '../storybook-helpers';
import { ActivityFeed, type ActivityFeedSize } from './ActivityFeed';

const meta = {
  title: 'Lists/Activity Feed',
  component: ActivityFeed,
  subcomponents: { 'ActivityFeed.Item': ActivityFeed.Item },
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { children: null },
} satisfies Meta<typeof ActivityFeed>;

export default meta;
type Story = StoryObj<typeof meta>;

// TUI Plus pattern "Simple with icons" — colored circle icons + connector
// + content + timestamp.
export const SimpleWithIcons: Story = {
  render: () => (
    <div className="max-w-2xl bg-[var(--color-bg-panel)] p-8">
      <ActivityFeed>
        <ActivityFeed.Item
          icon={User}
          intent="neutral"
          timestamp={<time dateTime="2026-09-20">Sep 20</time>}
        >
          Applied to{' '}
          <span className="font-medium text-gray-900 dark:text-white">Front End Developer</span>
        </ActivityFeed.Item>
        <ActivityFeed.Item
          icon={ThumbsUp}
          intent="info"
          timestamp={<time dateTime="2026-09-22">Sep 22</time>}
        >
          Advanced to phone screening by{' '}
          <span className="font-medium text-gray-900 dark:text-white">Bethany Blake</span>
        </ActivityFeed.Item>
        <ActivityFeed.Item
          icon={Check}
          intent="success"
          timestamp={<time dateTime="2026-09-28">Sep 28</time>}
        >
          Completed phone screening with{' '}
          <span className="font-medium text-gray-900 dark:text-white">Martha Gardner</span>
        </ActivityFeed.Item>
        <ActivityFeed.Item
          icon={ThumbsUp}
          intent="info"
          timestamp={<time dateTime="2026-09-30">Sep 30</time>}
        >
          Advanced to interview by{' '}
          <span className="font-medium text-gray-900 dark:text-white">Bethany Blake</span>
        </ActivityFeed.Item>
        <ActivityFeed.Item
          icon={Check}
          intent="success"
          timestamp={<time dateTime="2026-10-04">Oct 4</time>}
        >
          Completed interview with{' '}
          <span className="font-medium text-gray-900 dark:text-white">Katherine Snyder</span>
        </ActivityFeed.Item>
      </ActivityFeed>
    </div>
  ),
};

// Mixed intents — danger + warning + info + success in one feed.
export const MixedIntents: Story = {
  render: () => (
    <div className="max-w-2xl bg-[var(--color-bg-panel)] p-8">
      <ActivityFeed>
        <ActivityFeed.Item icon={Send} intent="info" timestamp="2m ago">
          Triggered alert pipeline run
        </ActivityFeed.Item>
        <ActivityFeed.Item icon={Check} intent="success" timestamp="1m ago">
          All probes returned green
        </ActivityFeed.Item>
      </ActivityFeed>
    </div>
  ),
};

const TwoLines = ({ title, text }: { title: string; text: string }) => (
  <>
    <p className="truncate font-medium text-gray-900 dark:text-white">{title}</p>
    <p className="truncate text-xs">{text}</p>
  </>
);

const NodeEvents = ({ size }: { size?: ActivityFeedSize }) => (
  <ActivityFeed size={size} aria-label={`Node events, ${size ?? 'default'}`}>
    <ActivityFeed.Item icon={TriangleAlert} intent="danger" timestamp="2m ago">
      <TwoLines title="Node down" text="node-014 stopped answering" />
    </ActivityFeed.Item>
    <ActivityFeed.Item icon={Power} intent="info" timestamp="9m ago">
      <TwoLines title="Reboot" text="node-014, by M. Gardner" />
    </ActivityFeed.Item>
    <ActivityFeed.Item icon={Wrench} intent="warning" timestamp="26m ago">
      <TwoLines title="Maintenance" text="Rack B4, until 18:00" />
    </ActivityFeed.Item>
    <ActivityFeed.Item icon={Check} intent="success" timestamp="1h ago">
      <TwoLines title="Alert resolved" text="Fan speed on node-009" />
    </ActivityFeed.Item>
  </ActivityFeed>
);

/**
 * `size="sm"` is for a feed in a dashboard card: a row with a title and a line of text is 48px high,
 * where the default `md` takes 74px.
 */
export const Sizes: Story = {
  render: () => (
    <div className="grid max-w-3xl items-start gap-6 sm:grid-cols-2">
      {(['md', 'sm'] as const).map((size) => (
        <div key={size} className="rounded-xl bg-[var(--color-bg-panel)] p-5">
          <p className="mb-4 text-xs font-medium text-[var(--color-text-muted)]">{size}</p>
          <NodeEvents size={size} />
        </div>
      ))}
    </div>
  ),
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const RootIsUlWithRoleList: Story = {
  tags: ['!dev'],
  render: () => (
    <ActivityFeed data-testid="af">
      <ActivityFeed.Item icon={User}>x</ActivityFeed.Item>
    </ActivityFeed>
  ),
  play: async ({ canvasElement }) => {
    const ul = canvasElement.querySelector('ul[data-testid="af"]');
    await expect(ul).not.toBeNull();
    await expect(ul).toHaveAttribute('role', 'list');
  },
};

export const LastItemHidesConnector: Story = {
  tags: ['!dev'],
  render: () => (
    <ActivityFeed>
      <ActivityFeed.Item icon={User} data-testid="i1">
        a
      </ActivityFeed.Item>
      <ActivityFeed.Item icon={User} data-testid="i2">
        b
      </ActivityFeed.Item>
    </ActivityFeed>
  ),
  play: async ({ canvasElement }) => {
    const i1 = canvasElement.querySelector('[data-testid="i1"]');
    const i2 = canvasElement.querySelector('[data-testid="i2"]');
    // i1 has connector (span with bg-gray-200), i2 does not (last item).
    await expect(i1?.querySelector('.bg-gray-200')).not.toBeNull();
    await expect(i2?.querySelector('.bg-gray-200')).toBeNull();
  },
};

export const IntentSuccessColorsCircleGreen: Story = {
  render: () => (
    <ActivityFeed>
      <ActivityFeed.Item icon={Check} intent="success" data-testid="i">
        Done
      </ActivityFeed.Item>
    </ActivityFeed>
  ),
};

export const IntentSuccessColorsCircleGreenChecks: Story = {
  ...IntentSuccessColorsCircleGreen,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const circle = canvasElement.querySelector('[data-testid="i"] [data-slot="disc"]');
    await expect(circle).toHaveClass('bg-green-100', 'text-green-700');
  },
};

export const TimestampStyle: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <ActivityFeed>
      <ActivityFeed.Item icon={User} timestamp="5m ago">
        Someone did something
      </ActivityFeed.Item>
    </ActivityFeed>
  ),
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByText('5m ago'));
    await expect(style.fontVariantNumeric).toContain('tabular-nums');
    await expect(style.textTransform).toBe('none');
    await expect(style.fontFamily).not.toMatch(/mono/i);
    // text-2xs: 11px at the default text size.
    await expect(style.fontSize).toBe('11px');
  },
};

export const RingFollowsTheSurface: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="surface" className="bg-[var(--color-bg-panel)] p-8">
      <ActivityFeed>
        <ActivityFeed.Item icon={Check} intent="success" data-testid="i" timestamp="1m ago">
          Done
        </ActivityFeed.Item>
      </ActivityFeed>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const disc = canvasElement.querySelector('[data-testid="i"] [data-slot="disc"]')!;
    const outer = disc.parentElement!;
    const panel = getComputedStyle(
      canvasElement.querySelector('[data-testid="surface"]')!
    ).backgroundColor;
    // The halo is the surface colour, in the theme being rendered, not a fixed white or gray-900.
    await expect(getComputedStyle(outer).boxShadow).toContain(panel);
    // The tint sits on an opaque base: nothing behind the disc (the connector) shows through.
    await expect(getComputedStyle(outer).backgroundColor).toBe(panel);
  },
};

// ── Sizes (#816) ─────────────────────────────────────────────────────────────

const box = (element: Element) => element.getBoundingClientRect();
// The box of the text itself: the default size stretches the time's element over the row.
const textBox = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
};
const middle = (element: Element) => box(element).left + box(element).width / 2;

/** The measures of a row in each size, in a card 280px wide. No `size` is `md`. */
export const RowMeasuresInEachSize: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-[280px] space-y-8 bg-[var(--color-bg-panel)]">
      <NodeEvents />
      <NodeEvents size="md" />
      <NodeEvents size="sm" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [name, row, disc, icon] of [
      ['default', 74, 40, 20],
      ['md', 74, 40, 20],
      ['sm', 48, 28, 14],
    ] as const) {
      const list = canvas.getByRole('list', { name: `Node events, ${name}` });
      const items = [...list.querySelectorAll('li')];
      for (const item of items) {
        await expect(box(item).height).toBeCloseTo(row, 1);
        const discElement = item.querySelector('[data-slot="disc"]')!;
        await expect(box(discElement).width).toBe(disc);
        await expect(box(discElement).height).toBe(disc);
        await expect(box(item.querySelector('svg')!).width).toBe(icon);
        // The time is on the title's line.
        const title = box(item.querySelector('p')!);
        const time = textBox(item.querySelector('.tabular-nums')!);
        await expect(time.top).toBeGreaterThanOrEqual(title.top - 1);
        await expect(time.bottom).toBeLessThanOrEqual(title.bottom + 1);
        // And inside the card.
        await expect(time.right).toBeLessThanOrEqual(box(list).right + 0.5);
      }
      // The line goes from the centre of a disc to the centre of the next one.
      const line = items[0].querySelector('span.w-0\\.5')!;
      const [first, second] = items.map((item) => item.querySelector('[data-slot="disc"]')!);
      await expect(middle(line)).toBeCloseTo(middle(first), 1);
      await expect(box(line).top).toBeCloseTo(box(first).top + disc / 2, 1);
      await expect(box(line).bottom).toBeCloseTo(box(second).top + disc / 2, 1);
      // The list takes back the space under its last row.
      const lastRow = getComputedStyle(items.at(-1)!.firstElementChild!);
      await expect(getComputedStyle(list).marginBottom).toBe(`-${lastRow.paddingBottom}`);
    }
  },
};

const LongRow = () => (
  <ActivityFeed.Item icon={Send} timestamp="26m ago">
    <TwoLines title="A title far longer than the card it is in" text="node-014" />
  </ActivityFeed.Item>
);

/** An item wrapped in a component takes the size too, and its long title truncates beside the time. */
export const SmallReachesAWrappedItem: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="card" className="w-[220px]">
      <ActivityFeed size="sm">
        <LongRow />
      </ActivityFeed>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(box(canvas.getByRole('listitem')).height).toBeCloseTo(48, 1);
    const title = canvas.getByText(/^A title/);
    const time = box(canvas.getByText('26m ago'));
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    const card = box(canvasElement.querySelector('[data-testid="card"]')!);
    await expect(time.right).toBeLessThanOrEqual(card.right + 0.5);
    await expect(time.left).toBeGreaterThanOrEqual(card.left - 0.5);
    await expect(time.bottom).toBeLessThanOrEqual(box(title).bottom + 1);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The disc and its connector are at the start, the text follows them and the time is at the end. */
export const DiscsAndTimesMirrorInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <ActivityFeed>
        <ActivityFeed.Item icon={User} timestamp={<time dateTime="2026-09-20">Sep 20</time>}>
          Applied to <span className="font-medium">Front End Developer</span>
        </ActivityFeed.Item>
        <ActivityFeed.Item
          icon={Check}
          intent="success"
          timestamp={<time dateTime="2026-09-22">Sep 22</time>}
        >
          Completed phone screening
        </ActivityFeed.Item>
      </ActivityFeed>
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => box.querySelector('[data-slot="disc"]'));
    // The connector runs down the middle of the disc, on the same side.
    expectMirrored(canvasElement, (box) => box.querySelector('span.w-0\\.5'), 0);
    expectMirrored(canvasElement, (box) => box.querySelector('p, div.text-sm'));
    const ltr = directionBox(canvasElement, 'ltr');
    const rtl = directionBox(canvasElement, 'rtl');
    const time = (box: HTMLElement) => box.querySelector('time')!;
    expect(endOffset(time(rtl), rtl)).toBeCloseTo(endOffset(time(ltr), ltr), 0);
  },
};
