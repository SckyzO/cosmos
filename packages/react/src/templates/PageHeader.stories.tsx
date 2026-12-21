import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Clock, Cpu, MapPin, Plug, Plus, RefreshCw, Server, ShieldAlert } from 'lucide-react';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectBeyondEnd,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectReadsLeftToRight,
  mobileViewport,
  startOffset,
} from '../storybook-helpers';
import { PageHeader, type PageHeaderProps } from './PageHeader';
import { Breadcrumb } from '../navigation/Breadcrumb';
import { Badge } from '../ui/Badge';
import { PageActionButton } from '../ui/PageActionButton';

const meta = {
  title: 'Layout/Page Header',
  component: PageHeader,
  subcomponents: { 'PageHeader.MetaItem': PageHeader.MetaItem },
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { title: 'Title' },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = { args: { title: 'Production Dashboard' } };

export const WithDescription: Story = {
  args: { title: 'Production Dashboard', description: 'High-level summary of the cluster.' },
};

/** A badge on the title's line, for what qualifies the whole page: here, data that is not real. */
export const WithBadge: Story = {
  args: {
    title: 'Operations',
    badge: <Badge intent="info">Demo</Badge>,
    description: 'Claims, notes and plans of the cluster.',
    actions: <PageActionButton icon={Plus}>New plan</PageActionButton>,
  },
};

/**
 * The badge follows the title on its line, centred on it, from the start in either direction,
 * and is read after the title; on a line too narrow for both it wraps under the title.
 */
export const BadgeChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <>
        <PageHeader title="Operations" badge={<Badge intent="info">Demo</Badge>} />
        <div className="mt-4 w-40">
          <PageHeader title="Operations overview" badge={<Badge intent="info">Demo</Badge>} />
        </div>
      </>
    )),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const c = within(box);
      const title = c.getByRole('heading', { name: 'Operations' });
      // The badge's own box, not its text inside its padding.
      const badge = title.parentElement!.lastElementChild!;
      const t = title.getBoundingClientRect();
      const b = badge.getBoundingClientRect();
      // On the title's line, centred on it, after it in the reading direction.
      expect(Math.abs((b.top + b.bottom) / 2 - (t.top + t.bottom) / 2), dir).toBeLessThanOrEqual(1);
      expect(startOffset(badge, box), dir).toBeGreaterThan(startOffset(title, box));
      expect(
        Boolean(title.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING),
        dir
      ).toBe(true);
      // The heading's name is the title alone.
      expect(title.textContent, dir).toBe('Operations');
      // Too narrow: under the title, at the start of the line.
      const narrowTitle = c.getByRole('heading', { name: 'Operations overview' });
      const narrowBadge = narrowTitle.parentElement!.lastElementChild!;
      expect(narrowBadge.getBoundingClientRect().top, dir).toBeGreaterThanOrEqual(
        narrowTitle.getBoundingClientRect().bottom
      );
      expect(
        Math.abs(startOffset(narrowBadge, box) - startOffset(narrowTitle, box)),
        dir
      ).toBeLessThanOrEqual(1);
    }
  },
};

export const WithBreadcrumb: Story = {
  args: {
    title: 'Production Dashboard',
    breadcrumb: (
      <Breadcrumb
        homeIcon
        items={[
          { label: 'Overview', href: '#' },
          { label: 'Monitoring', href: '#' },
          { label: 'Production' },
        ]}
      />
    ),
  },
};

export const WithActions: Story = {
  args: {
    title: 'Production Dashboard',
    breadcrumb: (
      <Breadcrumb
        homeIcon
        items={[
          { label: 'Overview', href: '#' },
          { label: 'Monitoring', href: '#' },
          { label: 'Production' },
        ]}
      />
    ),
    actions: (
      <>
        <PageActionButton icon={RefreshCw}>Refresh</PageActionButton>
        <PageActionButton icon={Plus} variant="primary">
          New rule
        </PageActionButton>
      </>
    ),
  },
};

// TUI Plus pattern "With meta and actions" — title + meta row (icons + text)
// + end-aligned actions.
export const WithMetaAndActions: Story = {
  render: () => (
    <PageHeader
      title="compute-042"
      meta={
        <>
          <PageHeader.MetaItem icon={Server}>Rack R12, slot 14</PageHeader.MetaItem>
          <PageHeader.MetaItem icon={MapPin}>Paris DC1</PageHeader.MetaItem>
          <PageHeader.MetaItem icon={Cpu}>64 cores, 512 GB</PageHeader.MetaItem>
          <PageHeader.MetaItem icon={Clock}>Up 41 days</PageHeader.MetaItem>
        </>
      }
      actions={
        <>
          <PageActionButton>Silence</PageActionButton>
          <PageActionButton>Edit</PageActionButton>
          <PageActionButton variant="primary">Drain</PageActionButton>
        </>
      }
    />
  ),
};

/** Five controls: on a phone they don't hold on one line. */
const HOST_ACTIONS = (
  <>
    <PageActionButton>Last 30 minutes</PageActionButton>
    <PageActionButton>Pause</PageActionButton>
    <PageActionButton icon={RefreshCw} variant="primary">
      Probe now
    </PageActionButton>
    <PageActionButton>Power</PageActionButton>
    <PageActionButton>Actions</PageActionButton>
  </>
);

/** A state, a line of text and a group of buttons that ends the row with `ms-auto`. */
const HOST_META = (
  <>
    <Badge intent="warning" size="lg" icon={ShieldAlert}>
      Out of production: 2 to fix
    </Badge>
    <span>Kernel errors failed 3 h ago; drained by supervision</span>
    <div className="ms-auto flex items-center gap-2">
      <span className="text-xs">Open in</span>
      <PageActionButton icon={Server} aria-label="Open in Grafana" />
      <PageActionButton icon={Clock} aria-label="Open in Loki" />
    </div>
  </>
);

const hostHeader = (extra: Partial<PageHeaderProps> = {}) => (
  <PageHeader
    title="compute-042"
    as="h1"
    description="fn_compute · rocky9 · rack r01 · 10.10.4.17"
    metaPosition="below"
    meta={HOST_META}
    actions={HOST_ACTIONS}
    {...extra}
  />
);

/**
 * A meta row too long to hold beside five actions, on a 1012px page: `metaPosition="below"` gives
 * it a line of its own, as wide as the header, and its `ms-auto` group ends under the actions.
 */
export const MetaBelow: Story = {
  render: () => <div className="max-w-[1012px]">{hostHeader()}</div>,
};

const follows = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

export const MetaBelowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <div className="w-[1012px]">{hostHeader()}</div>),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const c = within(box);
      const title = c.getByRole('heading', { name: 'compute-042' });
      const description = c.getByText(/^fn_compute/);
      const badge = c.getByText('Out of production: 2 to fix').parentElement!;
      const actions = c.getByRole('button', { name: 'Actions' });
      const loki = c.getByRole('button', { name: 'Open in Loki' });
      // The row starts where the title does, under the description and under the actions.
      expect(Math.abs(startOffset(badge, box) - startOffset(title, box)), dir).toBeLessThanOrEqual(
        1
      );
      const top = badge.getBoundingClientRect().top;
      expect(top, `${dir}: under the description`).toBeGreaterThanOrEqual(
        description.getBoundingClientRect().bottom
      );
      expect(top, `${dir}: under the actions`).toBeGreaterThanOrEqual(
        actions.getBoundingClientRect().bottom
      );
      // Its last group ends at the header's end, under the actions.
      expect(Math.abs(endOffset(loki, box) - endOffset(actions, box)), dir).toBeLessThanOrEqual(1);
      // Read after the actions, as it is drawn.
      expect(follows(actions, badge), dir).toBe(true);
    }
  },
};

export const MetaBelowWithIconStartsAtTheTitle: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <div className="w-[1012px]">{hostHeader({ icon: Plug })}</div>,
  play: async ({ canvasElement, canvas }) => {
    const title = canvas.getByRole('heading', { name: 'compute-042' });
    const badge = canvas.getByText('Out of production: 2 to fix').parentElement!;
    await expect(
      Math.abs(startOffset(badge, canvasElement) - startOffset(title, canvasElement))
    ).toBeLessThanOrEqual(1);
  },
};

/** On a phone the five actions wrap, under the title, and the meta row follows them. */
export const MobileMetaBelowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => hostHeader({ icon: Plug }),
  play: async ({ canvasElement, canvas }) => {
    expectNoHorizontalOverflow();
    const title = canvas.getByRole('heading', { name: 'compute-042' });
    const badge = canvas.getByText('Out of production: 2 to fix').parentElement!;
    const first = canvas.getByRole('button', { name: 'Last 30 minutes' }).getBoundingClientRect();
    const last = canvas.getByRole('button', { name: 'Actions' }).getBoundingClientRect();
    await expect(last.top, 'the actions wrap').toBeGreaterThan(first.top);
    await expect(badge.getBoundingClientRect().top).toBeGreaterThanOrEqual(last.bottom);
    // From the start of the line, in either direction.
    await expect(
      Math.abs(startOffset(badge, canvasElement) - startOffset(title, canvasElement))
    ).toBeLessThanOrEqual(1);
  },
};

/** The fix on its own: five actions on a phone wrap instead of running off the screen. */
export const MobileActionsWrapChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  args: { title: 'compute-042', description: 'fn_compute · rocky9', actions: HOST_ACTIONS },
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const first = canvas.getByRole('button', { name: 'Last 30 minutes' }).getBoundingClientRect();
    const last = canvas.getByRole('button', { name: 'Actions' }).getBoundingClientRect();
    await expect(last.top).toBeGreaterThan(first.top);
  },
};

/** Actions that fit stay on one line beside the title: the wrap only takes a row too narrow. */
export const ActionsThatFitStayOnOneLine: Story = {
  ...WithMetaAndActions,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const tops = ['Silence', 'Edit', 'Drain'].map(
      (name) => canvas.getByRole('button', { name }).getBoundingClientRect().top
    );
    await expect(new Set(tops).size).toBe(1);
    const title = canvas.getByRole('heading', { name: 'compute-042' }).getBoundingClientRect();
    await expect(tops[0]!).toBeLessThan(title.bottom);
  },
};

// At phone width (a 320px screen minus its page gutters) the actions don't fit
// beside the title: they have to move under it rather than cover it.
export const Narrow: Story = {
  render: () => (
    <div className="w-72">
      <PageHeader
        title="Production Dashboard"
        breadcrumb={
          <Breadcrumb
            homeIcon
            items={[
              { label: 'Overview', href: '#' },
              { label: 'Monitoring', href: '#' },
              { label: 'Production' },
            ]}
          />
        }
        meta={
          <>
            <PageHeader.MetaItem icon={Server}>128 nodes</PageHeader.MetaItem>
            <PageHeader.MetaItem icon={Clock}>
              Refreshed 12 seconds ago from prometheus-eu-west-1
            </PageHeader.MetaItem>
          </>
        }
        actions={
          <>
            <PageActionButton icon={RefreshCw}>Refresh</PageActionButton>
            <PageActionButton icon={Plus} variant="primary">
              New rule
            </PageActionButton>
          </>
        }
      />
    </div>
  ),
};

export const NarrowChecks: Story = {
  ...Narrow,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Measure the title's text, not the h2 box: a squeezed h2 lets its words
    // spill out of it.
    const range = document.createRange();
    range.selectNodeContents(canvas.getByRole('heading', { name: 'Production Dashboard' }));
    const text = range.getBoundingClientRect();
    for (const name of ['Refresh', 'New rule']) {
      const button = canvas.getByRole('button', { name }).getBoundingClientRect();
      const overlaps =
        button.left < text.right &&
        button.right > text.left &&
        button.top < text.bottom &&
        button.bottom > text.top;
      await expect(overlaps).toBe(false);
    }
    // Meta icons keep their 20px, also beside text that wraps.
    for (const label of ['128 nodes', /^Refreshed/]) {
      const icon = canvas.getByText(label).closest('div')!.querySelector('svg');
      await expect(icon?.getBoundingClientRect().width).toBe(20);
    }
  },
};

/**
 * The breadcrumb in a box too narrow for its trail, on a wide screen: the crumbs give way, and the
 * current one is cut with an ellipsis in place of being clipped at the edge of a trail that scrolls.
 */
export const NarrowBreadcrumbCutsTheCurrentCrumb: Story = {
  ...Narrow,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    const current = nav.querySelector('[aria-current="page"]')!;
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
    await expect(endOffset(current, nav)).toBeGreaterThanOrEqual(0);
    const label = current.querySelector('span')!;
    await expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const MetaRendersWhenProvided: Story = {
  tags: ['!dev'],
  args: {
    title: 'T',
    meta: <PageHeader.MetaItem>x</PageHeader.MetaItem>,
  },
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll('h2 ~ div .flex.items-center');
    await expect(items.length).toBeGreaterThanOrEqual(1);
  },
};

export const NoMetaOmitsMetaContainer: Story = {
  tags: ['!dev'],
  args: { title: 'T' },
  play: async ({ canvasElement }) => {
    const metaRow = canvasElement.querySelector('.mt-2.flex.flex-wrap');
    await expect(metaRow).toBeNull();
  },
};

// ── Leading icon tile ────────────────────────────────────────────────────────

export const WithIcon: Story = {
  args: {
    title: 'Integrations',
    as: 'h1',
    description: 'Connect the tools your team already uses.',
    icon: Plug,
    actions: (
      <PageActionButton icon={Plus} variant="primary">
        Add integration
      </PageActionButton>
    ),
  },
};

/** The tile is tinted from the intent: `brand` by default. */
export const IconIntents: Story = {
  render: () => (
    <div className="space-y-6">
      {(['brand', 'info', 'success', 'warning', 'danger', 'neutral'] as const).map((intent) => (
        <PageHeader
          key={intent}
          title={`iconIntent="${intent}"`}
          description="Connect the tools your team already uses."
          icon={intent === 'danger' ? ShieldAlert : Plug}
          iconIntent={intent}
        />
      ))}
    </div>
  ),
};

export const IconTileIsDecorativeAnd48px: Story = {
  tags: ['!dev', '!autodocs'],
  args: { title: 'Integrations', description: 'Connect the tools.', icon: Plug },
  play: async ({ canvasElement, canvas }) => {
    const tile = canvasElement.querySelector('[aria-hidden="true"]') as HTMLElement;
    await expect(tile.querySelector('svg')).not.toBeNull();
    const box = tile.getBoundingClientRect();
    await expect([box.width, box.height]).toEqual([48, 48]);
    // Before the title, and the title is still the page's only name for itself.
    expectBeyondEnd(canvas.getByRole('heading', { name: 'Integrations' }), tile);
    await expect(canvas.getAllByRole('heading')).toHaveLength(1);
  },
};

export const WithoutIconHasNoTile: Story = {
  tags: ['!dev', '!autodocs'],
  args: { title: 'Integrations', description: 'Connect the tools.' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[aria-hidden="true"]')).toBeNull();
  },
};

/** Below `sm` the tile drops to 40px and the title column keeps its wrap behaviour. */
const mobileWithIcon: Story = {
  globals: mobileViewport,
  args: {
    title: 'Integrations',
    description: 'Connect the tools your team already uses.',
    icon: Plug,
    actions: (
      <PageActionButton icon={Plus} variant="primary">
        Add integration
      </PageActionButton>
    ),
  },
};

export const MobileWithIconChecks: Story = {
  ...mobileWithIcon,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement, canvas }) => {
    expectNoHorizontalOverflow();
    const tile = canvasElement.querySelector('[aria-hidden="true"]') as HTMLElement;
    await expect(tile.getBoundingClientRect().width).toBe(40);
    const title = canvas.getByRole('heading', { name: 'Integrations' }).getBoundingClientRect();
    const button = canvas.getByRole('button', { name: 'Add integration' }).getBoundingClientRect();
    // The actions wrap under the title column instead of squeezing it.
    await expect(button.top).toBeGreaterThanOrEqual(title.bottom);
  },
};

// ── Breadcrumb above the title ───────────────────────────────────────────────

const TRAIL = (
  <Breadcrumb
    homeIcon
    items={[{ label: 'Support', href: '#' }, { label: 'Tickets', href: '#' }, { label: '#4821' }]}
  />
);

/** The breadcrumb sits above the title, and the description stays under it. */
export const WithBreadcrumbAndDescription: Story = {
  args: {
    title: 'Checkout fails with a 502 on the EU payment gateway',
    as: 'h1',
    description: 'Opened by Ana Costa, assigned to the payments team.',
    breadcrumb: TRAIL,
    actions: (
      <PageActionButton icon={Plus} variant="primary">
        Reply
      </PageActionButton>
    ),
  },
};

export const WithBreadcrumbAndDescriptionChecks: Story = {
  ...WithBreadcrumbAndDescription,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const trail = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    const title = canvas.getByRole('heading', { name: /Checkout fails/ });
    const description = canvas.getByText(/Opened by Ana Costa/);
    await expect(trail.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      title.getBoundingClientRect().top
    );
    await expect(title.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      description.getBoundingClientRect().top
    );
  },
};

export const BreadcrumbComesBeforeTheTitleInTheDom: Story = {
  tags: ['!dev', '!autodocs'],
  args: { title: 'Order #20431', description: 'Placed on 3 March.', breadcrumb: TRAIL },
  play: async ({ canvas }) => {
    const trail = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    const title = canvas.getByRole('heading', { name: 'Order #20431' });
    await expect(
      trail.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    // The description is no longer an alternative to the breadcrumb.
    await expect(canvas.getByText('Placed on 3 March.')).toBeInTheDocument();
  },
};

/**
 * Below `sm` the actions wrap under the meta items (default `metaPosition="title"`), at the start
 * of the line, even when they would fit beside the title. With `metaPosition="below"` the meta row
 * comes after them, so they sit above it. The icon tile stays beside the text column with the
 * breadcrumb.
 */
const mobileBreadcrumbMetaAndActions: Story = {
  globals: mobileViewport,
  args: {
    title: 'Checkout fails with a 502',
    as: 'h1',
    description: 'Opened by Ana Costa.',
    breadcrumb: TRAIL,
    icon: Plug,
    meta: (
      <>
        <PageHeader.MetaItem icon={Server}>payments-gw</PageHeader.MetaItem>
        <PageHeader.MetaItem icon={Clock}>Open 3 days</PageHeader.MetaItem>
      </>
    ),
    actions: <PageActionButton icon={RefreshCw} aria-label="Refresh" />,
  },
};

export const MobileBreadcrumbMetaAndActionsChecks: Story = {
  ...mobileBreadcrumbMetaAndActions,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement, canvas }) => {
    expectNoHorizontalOverflow();
    const tile = canvasElement.querySelector('[aria-hidden="true"]') as HTMLElement;
    const trail = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    const lastMeta = canvas.getByText('Open 3 days').getBoundingClientRect();
    const button = canvas.getByRole('button', { name: 'Refresh' });
    // The tile is beside the text column: level with the breadcrumb, which leads it.
    await expect(tile.getBoundingClientRect().top).toBeLessThanOrEqual(
      trail.getBoundingClientRect().top + 1
    );
    expectBeyondEnd(trail, tile);
    // The actions are under the meta, and start where the header starts.
    await expect(button.getBoundingClientRect().top).toBeGreaterThanOrEqual(lastMeta.bottom);
    await expect(
      Math.abs(startOffset(button, canvasElement) - startOffset(tile, canvasElement))
    ).toBeLessThanOrEqual(1);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The title starts at the start edge, the actions end at the end edge, the icon tile leads the title. */
export const FollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  args: { title: 'Integrations', description: 'Connect the tools.', icon: Plug },
  render: (args) =>
    bothDirections(() => (
      <PageHeader
        {...args}
        meta={
          <div className="flex gap-x-6">
            <PageHeader.MetaItem icon={MapPin}>Lisbon</PageHeader.MetaItem>
            <PageHeader.MetaItem icon={Cpu}>64 cores, 512 GB</PageHeader.MetaItem>
          </div>
        }
        actions={<PageActionButton icon={Plus}>New rule</PageActionButton>}
      />
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => box.querySelector('[aria-hidden="true"]'));
    expectMirrored(canvasElement, (box) =>
      within(box).getByRole('heading', { name: 'Integrations' })
    );
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const action = within(box).getByRole('button', { name: 'New rule' });
      // The actions end at the end edge of the header, the title is not under them.
      expect(endOffset(action, box)).toBeLessThanOrEqual(1);
      expectBeyondEnd(action, within(box).getByRole('heading', { name: 'Integrations' }));
      // The meta icon leads its text: it is at the start of the item.
      const meta = within(box).getByText('Lisbon').closest('div')!;
      const icon = meta.querySelector('svg')!;
      expect(startOffset(icon, meta)).toBeLessThan(endOffset(icon, meta));
      // Its gap to the text is on the end side of the icon, in both directions.
      expect(getComputedStyle(icon).marginInlineEnd, `${dir}: icon gap`).toBe('6px');
      // A meta text that starts with a number keeps its order: "64 cores", not "cores 64".
      expectReadsLeftToRight(within(box).getByText('64 cores, 512 GB'));
      // The title is an island: its own direction, whatever the header's.
      const title = within(box)
        .getByRole('heading', { name: 'Integrations' })
        .querySelector('bdi')!;
      expect(getComputedStyle(title).unicodeBidi, `${dir}: title`).toBe('isolate');
    }
  },
};
