import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Check, MessageSquare, Receipt, Settings, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectFocusRing,
  expectMirrored,
  expectReadsLeftToRight,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { loopStops } from '../storybook-motion';
import { Button } from './Button';
import { NotificationsPanel, type NotificationsPanelIntent } from './NotificationsPanel';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Overlays/Notifications Panel',
  component: NotificationsPanel,
  parameters: portalDocsParams.md(),
  tags: ['autodocs'],
  // Storybook 10 requires `args` when the component has required props.
  args: { children: null as ReactNode },
} satisfies Meta<typeof NotificationsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

type Alert = {
  id: string;
  intent: NotificationsPanelIntent;
  title: string;
  subtitle: string;
  caption?: string;
  time?: string;
  unread?: boolean;
};

const SAMPLE_ALERTS: Alert[] = [
  {
    id: '1',
    intent: 'danger',
    title: 'rack-a07-srv03',
    subtitle: 'Rack A07 · Datacenter Paris',
    caption: 'cpu_temp_critical +2',
    time: '2 min ago',
    unread: true,
  },
  {
    id: '2',
    intent: 'danger',
    title: 'rack-b12-srv01',
    subtitle: 'Rack B12 · Datacenter Frankfurt',
    caption: 'disk_full',
    time: '18 min ago',
    unread: true,
  },
  {
    id: '3',
    intent: 'warning',
    title: 'rack-a03-srv11',
    subtitle: 'Rack A03 · Datacenter Paris',
    caption: 'memory_pressure',
    time: '1 h ago',
  },
  {
    id: '4',
    intent: 'warning',
    title: 'rack-c02-srv05',
    subtitle: 'Rack C02 · Datacenter London',
    caption: 'fan_speed_low',
    time: '3 h ago',
  },
  {
    id: '5',
    intent: 'info',
    title: 'rack-a01-srv02',
    subtitle: 'Rack A01 · Datacenter Paris',
    caption: 'maintenance_scheduled',
    time: 'Yesterday',
  },
];

const FullPanel = ({
  alerts = SAMPLE_ALERTS,
  defaultOpen = true,
  muted = false,
  onItemClick,
  onViewAll,
  onMuteToggle,
  onMarkAllRead,
}: {
  alerts?: Alert[];
  defaultOpen?: boolean;
  muted?: boolean;
  onItemClick?: (id: string) => void;
  onViewAll?: () => void;
  onMuteToggle?: () => void;
  onMarkAllRead?: () => void;
}) => {
  const [isMuted, setMuted] = useState(muted);
  const crit = alerts.filter((a) => a.intent === 'danger').length;
  const warn = alerts.filter((a) => a.intent === 'warning').length;
  const info = alerts.filter((a) => a.intent === 'info').length;
  return (
    <NotificationsPanel defaultOpen={defaultOpen}>
      <NotificationsPanel.Trigger count={alerts.length} muted={isMuted} />
      <NotificationsPanel.Content>
        <NotificationsPanel.Header title="Active Alerts" onMarkAllRead={onMarkAllRead}>
          <NotificationsPanel.Counters crit={crit} warn={warn} info={info} />
          <NotificationsPanel.HeaderAction
            icon={isMuted ? VolumeX : Volume2}
            active={isMuted}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            onClick={(e) => {
              e.stopPropagation();
              setMuted((m) => !m);
              onMuteToggle?.();
            }}
          />
          <NotificationsPanel.HeaderAction
            icon={Settings}
            aria-label="Notification settings"
            onClick={(e) => e.stopPropagation()}
          />
        </NotificationsPanel.Header>
        {alerts.length === 0 ? (
          <NotificationsPanel.Empty />
        ) : (
          <NotificationsPanel.List>
            {alerts.map((a) => (
              <NotificationsPanel.Item
                key={a.id}
                intent={a.intent}
                title={a.title}
                subtitle={a.subtitle}
                caption={a.caption}
                time={a.time}
                unread={a.unread}
                onClick={() => onItemClick?.(a.id)}
              />
            ))}
          </NotificationsPanel.List>
        )}
        <NotificationsPanel.Footer onClick={() => onViewAll?.()}>
          View all alerts{' '}
          <span aria-hidden className="inline-block rtl:-scale-x-100">
            →
          </span>
        </NotificationsPanel.Footer>
      </NotificationsPanel.Content>
    </NotificationsPanel>
  );
};

// ── Stories ──────────────────────────────────────────────────────────────────

export const Open: Story = {
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <FullPanel />
    </div>
  ),
};

export const Closed: Story = {
  render: () => (
    <div className="flex h-32 items-start justify-end">
      <FullPanel defaultOpen={false} />
    </div>
  ),
};

// The badge is visible text, so the trigger's accessible name contains it (Label in Name): the
// count follows the name, and without a badge the name is the bare "Notifications".
export const Empty: Story = {
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <FullPanel alerts={[]} />
    </div>
  ),
};

export const EmptyChecks: Story = {
  ...Empty,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Notifications' });
    await expect(trigger.textContent).toBe('');
  },
};

export const Muted: Story = {
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <FullPanel muted />
    </div>
  ),
};

export const MutedChecks: Story = {
  ...Muted,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: 'Notifications (muted), 5' })
    ).toHaveTextContent('5');
  },
};

export const HighCount: Story = {
  render: () => (
    <div className="flex h-32 items-start justify-end">
      <NotificationsPanel defaultOpen={false}>
        <NotificationsPanel.Trigger count={12345} />
      </NotificationsPanel>
    </div>
  ),
};

export const HighCountChecks: Story = {
  ...HighCount,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Notifications, 9999+' })).toHaveTextContent(
      '9999+'
    );
  },
};

export const AlignStart: Story = {
  render: () => (
    <div className="flex h-[420px] items-start justify-start">
      <NotificationsPanel defaultOpen align="start">
        <NotificationsPanel.Trigger count={3} />
        <NotificationsPanel.Content>
          <NotificationsPanel.Header title="Active Alerts" />
          <NotificationsPanel.List>
            {SAMPLE_ALERTS.slice(0, 3).map((a) => (
              <NotificationsPanel.Item
                key={a.id}
                intent={a.intent}
                title={a.title}
                subtitle={a.subtitle}
              />
            ))}
          </NotificationsPanel.List>
        </NotificationsPanel.Content>
      </NotificationsPanel>
    </div>
  ),
};

// ── Interaction tests ────────────────────────────────────────────────────────

// The interaction tests below stay off the docs page (`!autodocs`): their play
// functions take focus, which scrolls the docs page down to their iframe.
export const TriggerOpensPanel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <FullPanel defaultOpen={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^notifications/i });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    // Panel is in a portal, query document instead of canvas
    await expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  },
};

export const ItemClickFiresHandler: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => {
    const extra = args as unknown as { onItemClick: (id: string) => void };
    return (
      <div className="flex h-[420px] items-start justify-end">
        <FullPanel defaultOpen={false} onItemClick={extra.onItemClick} />
      </div>
    );
  },
  args: { onItemClick: fn() } as never,
  play: async ({ args, canvas }) => {
    const extra = args as unknown as { onItemClick: ReturnType<typeof fn> };
    // Open the panel via the trigger to make rect computation deterministic.
    await userEvent.click(canvas.getByRole('button', { name: /^notifications/i }));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull());
    const dialog = document.querySelector('[role="dialog"]')!;
    // Find the first alert item (it has a badge text like "CRIT" / "WARN")
    const items = Array.from(dialog.querySelectorAll('button')).filter((b) =>
      b.textContent?.match(/CRIT|WARN|INFO|OK/)
    );
    await userEvent.click(items[0]);
    await expect(extra.onItemClick).toHaveBeenCalledTimes(1);
  },
};

export const EscapeKeyCloses: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <FullPanel defaultOpen={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^notifications/i }));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
  },
};

/** Opening from the keyboard moves focus into the panel; Escape brings it back. */
export const KeyboardFocusManagement: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <FullPanel defaultOpen={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^notifications/i });
    const dialog = () => document.querySelector('[role="dialog"]');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(dialog()).not.toBeNull());
    await waitFor(() => expect(dialog()!.contains(document.activeElement)).toBe(true));
    await userEvent.tab();
    await expect(dialog()!.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog()).toBeNull());
    await expect(document.activeElement).toBe(trigger);
  },
};

/** In a scrolling container, the open panel stays under its trigger, flush with its right edge. */
export const StaysUnderTriggerOnScroll: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="scroller" className="h-80 overflow-y-auto">
      <div className="flex justify-end px-6 pt-6 pb-[600px]">
        <NotificationsPanel>
          <NotificationsPanel.Trigger />
          <NotificationsPanel.Content>
            <NotificationsPanel.Empty />
          </NotificationsPanel.Content>
        </NotificationsPanel>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /^notifications/i });
    await userEvent.click(trigger);
    const panel = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!);
    const before = trigger.getBoundingClientRect().top;
    canvas.getByTestId('scroller').scrollTop = 30;
    await expect(trigger.getBoundingClientRect().top).toBeCloseTo(before - 30, 0);
    await waitFor(() => {
      const t = trigger.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      expect(p.top).toBeCloseTo(t.bottom + 8, 0);
      // Flush with the trigger's end edge: its right in ltr, its left in rtl.
      expect(endOffset(panel, trigger)).toBeCloseTo(0, 0);
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
  },
};

/** Each `intent` gives the item its icon color, chip and badge; the badge label stays CRIT, WARN, INFO, OK. */
export const ItemIntentsKeepTheirLook: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <NotificationsPanel defaultOpen>
        <NotificationsPanel.Trigger />
        <NotificationsPanel.Content>
          <NotificationsPanel.Header title="Active Alerts" />
          <NotificationsPanel.List>
            <NotificationsPanel.Item intent="danger" title="danger item" />
            <NotificationsPanel.Item intent="warning" title="warning item" />
            <NotificationsPanel.Item intent="info" title="info item" />
            <NotificationsPanel.Item intent="success" title="success item" />
            <NotificationsPanel.Item intent="danger" title="custom item" badgeLabel="DOWN" />
          </NotificationsPanel.List>
        </NotificationsPanel.Content>
      </NotificationsPanel>
    </div>
  ),
  play: async () => {
    const body = within(document.body);
    const item = async (title: string) => (await body.findByText(title)).closest('button')!;
    // The badge takes Badge's solid fill for the intent.
    const cases = [
      ['danger item', 'red', 'CRIT', ['bg-red-600', 'text-white']],
      ['warning item', 'amber', 'WARN', ['bg-amber-500', 'text-gray-900']],
      ['info item', 'blue', 'INFO', ['bg-blue-600', 'text-white']],
      ['success item', 'green', 'OK', ['bg-green-500', 'text-gray-900']],
    ] as const;
    for (const [title, color, label, badge] of cases) {
      const row = await item(title);
      await expect(row.querySelector('svg')).toHaveClass(
        color === 'green' ? 'text-green-600' : `text-${color}-500`
      );
      await expect(row.querySelector('div.rounded-full')).toHaveClass(`bg-${color}-500/15`);
      // The badge is the pill around the label's own span.
      await expect(within(row).getByText(label).parentElement).toHaveClass(...badge);
    }
    // The label is only a default.
    await expect(within(await item('custom item')).getByText('DOWN').parentElement).toHaveClass(
      'bg-red-600'
    );
  },
};

/** `unread` puts a dot before the title and tints the row; `time` is a line under the text. */
export const UnreadAndTime: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[480px] items-start justify-end">
      <FullPanel onMarkAllRead={fn()} />
    </div>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    const rows = Array.from(dialog.querySelectorAll('button')).filter((b) =>
      b.textContent?.match(/CRIT|WARN|INFO|OK/)
    );
    const unread = rows[0]!;
    const read = rows[2]!;
    await expect(within(unread).getByText('2 min ago')).toBeVisible();
    await expect(unread).toHaveTextContent('Unread:');
    await expect(unread).toHaveClass('dark:bg-brand-500/10');
    await expect(read).not.toHaveTextContent('Unread:');
    await expect(read).not.toHaveClass('dark:bg-brand-500/10');
  },
};

/** "Mark all as read" is in the header only when `onMarkAllRead` is given, and keeps the panel open. */
export const MarkAllReadFiresHandler: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="flex h-[480px] items-start justify-end">
      <FullPanel onMarkAllRead={(args as unknown as { onMarkAllRead: () => void }).onMarkAllRead} />
    </div>
  ),
  args: { onMarkAllRead: fn() } as never,
  play: async ({ args }) => {
    const onMarkAllRead = (args as unknown as { onMarkAllRead: ReturnType<typeof fn> })
      .onMarkAllRead;
    const dialog = await within(document.body).findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Mark all as read' }));
    await expect(onMarkAllRead).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(onMarkAllRead).toHaveBeenCalledWith();
    await expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  },
};

export const NoMarkAllReadByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[480px] items-start justify-end">
      <FullPanel />
    </div>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).queryByRole('button', { name: 'Mark all as read' })).toBeNull();
  },
};

/**
 * The unread badge sits at the end corner of the trigger, the panel lines up with its end edge,
 * the unread dot and the text start an item and its badge ends it, and the texts keep their order.
 */
export const TriggerAndItemsFollowTheDirection: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.md(),
  render: () =>
    bothDirections(() => (
      <div className="flex h-[480px] justify-center pt-4">
        <FullPanel
          alerts={[
            { ...SAMPLE_ALERTS[0]!, title: 'rack-a07 (3 of 5).', time: '2 min ago', unread: true },
          ]}
        />
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const trigger = within(box).getByRole('button', { name: /^notifications/i });
      await waitFor(() =>
        expect(document.querySelector(`[role="dialog"][dir="${dir}"]`)).not.toBeNull()
      );
      const panel = document.querySelector<HTMLElement>(`[role="dialog"][dir="${dir}"]`)!;
      expect(endOffset(panel, trigger), `${dir}: flush with the end edge`).toBeCloseTo(0, 0);
      // The count badge hangs at the end corner of the trigger.
      const badge = trigger.querySelector('span span:last-child')!;
      expect(endOffset(badge, trigger)).toBeLessThan(startOffset(badge, trigger));
      // An item: dot, icon and text from the start, the level badge at the end.
      const item = within(panel)
        .getAllByRole('button')
        .find((b) => b.textContent?.includes('rack-a07'))!;
      const dot = item.querySelector('.bg-brand-500')!;
      const level = within(item).getByText('CRIT');
      expect(startOffset(dot, item)).toBeLessThan(endOffset(dot, item));
      expect(endOffset(level, item)).toBeLessThan(startOffset(level, item));
      expect(getComputedStyle(item).textAlign).toBe('start');
      expectReadsLeftToRight(within(item).getByText('rack-a07 (3 of 5).').closest('p')!);
      expectReadsLeftToRight(within(item).getByText('2 min ago').closest('p')!);
    }
    expectMirrored(canvasElement, (box) =>
      within(box)
        .getByRole('button', { name: /^notifications/i })
        .querySelector('span span:last-child')
    );
  },
};

// The ping around the count grows to twice its size: at the end of a row (a topbar without
// padding, a toolbar that scrolls) it must not widen what holds the bell. Frozen at its widest.
export const PingStaysInsideTheBell: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="box" className="flex justify-end overflow-x-auto" style={{ width: 200 }}>
      <FullPanel defaultOpen={false} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const ping = canvasElement.querySelector<HTMLElement>('.animate-ping')!;
    ping.style.animation = 'none';
    ping.style.transform = 'scale(2)';
    const box = canvas.getByTestId('box');
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  },
};

// ── Icon and actions ─────────────────────────────────────────────────────────

// Every row of a list takes the same actions, so the badges line up.
const rowActions = (title: string, onMarkAsRead?: () => void, onDelete?: () => void) => (
  <>
    <Button
      variant="ghost"
      shape="square"
      size="sm"
      icon={Check}
      aria-label={`Mark as read: ${title}`}
      onClick={onMarkAsRead}
    />
    <Button
      variant="ghost"
      shape="square"
      size="sm"
      icon={Trash2}
      aria-label={`Delete: ${title}`}
      onClick={onDelete}
    />
  </>
);

/**
 * `icon` replaces the icon `intent` picks, and the chip and badge keep the color of the intent.
 * `actions` sit beside the item's button, not inside it, and a click on one does not close the
 * panel.
 */
export const IconsAndActions: Story = {
  render: (args) => {
    const extra = args as unknown as {
      onItemClick?: () => void;
      onMarkAsRead?: () => void;
      onDelete?: () => void;
    };
    return (
      <div className="flex h-[420px] items-start justify-end">
        <NotificationsPanel defaultOpen>
          <NotificationsPanel.Trigger count={2} />
          <NotificationsPanel.Content>
            <NotificationsPanel.Header title="Notifications" />
            <NotificationsPanel.List>
              <NotificationsPanel.Item
                intent="info"
                icon={MessageSquare}
                title="Ana Costa commented"
                subtitle="Q3 rollout plan"
                time="5 min ago"
                unread
                onClick={extra.onItemClick}
                actions={rowActions('Ana Costa commented', extra.onMarkAsRead, extra.onDelete)}
              />
              <NotificationsPanel.Item
                intent="success"
                icon={Receipt}
                title="Invoice 2041 paid"
                subtitle="Northwind Traders"
                time="1 h ago"
                actions={rowActions('Invoice 2041 paid')}
              />
            </NotificationsPanel.List>
          </NotificationsPanel.Content>
        </NotificationsPanel>
      </div>
    );
  },
};

// What a service says of itself: some lines open the alert, others only tell.
const mixedPanel = (rows: number, onItemClick?: () => void) => (
  <div className="flex h-[420px] items-start justify-end">
    <NotificationsPanel defaultOpen>
      <NotificationsPanel.Trigger count={2} />
      <NotificationsPanel.Content>
        <NotificationsPanel.Header title="Notifications" />
        <NotificationsPanel.List maxHeight="max-h-40">
          {Array.from({ length: rows }, (_, i) => (
            <NotificationsPanel.Item
              key={i}
              interactive={false}
              intent="success"
              title={`Service ${i + 1} answers again`}
              time={`${i + 1} min ago`}
              onClick={onItemClick}
            />
          ))}
          {onItemClick && (
            <NotificationsPanel.Item
              intent="danger"
              title="Service 9 is down"
              time="1 h ago"
              onClick={onItemClick}
            />
          )}
        </NotificationsPanel.List>
      </NotificationsPanel.Content>
    </NotificationsPanel>
  </div>
);

/** A row with nothing to open (`interactive={false}`) is no button, and a click on it leaves the panel open. */
export const NothingToOpen: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onItemClick: fn() } as never,
  render: (args) => mixedPanel(1, (args as unknown as { onItemClick: () => void }).onItemClick),
  play: async ({ args }) => {
    const { onItemClick } = args as unknown as { onItemClick: ReturnType<typeof fn> };
    const dialog = await within(document.body).findByRole('dialog');
    await userEvent.click(within(dialog).getByText('Service 1 answers again'));
    await expect(onItemClick).not.toHaveBeenCalled();
    await expect(dialog).toBeVisible();
    const rows = within(dialog).getAllByRole('button', { name: /^Service/ });
    await expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining('Service 9 is down'),
    ]);
    // The list holds a button, so it is no tab stop of its own.
    await expect(rows[0]!.parentElement).not.toHaveAttribute('tabindex');
    await userEvent.click(rows[0]!);
    await expect(onItemClick).toHaveBeenCalledOnce();
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
  },
};

/** With no button in it, a list that scrolls takes the focus itself, so the arrow keys scroll it. */
export const NothingToOpenScrollsFromTheKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => mixedPanel(8),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    const list = within(dialog).getByText('Service 1 answers again').closest('.overflow-y-auto')!;
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    await expectFocusRing(list as HTMLElement, { inset: true });
  },
};

export const IconsAndActionsChecks: Story = {
  ...IconsAndActions,
  tags: ['!dev', '!autodocs'],
  args: { onItemClick: fn(), onMarkAsRead: fn(), onDelete: fn() } as never,
  play: async ({ args }) => {
    const spies = args as unknown as {
      onItemClick: ReturnType<typeof fn>;
      onMarkAsRead: ReturnType<typeof fn>;
      onDelete: ReturnType<typeof fn>;
    };
    const dialog = await within(document.body).findByRole('dialog');
    // The actions are named after their row, so a row's own name starts with its title.
    const item = (title: string) =>
      within(dialog).getByRole('button', { name: new RegExp(`^(Unread: )?${title}`) });
    const row = item('Ana Costa commented');
    const plain = item('Invoice 2041 paid');
    // `icon` replaces the one `intent` picks; the chip keeps the intent's color.
    await expect(row.querySelector('svg')).toHaveClass('lucide-message-square', 'text-blue-500');
    await expect(row.querySelector('div.rounded-full')).toHaveClass('bg-blue-500/15');
    await expect(plain.querySelector('svg')).toHaveClass('lucide-receipt', 'text-green-600');
    // The actions sit beside the row's button: nothing interactive inside it.
    const mark = within(dialog).getByRole('button', { name: 'Mark as read: Ana Costa commented' });
    const remove = within(dialog).getByRole('button', { name: 'Delete: Ana Costa commented' });
    await expect(row.querySelector('button, a[href], [role="button"]')).toBeNull();
    await expect(row.contains(mark)).toBe(false);
    await expect(row.nextElementSibling!.contains(mark)).toBe(true);
    await expect(row.nextElementSibling!.contains(remove)).toBe(true);
    // Keyboard: the row, then each action in turn, and Enter and Space work them.
    row.focus();
    await userEvent.tab();
    await expect(mark).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(spies.onMarkAsRead).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    await expect(remove).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(spies.onDelete).toHaveBeenCalledTimes(1);
    // An action is not a click on the row, and does not close the panel.
    await expect(spies.onItemClick).not.toHaveBeenCalled();
    await expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    // The row's own button still closes it.
    await userEvent.click(row);
    await expect(spies.onItemClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
  },
};

/** An item with no `actions` is still the button itself, the child of the list. */
export const ItemWithoutActionsIsTheButton: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <NotificationsPanel defaultOpen>
        <NotificationsPanel.Trigger />
        <NotificationsPanel.Content>
          <NotificationsPanel.List>
            <NotificationsPanel.Item intent="warning" title="plain item" />
          </NotificationsPanel.List>
        </NotificationsPanel.Content>
      </NotificationsPanel>
    </div>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    const row = within(dialog).getByRole('button', { name: /plain item/ });
    await expect(row.parentElement).toHaveClass('divide-y');
    await expect(row.nextElementSibling).toBeNull();
  },
};

/** `closeOnClick` closes the panel after a click on the item by default, and not when it is false. */
export const CloseOnClick: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-[420px] items-start justify-end">
      <NotificationsPanel defaultOpen>
        <NotificationsPanel.Trigger />
        <NotificationsPanel.Content>
          <NotificationsPanel.List>
            <NotificationsPanel.Item intent="info" title="stays open" closeOnClick={false} />
            <NotificationsPanel.Item intent="info" title="closes" />
          </NotificationsPanel.List>
        </NotificationsPanel.Content>
      </NotificationsPanel>
    </div>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: /stays open/ }));
    await expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    await userEvent.click(within(dialog).getByRole('button', { name: /closes/ }));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
  },
};

/** The ping around the count is a decorative loop: it runs, and stops under reduced motion. */
export const PingStopsUnderReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <FullPanel defaultOpen={false} />,
  play: async ({ canvasElement }) => {
    const ping = canvasElement.querySelector<HTMLElement>('.animate-ping')!;
    await expect(loopStops(ping)).toMatchObject({ running: 'ping', reduced: 'none' });
  },
};

/** The provider names the trigger, the panel and its texts, and the panel's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        notificationsPanel: {
          trigger: (count, muted) =>
            `${muted ? 'Notifications en sourdine' : 'Notifications'}${count ? `, ${count} non lues` : ''}`,
          panel: 'Centre de notifications',
          markAllRead: 'Tout marquer comme lu',
          emptyTitle: 'Aucune alerte',
          emptySubtitle: 'Tout va bien.',
        },
      }}
    >
      <NotificationsPanel open labels={{ markAllRead: 'Tout lire' }}>
        <NotificationsPanel.Trigger count={3} />
        <NotificationsPanel.Content>
          <NotificationsPanel.Header title="Alertes" onMarkAllRead={fn()} />
          <NotificationsPanel.Empty />
        </NotificationsPanel.Content>
      </NotificationsPanel>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Notifications, 3 non lues' })).toBeVisible();
    const panel = await within(document.body).findByRole('dialog', {
      name: 'Centre de notifications',
    });
    const scope = within(panel);
    await expect(scope.getByText('Aucune alerte')).toBeVisible();
    await expect(scope.getByText('Tout va bien.')).toBeVisible();
    // The panel's own label wins over the provider's.
    await expect(scope.getByRole('button', { name: 'Tout lire' })).toBeVisible();
    await expect(scope.queryByRole('button', { name: 'Tout marquer comme lu' })).toBeNull();
  },
};
