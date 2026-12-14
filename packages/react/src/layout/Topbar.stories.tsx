import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Bell, Search, Settings, Sun, User } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Topbar } from './Topbar';
import { Menu } from '../ui/Menu';
import { IconButton } from '../ui/IconButton';
import { NotificationsPanel } from '../ui/NotificationsPanel';
import { ThemeToggle } from '../ui/ThemeToggle';
import { AppearanceMenu } from '../settings/AppearanceMenu';
import {
  endOffset,
  expectNoHorizontalOverflow,
  mobileViewport,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Layout/Topbar',
  component: Topbar,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof Topbar>;

export default meta;
type Story = StoryObj<typeof meta>;

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-[var(--color-bg-base)]">{children}</div>
);

const IconBtn = ({ icon: Icon, label }: { icon: typeof Bell; label: string }) => (
  <button
    type="button"
    aria-label={label}
    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5"
  >
    <Icon className="h-4 w-4" />
  </button>
);

export const WithHamburger: Story = {
  render: () => {
    const [collapsed, setCollapsed] = useState(false);
    return (
      <Wrap>
        <Topbar
          sidebarCollapsed={collapsed}
          onCollapsedChange={setCollapsed}
          pageTitle="Analytics Dashboard"
          endActions={
            <>
              <IconBtn icon={Bell} label="Notifications" />
              <IconBtn icon={Sun} label="Toggle theme" />
              <IconBtn icon={User} label="Profile" />
            </>
          }
        />
        <p className="px-4 py-3 text-xs text-[var(--color-text-muted)]">
          The sidebar is{' '}
          <strong className="font-semibold text-[var(--color-text-secondary)]">
            {collapsed ? 'collapsed' : 'expanded'}
          </strong>
          . Click the hamburger to {collapsed ? 'expand' : 'collapse'} it.
        </p>
      </Wrap>
    );
  },
};

export const WithCenterSearch: Story = {
  render: () => {
    const [collapsed, setCollapsed] = useState(false);
    return (
      <Wrap>
        <Topbar
          sidebarCollapsed={collapsed}
          onCollapsedChange={setCollapsed}
          pageTitle="Servers"
          center={
            <div className="mx-auto max-w-md">
              <div className="relative">
                <Search className="inset-s-3 absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  placeholder="Search servers..."
                  className="focus:border-brand-500 h-9 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-base)] ps-9 pe-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
                />
              </div>
            </div>
          }
          endActions={<IconBtn icon={User} label="Profile" />}
        />
      </Wrap>
    );
  },
};

export const WithoutHamburger: Story = {
  render: () => (
    <Wrap>
      <Topbar pageTitle="Documentation" endActions={<IconBtn icon={User} label="Profile" />} />
      <p className="px-4 py-3 text-xs text-[var(--color-text-muted)]">
        Pass <code>sidebarCollapsed=&#123;null&#125;</code> (or omit it) to hide the hamburger —
        useful for pages without a sidebar.
      </p>
    </Wrap>
  ),
};

// ── Interaction tests ────────────────────────────────────────────────────────

/**
 * The hamburger calls `onCollapsedChange` with the next state by click, Enter and Space,
 * and its label follows the state.
 */
export const HamburgerFiresOnCollapsedChange: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onCollapsedChange: fn() },
  render: function Render(args) {
    const [collapsed, setCollapsed] = useState(false);
    return (
      <Topbar
        {...args}
        pageTitle="Servers"
        sidebarCollapsed={collapsed}
        onCollapsedChange={(next) => {
          args.onCollapsedChange?.(next);
          setCollapsed(next);
        }}
      />
    );
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText('Servers')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Collapse sidebar' }));
    await expect(args.onCollapsedChange).toHaveBeenCalledTimes(1);
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(true);
    const expand = canvas.getByRole('button', { name: 'Expand sidebar' });
    await expect(expand).toHaveAttribute('title', 'Expand sidebar');

    expand.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onCollapsedChange).toHaveBeenCalledTimes(2);
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(false);
    await expect(canvas.getByRole('button', { name: 'Collapse sidebar' })).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onCollapsedChange).toHaveBeenCalledTimes(3);
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(true);
    await expect(canvas.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
  },
};

/** The hamburger needs both a `sidebarCollapsed` state and an `onCollapsedChange`; `null` hides it. */
export const HamburgerIsHiddenWithoutStateOrHandler: Story = {
  tags: ['!dev', '!autodocs'],
  // A Topbar is a page's banner and a page has one: each of the three sits in a named
  // section, which keeps its <header> from counting as a second banner.
  render: () => (
    <Wrap>
      <section aria-label="No state">
        <Topbar pageTitle="No state" onCollapsedChange={() => {}} />
      </section>
      <section aria-label="State is null">
        <Topbar pageTitle="State is null" sidebarCollapsed={null} onCollapsedChange={() => {}} />
      </section>
      <section aria-label="No handler">
        <Topbar pageTitle="No handler" sidebarCollapsed={false} />
      </section>
    </Wrap>
  ),
  play: async ({ canvas }) => {
    for (const title of ['No state', 'State is null', 'No handler']) {
      await expect(canvas.getByText(title)).toBeVisible();
    }
    await expect(canvas.queryByRole('button', { name: /sidebar/i })).toBeNull();
  },
};

/**
 * `brand`: the product logo right after the hamburger. Outside a Shell it always shows; inside
 * one it shows only while the sidebar is off screen (see `Layout/Shell` › Mobile).
 */
export const WithBrand: Story = {
  render: () => (
    <Wrap>
      <Topbar
        sidebarCollapsed={false}
        onCollapsedChange={() => {}}
        brand={<span className="font-bold tracking-tight">Cosmos</span>}
        pageTitle="Analytics Dashboard"
        endActions={<IconBtn icon={User} label="Profile" />}
      />
    </Wrap>
  ),
};

export const WithBrandChecks: Story = {
  ...WithBrand,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const brand = canvas.getByText('Cosmos');
    await expect(brand).toBeVisible();
    // Right after the hamburger, before the page title.
    const hamburger = canvas.getByRole('button', { name: 'Collapse sidebar' });
    await expect(hamburger.compareDocumentPosition(brand)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await expect(brand.compareDocumentPosition(canvas.getByText('Analytics Dashboard'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  },
};

/** Keyboard order follows the layout: hamburger, start actions, center, end actions. */
export const SlotsFollowTheLayoutOrder: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Topbar
        sidebarCollapsed={false}
        onCollapsedChange={() => {}}
        startActions={<IconBtn icon={Search} label="Start action" />}
        pageTitle="Servers"
        center={<input aria-label="Center search" />}
        endActions={<IconBtn icon={User} label="End action" />}
      />
    </Wrap>
  ),
  play: async () => {
    const reached: (string | null | undefined)[] = [];
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      reached.push(document.activeElement?.getAttribute('aria-label'));
    }
    await expect(reached).toEqual([
      'Collapse sidebar',
      'Start action',
      'Center search',
      'End action',
    ]);
  },
};

/** An expanded sidebar: the hamburger passes `true`, the state to move to, whatever the host does with it. */
export const HamburgerCollapsesAnExpandedSidebar: Story = {
  tags: ['!dev', '!autodocs'],
  args: { pageTitle: 'Servers', sidebarCollapsed: false, onCollapsedChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse sidebar' }));
    await expect(args.onCollapsedChange).toHaveBeenCalledTimes(1);
    await expect(args.onCollapsedChange).toHaveBeenCalledWith(true);
  },
};

/** A collapsed sidebar: the hamburger passes `false`. */
export const HamburgerExpandsACollapsedSidebar: Story = {
  tags: ['!dev', '!autodocs'],
  args: { pageTitle: 'Servers', sidebarCollapsed: true, onCollapsedChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Expand sidebar' }));
    await expect(args.onCollapsedChange).toHaveBeenCalledTimes(1);
    await expect(args.onCollapsedChange).toHaveBeenCalledWith(false);
  },
};

/** The title is plain text by default, so a composed page keeps the PageHeader as its `h1`. */
export const PageTitleIsPlainTextByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: { pageTitle: 'Servers' },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).toBeNull();
    await expect(canvas.getByText('Servers').parentElement?.tagName).toBe('P');
  },
};

/** `as="h1"` gives the title back as the page heading. */
export const PageTitleAsHeading: Story = {
  tags: ['!dev'],
  args: { pageTitle: 'Servers', as: 'h1' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Servers' })).toBeVisible();
  },
};

// ── Narrow screens (#291) ────────────────────────────────────────────────────

const MobileTopbar = ({ onSelect, page }: { onSelect?: () => void; page?: React.ReactNode }) => (
  <Wrap>
    <Topbar
      sidebarCollapsed={false}
      onCollapsedChange={() => {}}
      pageTitle="Analytics Dashboard"
      moreActions={
        <>
          <Menu.Item icon={Bell} onSelect={onSelect}>
            Notifications
          </Menu.Item>
          <Menu.Item icon={Sun}>Toggle theme</Menu.Item>
        </>
      }
      endActions={
        <>
          <span className="flex gap-2 max-sm:hidden">
            <IconBtn icon={Bell} label="Notifications" />
            <IconBtn icon={Sun} label="Toggle theme" />
            <IconBtn icon={Settings} label="Settings" />
          </span>
          <IconBtn icon={User} label="Profile" />
        </>
      }
    />
    {page}
  </Wrap>
);

// What the page under the bar says: its own heading, since the bar's title is gone on a phone.
const PagePreview = () => (
  <div className="px-4 py-6">
    <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Revenue this month</h1>
    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
      Orders, refunds and the plans that grew since last month.
    </p>
  </div>
);

/**
 * Below `sm` the page title goes (the page has its own heading) and the actions marked with
 * `max-sm:hidden` move into the "More actions" menu given as `moreActions`.
 */
const mobile: Story = {
  globals: mobileViewport,
  parameters: { ...portalDocsParams.lg(), layout: 'fullscreen' },
  render: () => <MobileTopbar onSelect={fn()} page={<PagePreview />} />,
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow(canvas.getByRole('banner'));
    await expect(canvas.getByText('Analytics Dashboard')).not.toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Settings' })).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Profile' })).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'More actions' }));
    const menu = within(document.body);
    await expect(await menu.findByRole('menuitem', { name: 'Notifications' })).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: 'Toggle theme' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(menu.queryByRole('menu')).toBeNull());
  },
};

/** From `sm` up the title and the actions are back, and the "More" menu is gone. */
export const MoreMenuIsMobileOnly: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <MobileTopbar />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Analytics Dashboard')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Settings' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'More actions' })).toBeNull();
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The toggle and the title start at the start edge of the bar, the actions end at its end edge, and
 * the title is an island. One bar only: a second `header` would be a duplicate banner.
 */
export const BarFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div dir="rtl" data-direction="rtl">
      <Topbar
        pageTitle="Servers"
        sidebarCollapsed={false}
        onCollapsedChange={fn()}
        endActions={<IconBtn icon={Bell} label="Notifications" />}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('banner');
    const toggle = canvas.getByRole('button', { name: 'Collapse sidebar' });
    const title = canvas.getByText('Servers');
    const bell = canvas.getByRole('button', { name: 'Notifications' });
    // Along the line the order is: toggle, title, then the actions at the end.
    await expect(startOffset(toggle, bar)).toBeLessThan(startOffset(title, bar));
    await expect(endOffset(bell, bar)).toBeLessThan(endOffset(title, bar));
    // That is right to left on the screen: the toggle on the right, the bell on the left.
    await expect(toggle.getBoundingClientRect().left).toBeGreaterThan(
      bell.getBoundingClientRect().left
    );
    await expect(getComputedStyle(title.closest('p') as HTMLElement).direction).toBe('rtl');
    // The title is an island: its own direction, whatever the bar's.
    await expect(title.tagName).toBe('BDI');
    await expect(getComputedStyle(title).unicodeBidi).toBe('isolate');
  },
};

/** The provider names the button that holds `moreActions` below `sm`. */
export const TranslatedByLabels: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ topbar: { moreActions: "Plus d'actions" } }}>
      <Topbar moreActions={<Menu.Item>Exporter</Menu.Item>} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: "Plus d'actions" })).toBeVisible();
  },
};

/** The Topbar's own `labels` win over the provider's. */
export const OwnLabelsWinOverTheProvider: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ topbar: { moreActions: "Plus d'actions" } }}>
      <Topbar moreActions={<Menu.Item>Imprimer</Menu.Item>} labels={{ moreActions: 'Autres' }} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Autres' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: "Plus d'actions" })).toBeNull();
  },
};

/** The top bar's 40px buttons are the `IconButton` outline: one frame colour, one text colour, one size. */
export const ButtonsShareTheOutlineChecks: Story = {
  globals: { theme: 'sand' },
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [collapsed, setCollapsed] = useState(false);
    return (
      <Wrap>
        <Topbar
          sidebarCollapsed={collapsed}
          onCollapsedChange={setCollapsed}
          pageTitle="Analytics Dashboard"
          endActions={
            <>
              <IconButton variant="outline" size="lg" aria-label="Reference">
                <Bell />
              </IconButton>
              <NotificationsPanel>
                <NotificationsPanel.Trigger count={0} />
                <NotificationsPanel.Content>Nothing new</NotificationsPanel.Content>
              </NotificationsPanel>
              <ThemeToggle theme="light" onChange={fn()} />
              <AppearanceMenu
                theme="light"
                accent="blue"
                onThemeChange={fn()}
                onAccentChange={fn()}
              />
            </>
          }
        />
      </Wrap>
    );
  },
  play: async ({ canvas }) => {
    const look = (button: HTMLElement) => {
      const style = getComputedStyle(button);
      const box = button.getBoundingClientRect();
      return {
        border: style.borderTopColor,
        color: style.color,
        size: [box.width, box.height],
        radius: style.borderTopLeftRadius,
      };
    };
    // The hamburger's glyph keeps its own 16 x 12 box: the recipe's icon size must not stretch it.
    const glyph = within(canvas.getByRole('banner'))
      .getByRole('button', { name: /collapse sidebar/i })
      .querySelector('svg')!;
    await expect([
      glyph.getBoundingClientRect().width,
      glyph.getBoundingClientRect().height,
    ]).toEqual([16, 12]);
    const reference = look(canvas.getByRole('button', { name: 'Reference' }));
    await expect(reference.size).toEqual([40, 40]);
    const bar = within(canvas.getByRole('banner'));
    for (const button of [
      bar.getByRole('button', { name: /collapse sidebar/i }),
      bar.getByRole('button', { name: /notifications/i }),
      bar.getByRole('button', { name: /theme/i }),
      bar.getByRole('button', { name: /appearance/i }),
    ]) {
      await expect(look(button), button.getAttribute('aria-label')!).toEqual(reference);
    }
  },
};

/** The More trigger keeps its 16px icon: the recipe's icon size must not stretch it to 20px. */
export const MoreTriggerIconChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'More actions' });
    const box = trigger.querySelector('svg')!.getBoundingClientRect();
    await expect([box.width, box.height]).toEqual([16, 16]);
  },
};
