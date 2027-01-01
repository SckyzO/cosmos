import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Archive,
  Bell,
  CreditCard,
  FileText,
  ImageIcon,
  KeyRound,
  LayoutDashboard,
  ScrollText,
  Settings as SettingsIcon,
  User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import { LinkProvider, type LinkComponentProps } from './LinkProvider';
import { Tabs, type TabsProps } from './Tabs';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectColorContrast,
  expectFocusRing,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectTextContrast,
  keyToEnd,
  keyToStart,
  mobileViewport,
  startOffset,
} from '../storybook-helpers';
import { SectionCard } from '../templates/SectionCard';
import { indicatorGap, indicatorOf, isSliding, tokenMs, transitionMs } from '../storybook-motion';

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  subcomponents: {
    'Tabs.List': Tabs.List,
    'Tabs.Trigger': Tabs.Trigger,
    'Tabs.Panel': Tabs.Panel,
  },
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { value: 'overview', onChange: () => {}, children: null },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-[var(--color-bg-base)] p-6 text-[var(--color-text-base)]">{children}</div>
);

export const ThreeTabs: Story = {
  render: () => {
    const [tab, setTab] = useState('overview');
    return (
      <Wrap>
        <SectionCard title="Tabs (overview / metrics / logs)">
          <Tabs value={tab} onChange={setTab}>
            <Tabs.List>
              <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
              <Tabs.Trigger value="metrics">Metrics</Tabs.Trigger>
              <Tabs.Trigger value="logs">Logs</Tabs.Trigger>
              <Tabs.Trigger value="disabled" disabled>
                Soon
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Panel value="overview">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                High-level summary of the resource.
              </p>
            </Tabs.Panel>
            <Tabs.Panel value="metrics">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Time-series charts go here.
              </p>
            </Tabs.Panel>
            <Tabs.Panel value="logs">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Recent log lines from the agent.
              </p>
            </Tabs.Panel>
          </Tabs>
        </SectionCard>
      </Wrap>
    );
  },
};

export const Vertical: Story = {
  render: () => {
    const [tab, setTab] = useState('account');
    return (
      <Wrap>
        <SectionCard title="Vertical tabs (settings layout)">
          <Tabs value={tab} onChange={setTab} orientation="vertical">
            <Tabs.List className="sm:w-44">
              <Tabs.Trigger value="account" icon={User}>
                Account
              </Tabs.Trigger>
              <Tabs.Trigger value="security" icon={KeyRound}>
                Security
              </Tabs.Trigger>
              <Tabs.Trigger value="notifications" icon={Bell} badge="3">
                Notifications
              </Tabs.Trigger>
              <Tabs.Trigger value="advanced" icon={SettingsIcon}>
                Advanced
              </Tabs.Trigger>
              <Tabs.Trigger value="locked" disabled>
                Billing
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Panel value="account">
              <h3 className="mb-2 text-sm font-semibold">Account</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Manage your username, profile picture and display name.
              </p>
            </Tabs.Panel>
            <Tabs.Panel value="security">
              <h3 className="mb-2 text-sm font-semibold">Security</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Change your password and review active sessions.
              </p>
            </Tabs.Panel>
            <Tabs.Panel value="notifications">
              <h3 className="mb-2 text-sm font-semibold">Notifications</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Pick which alerts reach you and through which channels.
              </p>
            </Tabs.Panel>
            <Tabs.Panel value="advanced">
              <h3 className="mb-2 text-sm font-semibold">Advanced</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Power-user toggles, feature flags and developer options.
              </p>
            </Tabs.Panel>
          </Tabs>
        </SectionCard>
      </Wrap>
    );
  },
};

type FileRow = { name: string; size: string; modified: string };

const FILES: Record<'documents' | 'images' | 'archives', FileRow[]> = {
  documents: [
    { name: 'capacity-plan-2026.pdf', size: '2.4 MB', modified: 'Oct 18' },
    { name: 'runbook-failover.md', size: '18 KB', modified: 'Oct 12' },
    { name: 'rack-inventory.xlsx', size: '640 KB', modified: 'Sep 30' },
  ],
  images: [
    { name: 'room-a-floorplan.png', size: '1.1 MB', modified: 'Oct 2' },
    { name: 'rack-12-front.jpg', size: '3.8 MB', modified: 'Sep 21' },
  ],
  archives: [{ name: 'logs-2026-q3.tar.gz', size: '412 MB', modified: 'Oct 1' }],
};

const FileList = ({ files }: { files: FileRow[] }) => (
  <ul className="divide-y divide-[var(--color-border)] text-sm">
    {files.map((f) => (
      <li
        key={f.name}
        className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
      >
        <span className="truncate font-medium text-[var(--color-text-primary)]">{f.name}</span>
        <span className="shrink-0 text-xs text-[var(--color-text-secondary)]">
          {f.size} · {f.modified}
        </span>
      </li>
    ))}
  </ul>
);

// The folder panel draws its own border and background: no SectionCard around it.
export const Folder: Story = {
  render: () => {
    const [tab, setTab] = useState('documents');
    return (
      <Wrap>
        <Tabs value={tab} onChange={setTab} variant="folder">
          <Tabs.List>
            <Tabs.Trigger value="documents" icon={FileText} badge={FILES.documents.length}>
              Documents
            </Tabs.Trigger>
            <Tabs.Trigger value="images" icon={ImageIcon} badge={FILES.images.length}>
              Images
            </Tabs.Trigger>
            <Tabs.Trigger value="archives" icon={Archive}>
              Archives
            </Tabs.Trigger>
            <Tabs.Trigger value="shared" disabled>
              Shared
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Panel value="documents">
            <FileList files={FILES.documents} />
          </Tabs.Panel>
          <Tabs.Panel value="images">
            <FileList files={FILES.images} />
          </Tabs.Panel>
          <Tabs.Panel value="archives">
            <FileList files={FILES.archives} />
          </Tabs.Panel>
        </Tabs>
      </Wrap>
    );
  },
};

export const FolderVertical: Story = {
  render: () => {
    const [tab, setTab] = useState('account');
    return (
      <Wrap>
        <Tabs value={tab} onChange={setTab} orientation="vertical" variant="folder">
          <Tabs.List className="sm:w-44">
            <Tabs.Trigger value="account" icon={User}>
              Account
            </Tabs.Trigger>
            <Tabs.Trigger value="security" icon={KeyRound}>
              Security
            </Tabs.Trigger>
            <Tabs.Trigger value="notifications" icon={Bell} badge="3">
              Notifications
            </Tabs.Trigger>
            <Tabs.Trigger value="locked" disabled>
              Billing
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Panel value="account">
            <h3 className="mb-2 text-sm font-semibold">Account</h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Manage your username, profile picture and display name.
            </p>
          </Tabs.Panel>
          <Tabs.Panel value="security">
            <h3 className="mb-2 text-sm font-semibold">Security</h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Change your password and review active sessions.
            </p>
          </Tabs.Panel>
          <Tabs.Panel value="notifications">
            <h3 className="mb-2 text-sm font-semibold">Notifications</h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Pick which alerts reach you and through which channels.
            </p>
          </Tabs.Panel>
        </Tabs>
      </Wrap>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const SwitchesPanelOnTabClick: Story = {
  tags: ['!dev'],
  render: () => {
    const [tab, setTab] = useState('overview');
    return (
      <Tabs value={tab} onChange={setTab}>
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="metrics">Metrics</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="overview">
          <p data-testid="panel">overview-panel-content</p>
        </Tabs.Panel>
        <Tabs.Panel value="metrics">
          <p data-testid="panel">metrics-panel-content</p>
        </Tabs.Panel>
      </Tabs>
    );
  },
  play: async ({ canvas }) => {
    // Initial panel is "overview"
    await expect(canvas.getByTestId('panel')).toHaveTextContent('overview-panel-content');
    // Click "Metrics" → panel switches
    await userEvent.click(canvas.getByRole('tab', { name: 'Metrics' }));
    await expect(canvas.getByTestId('panel')).toHaveTextContent('metrics-panel-content');
    // aria-selected wires correctly
    await expect(canvas.getByRole('tab', { name: 'Metrics' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  },
};

export const DisabledTabIsNotClickable: Story = {
  tags: ['!dev'],
  render: () => {
    const [tab, setTab] = useState('overview');
    return (
      <Tabs value={tab} onChange={setTab}>
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="soon" disabled>
            Soon
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="overview">
          <p data-testid="panel">overview-panel-content</p>
        </Tabs.Panel>
        <Tabs.Panel value="soon">
          <p data-testid="panel">soon-panel-content</p>
        </Tabs.Panel>
      </Tabs>
    );
  },
  play: async ({ canvas }) => {
    const soon = canvas.getByRole('tab', { name: 'Soon' });
    await expect(soon).toBeDisabled();
    await userEvent.click(soon);
    // Panel did not switch
    await expect(canvas.getByTestId('panel')).toHaveTextContent('overview-panel-content');
  },
};

export const VerticalAriaOrientation: Story = {
  tags: ['!dev'],
  render: () => {
    const [tab, setTab] = useState('one');
    return (
      <Tabs value={tab} onChange={setTab} orientation="vertical">
        <Tabs.List>
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="one">
          <p data-testid="panel">one-content</p>
        </Tabs.Panel>
        <Tabs.Panel value="two">
          <p data-testid="panel">two-content</p>
        </Tabs.Panel>
      </Tabs>
    );
  },
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole('tablist');
    await expect(tablist).toHaveAttribute('aria-orientation', 'vertical');
    await userEvent.click(canvas.getByRole('tab', { name: 'Two' }));
    await expect(canvas.getByTestId('panel')).toHaveTextContent('two-content');
  },
};

const FolderTrio = () => {
  const [tab, setTab] = useState('documents');
  return (
    <Tabs value={tab} onChange={setTab} variant="folder">
      <Tabs.List>
        <Tabs.Trigger value="documents">Documents</Tabs.Trigger>
        <Tabs.Trigger value="images">Images</Tabs.Trigger>
        <Tabs.Trigger value="archives">Archives</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="documents">
        <p>documents-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="images">
        <p>images-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="archives">
        <p>archives-panel-content</p>
      </Tabs.Panel>
    </Tabs>
  );
};

export const FolderSwitchesPanel: Story = {
  tags: ['!dev'],
  render: () => <FolderTrio />,
  play: async ({ canvas }) => {
    const documents = canvas.getByRole('tab', { name: 'Documents' });
    const images = canvas.getByRole('tab', { name: 'Images' });
    const archives = canvas.getByRole('tab', { name: 'Archives' });
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('documents-panel-content');
    // Click "Images" → panel switches and aria-selected moves
    await userEvent.click(images);
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('images-panel-content');
    await expect(images).toHaveAttribute('aria-selected', 'true');
    await expect(documents).toHaveAttribute('aria-selected', 'false');
    // Keyboard: the arrow key moves focus to the next tab and selects it
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(archives).toHaveFocus();
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('archives-panel-content');
    await expect(archives).toHaveAttribute('aria-selected', 'true');
    await expect(images).toHaveAttribute('aria-selected', 'false');
  },
};

export const FolderActiveTabJoinsPanel: Story = {
  tags: ['!dev'],
  render: () => <FolderTrio />,
  play: async ({ canvas }) => {
    const active = canvas.getByRole('tab', { name: 'Documents' });
    const inactive = canvas.getByRole('tab', { name: 'Images' });
    const panel = canvas.getByRole('tabpanel');
    const listBottom = canvas.getByRole('tablist').getBoundingClientRect().bottom;
    // The list's bottom border is the panel's top edge
    await expect(panel.getBoundingClientRect().top).toBeCloseTo(listBottom, 0);
    // The active tab covers that border with the panel's background: no line under it
    await expect(active.getBoundingClientRect().bottom).toBeCloseTo(listBottom, 0);
    await expect(getComputedStyle(active).borderBottomColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(active).backgroundColor).toBe(
      getComputedStyle(panel).backgroundColor
    );
    // Inactive tabs are lower, on another background, with the border under them
    await expect(inactive.getBoundingClientRect().top).toBeGreaterThan(
      active.getBoundingClientRect().top
    );
    await expect(getComputedStyle(inactive).backgroundColor).not.toBe(
      getComputedStyle(panel).backgroundColor
    );
    await expect(getComputedStyle(inactive).borderBottomColor).toBe(
      getComputedStyle(panel).borderLeftColor
    );
  },
};

const KeyboardTabs = ({ orientation }: { orientation?: 'horizontal' | 'vertical' }) => {
  const [tab, setTab] = useState('overview');
  return (
    <Tabs value={tab} onChange={setTab} orientation={orientation}>
      <Tabs.List>
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="soon" disabled>
          Soon
        </Tabs.Trigger>
        <Tabs.Trigger value="metrics">Metrics</Tabs.Trigger>
        <Tabs.Trigger value="logs">Logs</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="overview">
        <p>overview-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="metrics">
        <p>metrics-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="logs">
        <p>logs-panel-content</p>
      </Tabs.Panel>
    </Tabs>
  );
};

export const ArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <KeyboardTabs />,
  play: async ({ canvas }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const metrics = canvas.getByRole('tab', { name: 'Metrics' });
    const logs = canvas.getByRole('tab', { name: 'Logs' });
    // Only the selected tab is in the tab sequence
    await expect(overview).toHaveAttribute('tabindex', '0');
    await expect(metrics).toHaveAttribute('tabindex', '-1');
    await expect(logs).toHaveAttribute('tabindex', '-1');
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    // ArrowRight skips the disabled tab, focuses and selects the next one
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(metrics).toHaveFocus();
    await expect(metrics).toHaveAttribute('aria-selected', 'true');
    await expect(metrics).toHaveAttribute('tabindex', '0');
    await expect(overview).toHaveAttribute('tabindex', '-1');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('metrics-panel-content');
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(logs).toHaveFocus();
    // Wraps from the last tab to the first, and back
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(overview).toHaveFocus();
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('overview-panel-content');
    await userEvent.keyboard(`{${keyToStart()}}`);
    await expect(logs).toHaveFocus();
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('logs-panel-content');
    // Home and End jump to the first and last tabs
    await userEvent.keyboard('{Home}');
    await expect(overview).toHaveFocus();
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{End}');
    await expect(logs).toHaveFocus();
    await expect(logs).toHaveAttribute('aria-selected', 'true');
  },
};

export const VerticalArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <KeyboardTabs orientation="vertical" />,
  play: async ({ canvas }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const metrics = canvas.getByRole('tab', { name: 'Metrics' });
    const logs = canvas.getByRole('tab', { name: 'Logs' });
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(metrics).toHaveFocus();
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('metrics-panel-content');
    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{ArrowUp}');
    await expect(logs).toHaveFocus();
    await expect(logs).toHaveAttribute('aria-selected', 'true');
  },
};

export const TabAndPanelAreLinked: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <KeyboardTabs />,
  play: async ({ canvas }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const panel = canvas.getByRole('tabpanel');
    await expect(overview.id).not.toBe('');
    await expect(panel.id).not.toBe('');
    await expect(overview).toHaveAttribute('aria-controls', panel.id);
    await expect(panel).toHaveAttribute('aria-labelledby', overview.id);
    await expect(canvas.getByRole('tabpanel', { name: 'Overview' })).toBe(panel);
    // Tab from the selected tab goes to the panel, not to the next tab
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await userEvent.tab();
    await expect(panel).toHaveFocus();
  },
};

/**
 * Tabs that navigate (the page below changes by itself) have no `Tabs.Panel`: a tab must not
 * point at a panel that doesn't exist, which is an invalid ID reference.
 */
export const TabsWithoutPanelsHaveNoAriaControls: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Tabs value="overview" onChange={() => {}}>
        <Tabs.List>
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="logs">Logs</Tabs.Trigger>
        </Tabs.List>
      </Tabs>
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const tabs = canvas.getAllByRole('tab');
    await expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    for (const tab of tabs) await expect(tab).not.toHaveAttribute('aria-controls');
    await expect(canvas.queryByRole('tabpanel')).toBeNull();
  },
};

/**
 * An app hides its list when one tab is left. The panel is then a plain box, with no role, no name
 * and no Tab stop, and what it holds stays mounted as the tabs go and come back.
 */
export const PanelWithoutItsTabIsAPlainBox: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [listed, setListed] = useState(false);
    return (
      <Wrap>
        <button type="button" onClick={() => setListed(!listed)}>
          Toggle the tabs
        </button>
        <Tabs defaultValue="hosts">
          {listed && (
            <Tabs.List>
              <Tabs.Trigger value="hosts">Hosts</Tabs.Trigger>
              <Tabs.Trigger value="racks">Racks</Tabs.Trigger>
            </Tabs.List>
          )}
          <Tabs.Panel value="hosts">
            <input aria-label="Search" />
          </Tabs.Panel>
        </Tabs>
      </Wrap>
    );
  },
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Toggle the tabs' });
    const field = canvas.getByRole('textbox', { name: 'Search' });
    const box = field.parentElement!;
    const expectPlain = async () => {
      await expect(canvas.queryByRole('tabpanel')).toBeNull();
      for (const name of ['role', 'aria-labelledby', 'tabindex']) {
        await expect(box).not.toHaveAttribute(name);
      }
    };
    await expectPlain();
    // Tab goes straight to what the box holds.
    toggle.focus();
    await userEvent.tab();
    await expect(field).toHaveFocus();
    await userEvent.type(field, 'c04');

    await userEvent.click(toggle);
    await expect(canvas.getByRole('tabpanel', { name: 'Hosts' })).toBe(box);
    await expect(box).toHaveAttribute('tabindex', '0');
    await expect(canvas.getByRole('tab', { name: 'Hosts' })).toHaveAttribute(
      'aria-controls',
      box.id
    );
    await expect(canvas.getByRole('textbox', { name: 'Search' })).toBe(field);
    await expect(field).toHaveValue('c04');

    await userEvent.click(toggle);
    await expectPlain();
    await expect(field).toBeInTheDocument();
    await expect(field).toHaveValue('c04');
  },
};

// ── Controlled or not (#151) ─────────────────────────────────────────────────
// Only `undefined` means uncontrolled. The uncontrolled instance starts from its
// default and moves on its own; the controlled one, held at a fixed value, reports
// the change and keeps showing the value it is given.

const TwoTabs = (props: Omit<TabsProps, 'children'>) => (
  <Tabs {...props}>
    <Tabs.List>
      <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
      <Tabs.Trigger value="logs">Logs</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Panel value="overview">Overview panel</Tabs.Panel>
    <Tabs.Panel value="logs">Logs panel</Tabs.Panel>
  </Tabs>
);

export const DefaultValueOrControlled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <Wrap>
      <div className="space-y-6">
        <div role="group" aria-label="Uncontrolled">
          <TwoTabs defaultValue="logs" onChange={args.onChange} />
        </div>
        <div role="group" aria-label="Controlled">
          <TwoTabs value="overview" onChange={args.onChange} />
        </div>
      </div>
    </Wrap>
  ),
  play: async ({ args, canvas }) => {
    const own = within(canvas.getByRole('group', { name: 'Uncontrolled' }));
    await expect(own.getByRole('tab', { name: 'Logs' })).toHaveAttribute('aria-selected', 'true');
    await expect(own.getByRole('tabpanel')).toHaveTextContent('Logs panel');
    await userEvent.click(own.getByRole('tab', { name: 'Overview' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('overview');
    await expect(own.getByRole('tabpanel')).toHaveTextContent('Overview panel');

    const held = within(canvas.getByRole('group', { name: 'Controlled' }));
    await userEvent.click(held.getByRole('tab', { name: 'Logs' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('logs');
    await expect(held.getByRole('tabpanel')).toHaveTextContent('Overview panel');
  },
};

export const FocusShowsRingInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  render: () => {
    const [tab, setTab] = useState('overview');
    return (
      <Wrap>
        <Tabs value={tab} onChange={setTab}>
          <Tabs.List>
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="metrics">Metrics</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Panel value="overview">Overview content</Tabs.Panel>
        </Tabs>
      </Wrap>
    );
  },
  play: async ({ canvas }) => {
    await expectFocusRing(canvas.getByRole('tab', { name: 'Overview' }), { inset: true });
  },
};

export const FocusShowsRingInLight: Story = {
  ...FocusShowsRingInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
};

// ── Disabled and folder tabs (#303) ──────────────────────────────────────────

// The computed value of a CSS color, read through a probe so both sides use the same serialization.
const colorOf = (value: string) => {
  const probe = document.createElement('span');
  probe.style.color = value;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
};

/** A disabled tab is the theme's muted text at full opacity, not the idle gray faded by half. */
export const DisabledTabIsMuted: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <KeyboardTabs />,
  play: async ({ canvas }) => {
    const disabled = canvas.getByRole('tab', { name: 'Soon' });
    await expect(disabled).toBeDisabled();
    await expect(getComputedStyle(disabled).color).toBe(colorOf('var(--color-text-muted)'));
    await expect(getComputedStyle(disabled).opacity).toBe('1');
    await expect(getComputedStyle(disabled).cursor).toBe('not-allowed');
    // It is no hover target: the idle tabs darken on hover, this one stays.
    await userEvent.hover(disabled);
    await expect(getComputedStyle(disabled).color).toBe(colorOf('var(--color-text-muted)'));
  },
};

const folderBorders = (canvas: ReturnType<typeof within>) => ({
  tab: getComputedStyle(canvas.getByRole('tab', { name: 'Images' })).borderTopColor,
  list: getComputedStyle(canvas.getByRole('tablist')).borderBottomColor,
  panel: getComputedStyle(canvas.getByRole('tabpanel')).borderLeftColor,
});

/** In dark, the outline of the tabs and the panel is one step above the theme's border. */
export const FolderOutlineIsStrongerInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  render: () => <FolderTrio />,
  play: async ({ canvas }) => {
    const strong = colorOf('var(--color-gray-600)');
    await expect(strong).not.toBe(colorOf('var(--color-border)'));
    await expect(folderBorders(canvas)).toEqual({ tab: strong, list: strong, panel: strong });
  },
};

/** In light, the folder keeps the theme's own border. */
export const FolderOutlineKeepsBorderInLight: Story = {
  ...FolderOutlineIsStrongerInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  play: async ({ canvas }) => {
    const plain = colorOf('var(--color-border)');
    await expect(folderBorders(canvas)).toEqual({ tab: plain, list: plain, panel: plain });
  },
};

// ── Narrow screens (#291) ────────────────────────────────────────────────────

const SECTIONS = ['Overview', 'Metrics', 'Logs', 'Alerts', 'Deployments', 'Settings', 'Billing'];

const ManyTabs = ({ variant }: { variant: 'underline' | 'folder' | 'pills' | 'raised' }) => {
  const [tab, setTab] = useState(SECTIONS[0]);
  return (
    <Wrap>
      <Tabs value={tab} onChange={setTab} variant={variant}>
        <Tabs.List>
          {SECTIONS.map((section) => (
            <Tabs.Trigger key={section} value={section}>
              {section}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Panel value={tab}>
          <p className="text-sm text-[var(--color-text-secondary)]">{tab} panel.</p>
        </Tabs.Panel>
      </Tabs>
    </Wrap>
  );
};

// The strip scrolls by itself, so the page does not; picking the last tab brings it into view.
const expectStripScrollsToActiveTab = async (
  canvas: Parameters<NonNullable<Story['play']>>[0]['canvas']
) => {
  expectNoHorizontalOverflow();
  const tablist = canvas.getByRole('tablist');
  const strip = tablist.parentElement!;
  await expect(getComputedStyle(strip).overflowX).toBe('auto');
  await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth);
  await expect(strip.scrollLeft).toBe(0);
  const last = canvas.getByRole('tab', { name: 'Billing' });
  await userEvent.click(last);
  // Right to left the strip begins on the right and scrolls to negative values.
  await waitFor(() => expect(Math.abs(strip.scrollLeft)).toBeGreaterThan(0));
  await waitFor(() => expect(endOffset(last, strip)).toBeGreaterThanOrEqual(-1));
  expectNoHorizontalOverflow();
};

const mobileScrollingTabs: Story = {
  globals: mobileViewport,
  render: () => <ManyTabs variant="underline" />,
};

export const MobileScrollingTabsChecks: Story = {
  ...mobileScrollingTabs,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => expectStripScrollsToActiveTab(canvas),
};

const mobileFolder: Story = {
  globals: mobileViewport,
  render: () => <ManyTabs variant="folder" />,
};

export const MobileFolderChecks: Story = {
  ...mobileFolder,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => expectStripScrollsToActiveTab(canvas),
};

const mobileVertical: Story = {
  globals: mobileViewport,
  render: () => {
    const [tab, setTab] = useState('account');
    return (
      <Wrap>
        <Tabs value={tab} onChange={setTab} orientation="vertical">
          <Tabs.List>
            <Tabs.Trigger value="account" icon={User}>
              Account
            </Tabs.Trigger>
            <Tabs.Trigger value="security" icon={KeyRound}>
              Security
            </Tabs.Trigger>
            <Tabs.Trigger value="notifications" icon={Bell}>
              Notifications
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Panel value="account">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Manage your username, profile picture and display name.
            </p>
          </Tabs.Panel>
          <Tabs.Panel value="security">
            <p className="text-sm text-[var(--color-text-secondary)]">Change your password.</p>
          </Tabs.Panel>
        </Tabs>
      </Wrap>
    );
  },
};

export const MobileVerticalChecks: Story = {
  ...mobileVertical,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    // Below `sm` a vertical list is a strip above the panel, and works as one.
    const tablist = canvas.getByRole('tablist');
    await expect(tablist).toHaveAttribute('aria-orientation', 'horizontal');
    await expect(tablist.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      canvas.getByRole('tabpanel').getBoundingClientRect().top
    );
    const account = canvas.getByRole('tab', { name: 'Account' });
    account.focus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('tab', { name: 'Security' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  },
};

export const StripWithNoSelectedTabIsReachable: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Tabs value="" onChange={() => {}}>
      <Tabs.List>
        <Tabs.Trigger value="off" disabled>
          Off
        </Tabs.Trigger>
        <Tabs.Trigger value="first">First</Tabs.Trigger>
        <Tabs.Trigger value="second">Second</Tabs.Trigger>
      </Tabs.List>
    </Tabs>
  ),
  play: async ({ canvas }) => {
    const first = canvas.getByRole('tab', { name: 'First' });
    const second = canvas.getByRole('tab', { name: 'Second' });
    // No tab is selected: the first enabled one is the strip's tab stop.
    await expect(canvas.queryAllByRole('tab', { selected: true })).toHaveLength(0);
    await expect(first).toHaveAttribute('tabindex', '0');
    await expect(second).toHaveAttribute('tabindex', '-1');
    await expect(canvas.getByRole('tab', { name: 'Off' })).toHaveAttribute('tabindex', '-1');
    await userEvent.tab();
    await expect(first).toHaveFocus();
  },
};

// ── Pills variant ────────────────────────────────────────────────────────────

const PillsDemo = ({
  orientation,
  badge,
  defaultTab = 'overview',
}: {
  orientation?: 'horizontal' | 'vertical';
  badge?: boolean;
  defaultTab?: string;
}) => {
  const [tab, setTab] = useState(defaultTab);
  return (
    <Tabs value={tab} onChange={setTab} orientation={orientation} variant="pills">
      <Tabs.List>
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="alerts" badge={badge ? '12' : undefined}>
          Alerts
        </Tabs.Trigger>
        <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
        <Tabs.Trigger value="audit" disabled>
          Audit
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="overview">
        <p className="text-sm text-[var(--color-text-secondary)]">overview-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="alerts">
        <p className="text-sm text-[var(--color-text-secondary)]">alerts-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="billing">
        <p className="text-sm text-[var(--color-text-secondary)]">billing-panel-content</p>
      </Tabs.Panel>
    </Tabs>
  );
};

/** Rounded triggers on a tinted track; the active one is filled with the accent. */
export const Pills: Story = {
  render: () => (
    <Wrap>
      <PillsDemo />
    </Wrap>
  ),
};

/** The count keeps its small pill: translucent dark on the active tab, so white text holds 4.5:1. */
export const PillsWithBadge: Story = {
  render: () => (
    <Wrap>
      <PillsDemo badge defaultTab="alerts" />
    </Wrap>
  ),
};

export const PillsWithBadgeChecks: Story = {
  ...PillsWithBadge,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    // The count is read with the tab's name.
    await expect(canvas.getByRole('tab', { name: 'Alerts 12' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  },
};

export const PillsVertical: Story = {
  render: () => {
    const [tab, setTab] = useState('notifications');
    return (
      <Wrap>
        <Tabs value={tab} onChange={setTab} orientation="vertical" variant="pills">
          <Tabs.List className="sm:w-44">
            <Tabs.Trigger value="profile" icon={User}>
              Profile
            </Tabs.Trigger>
            <Tabs.Trigger value="notifications" icon={Bell} badge="3">
              Notifications
            </Tabs.Trigger>
            <Tabs.Trigger value="security" icon={KeyRound}>
              Security
            </Tabs.Trigger>
            <Tabs.Trigger value="billing" disabled>
              Billing
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Panel value="notifications">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Pick which alerts reach you and through which channels.
            </p>
          </Tabs.Panel>
        </Tabs>
      </Wrap>
    );
  },
};

export const PillsDisabled: Story = {
  render: () => (
    <Wrap>
      <PillsDemo />
    </Wrap>
  ),
};

export const PillsDisabledChecks: Story = {
  ...PillsDisabled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const disabled = canvas.getByRole('tab', { name: 'Audit' });
    await expect(disabled).toBeDisabled();
    await expect(getComputedStyle(disabled).color).toBe(colorOf('var(--color-text-muted)'));
    await userEvent.click(disabled);
    await expect(disabled).toHaveAttribute('aria-selected', 'false');
  },
};

/** The track and the active pill: gray tint behind, the accent fill with white text. */
export const PillsActiveIsFilled: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <PillsDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const active = canvas.getByRole('tab', { name: 'Overview' });
    // The fill is the marker's, behind the active pill.
    await expect(getComputedStyle(indicatorOf(canvas.getByRole('tablist'))).backgroundColor).toBe(
      colorOf('var(--color-brand-500)')
    );
    await expect(getComputedStyle(active).color).toBe(colorOf('var(--color-white)'));
    const idle = canvas.getByRole('tab', { name: 'Billing' });
    await expect(getComputedStyle(idle).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(canvas.getByRole('tablist')).backgroundColor).not.toBe(
      'rgba(0, 0, 0, 0)'
    );
  },
};

/** Pills keep the Tabs keyboard model: arrows skip the disabled tab, wrap, Home and End jump. */
export const PillsArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <PillsDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const alerts = canvas.getByRole('tab', { name: 'Alerts' });
    const billing = canvas.getByRole('tab', { name: 'Billing' });
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(alerts).toHaveFocus();
    await expect(alerts).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('alerts-panel-content');
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(billing).toHaveFocus();
    // The disabled tab is skipped: the next stop wraps to the first.
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(overview).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(billing).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(overview).toHaveAttribute('aria-selected', 'true');
  },
};

export const PillsVerticalArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <PillsDemo orientation="vertical" />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('tab', { name: 'Alerts' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  },
};

/** The active pill sits on the accent, so its ring is the white one. */
export const PillsFocusRing: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  render: () => (
    <Wrap>
      <PillsDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    await expectFocusRing(canvas.getByRole('tab', { name: 'Overview' }), {
      token: '--color-white',
      inset: true,
    });
    // Arrow keys select on focus: the pill that takes the focus is the active one.
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expectFocusRing(canvas.getByRole('tab', { name: 'Alerts' }), {
      token: '--color-white',
      inset: true,
    });
  },
};

const mobilePills: Story = {
  globals: mobileViewport,
  render: () => <ManyTabs variant="pills" />,
};

export const MobilePillsChecks: Story = {
  ...mobilePills,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => expectStripScrollsToActiveTab(canvas),
};

// ── Raised variant (#402) ────────────────────────────────────────────────────

const RaisedDemo = ({
  orientation,
  badge,
  icons,
  tall,
  defaultTab = 'overview',
}: {
  orientation?: 'horizontal' | 'vertical';
  badge?: boolean;
  icons?: boolean;
  /** Panels taller than the list, to show the vertical track keeps the height of its tabs. */
  tall?: boolean;
  defaultTab?: string;
}) => {
  const [tab, setTab] = useState(defaultTab);
  const panelClass = tall ? 'h-72' : undefined;
  return (
    <Tabs value={tab} onChange={setTab} orientation={orientation} variant="raised">
      <Tabs.List className={orientation === 'vertical' ? 'sm:w-44' : undefined}>
        <Tabs.Trigger value="overview" icon={icons ? LayoutDashboard : undefined}>
          Overview
        </Tabs.Trigger>
        <Tabs.Trigger
          value="alerts"
          icon={icons ? Bell : undefined}
          badge={badge ? '12' : undefined}
        >
          Alerts
        </Tabs.Trigger>
        <Tabs.Trigger
          value="billing"
          icon={icons ? CreditCard : undefined}
          badge={badge ? '3' : undefined}
        >
          Billing
        </Tabs.Trigger>
        <Tabs.Trigger value="audit" icon={icons ? ScrollText : undefined} disabled>
          Audit
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="overview" className={panelClass}>
        <p className="text-sm text-[var(--color-text-secondary)]">overview-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="alerts" className={panelClass}>
        <p className="text-sm text-[var(--color-text-secondary)]">alerts-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="billing" className={panelClass}>
        <p className="text-sm text-[var(--color-text-secondary)]">billing-panel-content</p>
      </Tabs.Panel>
    </Tabs>
  );
};

/** A neutral gray track; the active tab is raised on it in white, with no accent in the bar. */
export const Raised: Story = {
  render: () => (
    <Wrap>
      <RaisedDemo />
    </Wrap>
  ),
};

export const RaisedWithIcons: Story = {
  render: () => (
    <Wrap>
      <RaisedDemo icons />
    </Wrap>
  ),
};

/** The counts stay neutral: a step darker than the track when idle, gray on the raised tab. */
export const RaisedWithBadge: Story = {
  render: () => (
    <Wrap>
      <RaisedDemo badge defaultTab="alerts" />
    </Wrap>
  ),
};

export const RaisedWithBadgeChecks: Story = {
  ...RaisedWithBadge,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const active = canvas.getByRole('tab', { name: 'Alerts 12' });
    const idle = canvas.getByRole('tab', { name: 'Billing 3' });
    await expect(active).toHaveAttribute('aria-selected', 'true');
    const activeCount = within(active).getByText('12');
    const idleCount = within(idle).getByText('3');
    // No accent tint in the bar.
    await expect(getComputedStyle(activeCount).backgroundColor).not.toBe(
      colorOf('var(--color-brand-100)')
    );
    // Each count stands out from what it sits on: the raised tab, the track.
    await expect(getComputedStyle(activeCount).backgroundColor).not.toBe(
      getComputedStyle(indicatorOf(canvas.getByRole('tablist'))).backgroundColor
    );
    await expect(getComputedStyle(idleCount).backgroundColor).not.toBe(
      getComputedStyle(canvas.getByRole('tablist')).backgroundColor
    );
  },
};

export const RaisedVertical: Story = {
  render: () => (
    <Wrap>
      <RaisedDemo orientation="vertical" icons badge defaultTab="alerts" />
    </Wrap>
  ),
};

export const RaisedDisabled: Story = {
  render: () => (
    <Wrap>
      <RaisedDemo />
    </Wrap>
  ),
};

export const RaisedDisabledChecks: Story = {
  ...RaisedDisabled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const disabled = canvas.getByRole('tab', { name: 'Audit' });
    await expect(disabled).toBeDisabled();
    await expect(getComputedStyle(disabled).color).toBe(colorOf('var(--color-text-muted)'));
    await expect(getComputedStyle(disabled).cursor).toBe('not-allowed');
    await userEvent.click(disabled);
    await expect(disabled).toHaveAttribute('aria-selected', 'false');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('overview-panel-content');
  },
};

/** The sizes the track and the tabs are drawn with, in either orientation. */
export const RaisedGeometry: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <RaisedDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole('tablist');
    const active = canvas.getByRole('tab', { name: 'Overview' });
    const idle = canvas.getByRole('tab', { name: 'Billing' });
    const track = getComputedStyle(tablist);
    // rounded-xl, p-1, gap-1; the tabs are rounded-lg, px-3 py-1.5, and the list's own width is
    // its tabs' (it does not stretch like the underline's).
    await expect(track.borderTopLeftRadius).toBe('12px');
    await expect(track.padding).toBe('4px');
    await expect(track.columnGap).toBe('4px');
    for (const tab of [active, idle]) {
      await expect(getComputedStyle(tab).borderTopLeftRadius).toBe('8px');
      await expect(getComputedStyle(tab).padding).toBe('6px 12px');
    }
    // The active tab is raised by color and shadow, not by size: no label moves when it changes.
    await expect(active.getBoundingClientRect().height).toBe(idle.getBoundingClientRect().height);
    await expect(active.getBoundingClientRect().top).toBe(idle.getBoundingClientRect().top);
    await expect(tablist.getBoundingClientRect().width).toBeLessThan(
      tablist.parentElement!.getBoundingClientRect().width
    );
    const tabs = canvas.getAllByRole('tab');
    const [first, last] = [tabs[0], tabs[tabs.length - 1]];
    const [from, to] = [first, last].map((tab) => tab.getBoundingClientRect());
    await expect(tablist.getBoundingClientRect().width).toBeCloseTo(
      Math.max(from.right, to.right) - Math.min(from.left, to.left) + 8,
      0
    );
  },
};

/** The vertical track is as tall as its tabs, not stretched to a taller panel. */
export const RaisedVerticalTrackHugsItsTabs: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <RaisedDemo orientation="vertical" tall />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const tablist = canvas.getByRole('tablist');
    const panel = canvas.getByRole('tabpanel');
    const tabs = canvas.getAllByRole('tab');
    const [first, last] = [tabs[0], tabs[tabs.length - 1]];
    await expect(panel.getBoundingClientRect().height).toBeGreaterThan(
      tablist.getBoundingClientRect().height
    );
    await expect(tablist.getBoundingClientRect().height).toBeCloseTo(
      last.getBoundingClientRect().bottom - first.getBoundingClientRect().top + 8,
      0
    );
    await expect(tablist.getBoundingClientRect().top).toBeCloseTo(
      panel.getBoundingClientRect().top,
      0
    );
    // The tabs fill the track's width, so the raised one is as wide as the others.
    await expect(first.getBoundingClientRect().width).toBeCloseTo(
      tablist.getBoundingClientRect().width - 8,
      0
    );
  },
};

const expectRaisedColors = async (
  canvas: ReturnType<typeof within>,
  tokens: { track: string; raised: string; text: string; idle: string }
) => {
  const active = canvas.getByRole('tab', { name: 'Overview' });
  const idle = canvas.getByRole('tab', { name: 'Billing' });
  await expect(getComputedStyle(canvas.getByRole('tablist')).backgroundColor).toBe(
    colorOf(`var(${tokens.track})`)
  );
  // The raised fill and its shadow are the marker's, behind the active tab.
  const raised = getComputedStyle(indicatorOf(canvas.getByRole('tablist')));
  await expect(raised.backgroundColor).toBe(colorOf(`var(${tokens.raised})`));
  await expect(getComputedStyle(active).color).toBe(colorOf(`var(${tokens.text})`));
  await expect(raised.boxShadow).not.toBe('none');
  await expect(getComputedStyle(idle).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  await expect(getComputedStyle(idle).color).toBe(colorOf(`var(${tokens.idle})`));
  await expect(getComputedStyle(idle).boxShadow).toBe('none');
  // No accent in the bar.
  await expect(raised.backgroundColor).not.toBe(colorOf('var(--color-brand-500)'));
  await expect(getComputedStyle(active).color).not.toBe(colorOf('var(--color-brand-600)'));
};

/** In dark, the active tab is a lighter gray than the track, with white text. */
export const RaisedActiveIsRaisedInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  render: () => (
    <Wrap>
      <RaisedDemo />
    </Wrap>
  ),
  play: async ({ canvas }) =>
    expectRaisedColors(canvas, {
      track: '--color-gray-800',
      raised: '--color-gray-700',
      text: '--color-white',
      idle: '--color-gray-400',
    }),
};

/** In light, the active tab is white on the gray-100 track, with gray-900 text. */
export const RaisedActiveIsRaisedInLight: Story = {
  ...RaisedActiveIsRaisedInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  play: async ({ canvas }) =>
    expectRaisedColors(canvas, {
      track: '--color-gray-100',
      raised: '--color-white',
      text: '--color-gray-900',
      idle: '--color-gray-600',
    }),
};

/** Raised keeps the Tabs keyboard model: arrows skip the disabled tab, wrap, Home and End jump. */
export const RaisedArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <RaisedDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const alerts = canvas.getByRole('tab', { name: 'Alerts' });
    const billing = canvas.getByRole('tab', { name: 'Billing' });
    await expect(canvas.getByRole('tablist')).toHaveAttribute('aria-orientation', 'horizontal');
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(alerts).toHaveFocus();
    await expect(alerts).toHaveAttribute('aria-selected', 'true');
    await expect(overview).toHaveAttribute('aria-selected', 'false');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('alerts-panel-content');
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(billing).toHaveFocus();
    // The disabled tab is skipped: the next stop wraps to the first.
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(overview).toHaveFocus();
    await userEvent.keyboard(`{${keyToStart()}}`);
    await expect(billing).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{End}');
    await expect(billing).toHaveAttribute('aria-selected', 'true');
  },
};

export const RaisedVerticalArrowKeysMoveSelection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <RaisedDemo orientation="vertical" />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('tab', { name: 'Alerts' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  },
};

export const RaisedTabAndPanelAreLinked: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <RaisedDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const panel = canvas.getByRole('tabpanel');
    await expect(overview).toHaveAttribute('aria-controls', panel.id);
    await expect(panel).toHaveAttribute('aria-labelledby', overview.id);
    // The link follows the selection.
    const alerts = canvas.getByRole('tab', { name: 'Alerts' });
    await userEvent.click(alerts);
    const next = canvas.getByRole('tabpanel');
    await expect(next).toHaveTextContent('alerts-panel-content');
    await expect(alerts).toHaveAttribute('aria-controls', next.id);
    await expect(next).toHaveAttribute('aria-labelledby', alerts.id);
    await expect(overview).not.toHaveAttribute('aria-controls');
  },
};

/** The ring is the usual brand one, inset: the raised tab is white or gray, not an accent fill. */
export const RaisedFocusRingInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  render: () => (
    <Wrap>
      <RaisedDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    await expectFocusRing(canvas.getByRole('tab', { name: 'Overview' }), { inset: true });
    // Arrow keys select on focus: the tab that takes the focus is the raised one.
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expectFocusRing(canvas.getByRole('tab', { name: 'Alerts' }), { inset: true });
  },
};

export const RaisedFocusRingInLight: Story = {
  ...RaisedFocusRingInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
};

const mobileRaised: Story = {
  globals: mobileViewport,
  render: () => <ManyTabs variant="raised" />,
};

export const MobileRaisedChecks: Story = {
  ...mobileRaised,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => expectStripScrollsToActiveTab(canvas),
};

// ── Right to left ───────────────────────────────────────────────────────────

const Trio = ({ orientation, variant }: Pick<TabsProps, 'orientation' | 'variant'>) => (
  <Tabs defaultValue="one" orientation={orientation} variant={variant}>
    <Tabs.List>
      <Tabs.Trigger value="one">One</Tabs.Trigger>
      <Tabs.Trigger value="two">Two</Tabs.Trigger>
      <Tabs.Trigger value="three">Three</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Panel value="one">First</Tabs.Panel>
    <Tabs.Panel value="two">Second</Tabs.Panel>
    <Tabs.Panel value="three">Third</Tabs.Panel>
  </Tabs>
);

/** ArrowRight goes toward the end of the line: the next tab in left to right, the previous in right to left. */
export const ArrowKeysFollowTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <Trio />),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const tabs = within(directionBox(canvasElement, dir)).getAllByRole('tab');
      tabs[0]!.focus();
      // Physical keys on purpose: they are what the user presses.
      await userEvent.keyboard('{ArrowRight}');
      await expect(tabs[dir === 'ltr' ? 1 : 2], `${dir}: ArrowRight`).toHaveFocus();
      await expect(tabs[dir === 'ltr' ? 1 : 2]).toHaveAttribute('aria-selected', 'true');
      await userEvent.keyboard('{ArrowLeft}');
      await expect(tabs[0], `${dir}: ArrowLeft`).toHaveFocus();
    }
  },
};

/** The edge fade follows the scroll position: toward the end, a gradient that starts at the start edge. */
export const ScrollFadeFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="w-64">
        <Tabs defaultValue={SECTIONS[0]}>
          <Tabs.List>
            {SECTIONS.map((section) => (
              <Tabs.Trigger key={section} value={section}>
                {section}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs>
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const strip = within(directionBox(canvasElement, dir)).getByRole('tablist').parentElement!;
      await waitFor(() => expect(getComputedStyle(strip).maskImage).not.toBe('none'));
      // At the start only the end fades; the gradient runs from the start edge.
      await expect(getComputedStyle(strip).maskImage, dir).toMatch(
        new RegExp(`^linear-gradient\\(to ${dir === 'rtl' ? 'left' : 'right'}, rgb\\(0, 0, 0\\)`)
      );
    }
  },
};

/** A vertical list sits at the start of the line and draws its edge on the end side. */
export const VerticalListSitsAtTheStart: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="w-[34rem]">
        <Trio orientation="vertical" variant="folder" />
      </div>
    )),
  play: async ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => within(box).getByRole('tablist'));
    for (const dir of ['ltr', 'rtl'] as const) {
      const list = within(directionBox(canvasElement, dir)).getByRole('tablist');
      await expect(list).toHaveAttribute('aria-orientation', 'vertical');
      const style = getComputedStyle(list);
      await expect(style.borderInlineEndWidth, `${dir}: end edge`).toBe('1px');
      await expect(style.borderInlineStartWidth, `${dir}: start edge`).toBe('0px');
      // Physically: the right edge in left to right, the left one in right to left.
      await expect(dir === 'ltr' ? style.borderRightWidth : style.borderLeftWidth).toBe('1px');
    }
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

// The line or the fill of the active tab is one marker that slides from tab to tab.
const MARKED_VARIANTS = [
  ['underline', 'horizontal'],
  ['underline', 'vertical'],
  ['pills', 'horizontal'],
  ['pills', 'vertical'],
  ['raised', 'horizontal'],
  ['raised', 'vertical'],
] as const;

const MarkedTabs = () => (
  <Wrap>
    <div className="space-y-8">
      {MARKED_VARIANTS.map(([variant, orientation]) => (
        <div key={`${variant}-${orientation}`} data-testid={`${variant}-${orientation}`}>
          <Trio variant={variant} orientation={orientation} />
        </div>
      ))}
    </div>
  </Wrap>
);

/**
 * The underline, and the fill of a pill, slide from one tab to the other in 200 ms, easing in and
 * out; with the reduced setting they move at once. Click a tab, or use the arrow keys.
 */
export const MarkerSlidesFromTabToTab: Story = {
  parameters: { settleMotion: false },
  render: () => <MarkedTabs />,
};

// Whether the marker sits where the tab is, along the axes it follows.
const sitsOn = (marker: HTMLElement, tab: HTMLElement, axes: 'inline' | 'block' | 'both') => {
  const gap = indicatorGap(marker, tab);
  if (axes !== 'block') {
    expect(gap.start, 'start along the line').toBeLessThan(0.6);
    expect(gap.inline, 'size along the line').toBeLessThan(0.6);
  }
  if (axes !== 'inline') {
    expect(gap.blockStart, 'start across the line').toBeLessThan(0.6);
    expect(gap.block, 'size across the line').toBeLessThan(0.6);
  }
};

// The line of the `underline` variant is 2px on the edge of its tab that faces the panel: under it
// in a row, at the end of it in a column, flush with the tab's own border, as the border sat.
const underlinesTheEdge = (
  marker: HTMLElement,
  tab: HTMLElement,
  orientation: 'horizontal' | 'vertical'
) => {
  const line = marker.getBoundingClientRect();
  const box = tab.getBoundingClientRect();
  if (orientation === 'horizontal') {
    expect(line.height, 'thickness').toBe(2);
    expect(line.bottom, 'on the bottom edge').toBeCloseTo(box.bottom, 0);
  } else {
    expect(line.width, 'thickness').toBe(2);
    // The end edge of the tab: the right one in left to right, the left one in right to left.
    const rtl = getComputedStyle(marker).direction === 'rtl';
    expect(rtl ? line.left : line.right, 'on the end edge').toBeCloseTo(
      rtl ? box.left : box.right,
      0
    );
  }
};

/**
 * After a change, whichever way it goes, the marker has the offset and the size of the active tab
 * along the line (and across it for a fill); at rest it is the tab's own box.
 */
export const MarkerSitsOnTheActiveTab: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <MarkedTabs />,
  play: async ({ canvas }) => {
    for (const [variant, orientation] of MARKED_VARIANTS) {
      const list = within(canvas.getByTestId(`${variant}-${orientation}`)).getByRole('tablist');
      const axes =
        variant !== 'underline' ? 'both' : orientation === 'vertical' ? 'block' : 'inline';
      const tab = (name: string) => within(list).getByRole('tab', { name });
      const marker = indicatorOf(list);
      await waitFor(() => sitsOn(marker, tab('One'), axes));
      if (variant === 'underline') underlinesTheEdge(marker, tab('One'), orientation);
      // Forward, to the last, then back: both ways.
      for (const name of ['Two', 'Three', 'One', 'Three', 'Two']) {
        await userEvent.click(tab(name));
        await waitFor(() => sitsOn(marker, tab(name), axes));
      }
    }
  },
};

/** The marker is placed from the start of the line: in right to left it measures from the right. */
export const MarkerFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="w-72">
        <div data-axes="both">
          <Trio variant="pills" />
        </div>
        <div data-axes="inline" className="mt-6">
          <Trio variant="underline" />
        </div>
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      for (const holder of directionBox(canvasElement, dir).querySelectorAll<HTMLElement>(
        '[data-axes]'
      )) {
        const axes = holder.dataset.axes as 'inline' | 'both';
        const list = within(holder).getByRole('tablist');
        const marker = indicatorOf(list);
        for (const name of ['One', 'Three', 'Two']) {
          await userEvent.click(within(list).getByRole('tab', { name }));
          await waitFor(() => sitsOn(marker, within(list).getByRole('tab', { name }), axes));
        }
      }
    }
  },
};

/**
 * A resize of the tabs moves the marker with them: a larger text size makes every tab wider, and
 * the marker keeps the active one, with no slide to catch up.
 */
export const MarkerFollowsAResize: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <MarkedTabs />,
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const was = root.getAttribute('data-text-size');
    try {
      const list = within(canvas.getByTestId('pills-horizontal')).getByRole('tablist');
      await userEvent.click(within(list).getByRole('tab', { name: 'Two' }));
      await waitFor(() => expect(isSliding(list)).toBe(false));
      const marker = indicatorOf(list);
      const before = marker.getBoundingClientRect().width;
      root.setAttribute('data-text-size', 'xl');
      await waitFor(() => expect(marker.getBoundingClientRect().width).toBeGreaterThan(before));
      await waitFor(() => sitsOn(marker, within(list).getByRole('tab', { name: 'Two' }), 'both'));
      // A re-measure is not a slide: nothing moves over 200 ms.
      await expect(isSliding(list)).toBe(false);
    } finally {
      if (was === null) root.removeAttribute('data-text-size');
      else root.setAttribute('data-text-size', was);
    }
  },
};

/**
 * No transition on the first paint: the marker is where the active tab is when the tabs appear. A
 * click then starts the slide, over the base duration of the theme.
 */
export const MarkerDoesNotSlideInOnFirstPaint: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <MarkedTabs />,
  play: async ({ canvas }) => {
    const list = within(canvas.getByTestId('pills-horizontal')).getByRole('tablist');
    const marker = indicatorOf(list);
    await expect(isSliding(list)).toBe(false);
    sitsOn(marker, within(list).getByRole('tab', { name: 'One' }), 'both');
    // Nothing to slide with until the active tab changes.
    await expect(transitionMs(marker)).toBe(0);

    await userEvent.click(within(list).getByRole('tab', { name: 'Three' }));
    await expect(isSliding(list)).toBe(true);
    await expect(transitionMs(marker)).toBe(tokenMs('--cosmos-motion-base'));
    await waitFor(() => expect(isSliding(list)).toBe(false), { timeout: 2000 });
    sitsOn(marker, within(list).getByRole('tab', { name: 'Three' }), 'both');
  },
};

/** With the reduced setting the marker jumps: no transition runs, and it is already there. */
export const MarkerJumpsUnderReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  render: () => <MarkedTabs />,
  play: async ({ canvas }) => {
    const list = within(canvas.getByTestId('pills-horizontal')).getByRole('tablist');
    const marker = indicatorOf(list);
    await userEvent.click(within(list).getByRole('tab', { name: 'Three' }));
    await expect(isSliding(list)).toBe(false);
    await expect(transitionMs(marker)).toBe(0);
    sitsOn(marker, within(list).getByRole('tab', { name: 'Three' }), 'both');
  },
};

/** `folder` joins its active tab to the panel: no marker, the tab keeps its own look. */
export const FolderHasNoMarker: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Trio variant="folder" />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tablist').querySelector('[data-slot="indicator"]')).toBeNull();
  },
};

/** The marker is decoration: assistive technology reads the tabs as before, and it takes no clicks. */
export const MarkerIsDecoration: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Trio variant="pills" />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('tablist');
    const marker = indicatorOf(list);
    await expect(marker).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(marker).pointerEvents).toBe('none');
    await expect(within(list).getAllByRole('tab')).toHaveLength(3);
  },
};

// ── Unsaved changes ──────────────────────────────────────────────────────────

const DirtyDemo = ({ variant }: { variant?: TabsProps['variant'] }) => {
  const [tab, setTab] = useState('general');
  return (
    <Tabs value={tab} onChange={setTab} variant={variant}>
      <Tabs.List>
        <Tabs.Trigger value="general" icon={SettingsIcon} dirty>
          General
        </Tabs.Trigger>
        <Tabs.Trigger value="notifications" icon={Bell} badge="3" dirty>
          Notifications
        </Tabs.Trigger>
        <Tabs.Trigger value="billing" icon={CreditCard}>
          Billing
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="general">
        <p className="text-sm text-[var(--color-text-secondary)]">general-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="notifications">
        <p className="text-sm text-[var(--color-text-secondary)]">notifications-panel-content</p>
      </Tabs.Panel>
      <Tabs.Panel value="billing">
        <p className="text-sm text-[var(--color-text-secondary)]">billing-panel-content</p>
      </Tabs.Panel>
    </Tabs>
  );
};

/**
 * `dirty` marks a tab whose form holds unsaved changes: a dot in the warning colour after its
 * text, next to its icon and its count, and `Unsaved changes` in its name.
 */
export const DirtyTabs: Story = {
  render: () => (
    <Wrap>
      <div className="flex flex-col gap-8">
        <DirtyDemo />
        <DirtyDemo variant="pills" />
        <DirtyDemo variant="raised" />
      </div>
    </Wrap>
  ),
};

export const DirtyTabsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <DirtyDemo />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    // The label is read with the tab's name, after the text and before the count.
    const general = canvas.getByRole('tab', { name: 'General Unsaved changes' });
    await expect(
      canvas.getByRole('tab', { name: 'Notifications Unsaved changes 3' })
    ).toBeVisible();
    // A clean tab has neither the dot nor the label.
    const billing = canvas.getByRole('tab', { name: 'Billing' });
    await expect(billing.querySelector('[data-tab-dirty]')).toBeNull();
    // The dot is decoration, drawn in the warning colour.
    const dot = general.querySelector<HTMLElement>('[data-tab-dirty]')!;
    await expect(dot).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(dot).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    await expect(dot.getBoundingClientRect().width).toBe(8);
  },
};

export const DirtyLabelTranslates: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Tabs defaultValue="general" labels={{ dirty: 'Modifié' }}>
      <Tabs.List>
        <Tabs.Trigger value="general" dirty>
          General
        </Tabs.Trigger>
      </Tabs.List>
    </Tabs>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tab', { name: 'General Modifié' })).toBeVisible();
  },
};

// ── Links ────────────────────────────────────────────────────────────────────

const HOST_SECTIONS = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'probes', label: 'Probes', icon: Bell, badge: '1/9' },
  { value: 'metrics', label: 'Metrics', icon: FileText },
  { value: 'jobs', label: 'Jobs', icon: Archive, badge: 3 },
  { value: 'logs', label: 'Logs', icon: ScrollText },
  { value: 'settings', label: 'Settings', icon: SettingsIcon },
];

/**
 * A router in a few lines: the links of the components come through it, and it keeps the current
 * address instead of loading a page. `redraw` draws the links again on every page, as a router that
 * keys them by route would, which drops the focus.
 */
const HostSectionLinks = ({
  label,
  redraw = false,
  onVisit,
}: {
  label?: string;
  redraw?: boolean;
  onVisit?: (href: string) => void;
}) => {
  const [path, setPath] = useState('/hosts/c042/overview');
  const section = path.split('/').pop()!;
  const RouterLink = useMemo(
    () =>
      function RouterLink({ href, onClick, ...props }: LinkComponentProps) {
        return (
          <a
            {...props}
            href={href}
            onClick={(event) => {
              onClick?.(event);
              event.preventDefault();
              onVisit?.(href);
              setPath(href);
            }}
          />
        );
      },
    [onVisit]
  );
  return (
    <LinkProvider component={RouterLink}>
      <Tabs value={section}>
        <Tabs.List aria-label={label}>
          {HOST_SECTIONS.map((s) => (
            <Tabs.Trigger
              key={redraw ? `${s.value}-${path}` : s.value}
              value={s.value}
              href={`/hosts/c042/${s.value}`}
              icon={s.icon}
              badge={s.badge}
            >
              {s.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs>
      <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
        Page: <code>{path}</code>
      </p>
    </LinkProvider>
  );
};

/**
 * Tabs that are pages of their own: each trigger takes an `href`, and the list becomes a `nav` of
 * links drawn through the app's `LinkProvider`. The `Tabs`' `value` is the current page, read from
 * the router; there are no panels, the page is the panel.
 */
export const Links: Story = {
  render: () => (
    <Wrap>
      <HostSectionLinks label="Host sections" />
    </Wrap>
  ),
};

const visitSpy = fn();

export const LinksChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <HostSectionLinks label="Host sections" onVisit={visitSpy} />
      <div className="mt-4">
        <HostSectionLinks />
      </div>
    </Wrap>
  ),
  play: async ({ canvas }) => {
    visitSpy.mockClear();
    await expect(canvas.queryByRole('tablist')).toBeNull();
    await expect(canvas.queryByRole('tab')).toBeNull();
    const nav = canvas.getByRole('navigation', { name: 'Host sections' });
    // A list with no name takes the `navigation` label.
    await expect(canvas.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    const links = within(nav).getAllByRole('link');
    await expect(links).toHaveLength(HOST_SECTIONS.length);
    await expect(links[0]).toHaveAttribute('aria-current', 'page');
    await expect(links[0]).toHaveAttribute('href', '/hosts/c042/overview');
    await expect(links.filter((l) => l.hasAttribute('aria-current'))).toHaveLength(1);
    // Every link is in the tab order, in the order it is drawn.
    links[0].focus();
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
    // Through the router: the new page is current, the focus stays on its link.
    await userEvent.click(within(nav).getByRole('link', { name: /Jobs/ }));
    await expect(visitSpy).toHaveBeenCalledWith('/hosts/c042/jobs');
    const jobs = within(nav).getByRole('link', { name: /Jobs/ });
    await waitFor(() => expect(jobs).toHaveAttribute('aria-current', 'page'));
    await expect(links[0]).not.toHaveAttribute('aria-current');
    await expect(jobs).toHaveFocus();
    // The marker slides under the current link.
    await waitFor(() => {
      const gap = indicatorGap(indicatorOf(nav), jobs);
      expect(gap.start).toBeLessThanOrEqual(1);
      expect(gap.inline).toBeLessThanOrEqual(1);
    });
    // The arrow keys belong to the page, not to the row.
    await userEvent.keyboard('{ArrowRight}');
    await expect(jobs).toHaveFocus();
  },
};

/** A router that draws the links again on a change of page: the focus goes to the new current link. */
export const LinksFocusFollowsThePageChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <HostSectionLinks label="Host sections" redraw />
    </Wrap>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Host sections' });
    within(nav).getByRole('link', { name: 'Logs' }).focus();
    await userEvent.keyboard('{Enter}');
    const logs = await waitFor(() => {
      const link = within(nav).getByRole('link', { name: 'Logs' });
      expect(link).toHaveAttribute('aria-current', 'page');
      return link;
    });
    await waitFor(() => expect(logs).toHaveFocus());
  },
};

/** On a phone the row of links scrolls inside itself, the page does not. */
export const MobileLinksChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <HostSectionLinks label="Host sections" />,
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const nav = canvas.getByRole('navigation', { name: 'Host sections' });
    const strip = nav.firstElementChild as HTMLElement;
    await expect(getComputedStyle(strip).overflowX).toBe('auto');
    await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth);
    const last = within(nav).getByRole('link', { name: 'Settings' });
    await userEvent.click(last);
    await waitFor(() => expect(Math.abs(strip.scrollLeft)).toBeGreaterThan(0));
    await waitFor(() => expect(endOffset(last, strip)).toBeGreaterThanOrEqual(-1));
    expectNoHorizontalOverflow();
  },
};

/**
 * The count of an idle tab on the page (`underline`, `folder`) holds 4.5:1 in the light theme,
 * where gray-500 on its gray-100 pill fell to 4.39:1.
 */
export const IdleCountHoldsContrastInLight: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  render: () => (
    <Wrap>
      {(['underline', 'folder'] as const).map((variant) => (
        <Tabs key={variant} defaultValue="all" variant={variant} className="mb-6">
          <Tabs.List aria-label={`Notices, ${variant}`}>
            <Tabs.Trigger value="all" badge={12}>
              All
            </Tabs.Trigger>
            <Tabs.Trigger value="unread" badge={3}>
              Unread
            </Tabs.Trigger>
          </Tabs.List>
        </Tabs>
      ))}
    </Wrap>
  ),
  play: ({ canvas }) => {
    for (const tab of canvas.getAllByRole('tab', { name: /Unread/ })) {
      expectTextContrast(within(tab).getByText('3'));
    }
  },
};

/**
 * In the dark themes, the pill of an idle count shows on the page and on a panel, where gray-800
 * melted into both (1.19:1 on the panel in dark, 1.09:1 in deep blue). Its text holds 4.5:1.
 */
export const IdleCountStandsOutInDark: Story = {
  ...IdleCountHoldsContrastInLight,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  play: ({ canvas }) => {
    for (const tab of canvas.getAllByRole('tab', { name: /Unread/ })) {
      const count = within(tab).getByText('3');
      // The number sits in a `<bdi>`: the pill is the span around it.
      const pill = getComputedStyle(count.parentElement as HTMLElement).backgroundColor;
      expectTextContrast(count);
      for (const surface of ['--color-bg-base', '--color-bg-panel']) {
        expectColorContrast(pill, colorOf(`var(${surface})`), 1.5);
      }
    }
  },
};

export const IdleCountStandsOutInDeepBlue: Story = {
  ...IdleCountStandsOutInDark,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'deep-blue' },
};

const changeSpy = fn();

// A router link that keeps every click on the page, so the story sees what the tabs did.
const InertLink = ({ onClick, ...props }: LinkComponentProps) => (
  <a
    {...props}
    onClick={(event) => {
      onClick?.(event);
      event.preventDefault();
    }}
  />
);

/**
 * A click that opens the link elsewhere (with a modifier key, or a middle click) leaves the current
 * page alone: only a plain click calls `onChange`.
 */
export const LinksModifiedClickChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LinkProvider component={InertLink}>
      <Tabs defaultValue="overview" onChange={changeSpy}>
        <Tabs.List aria-label="Host sections">
          <Tabs.Trigger value="overview" href="/overview">
            Overview
          </Tabs.Trigger>
          <Tabs.Trigger value="jobs" href="/jobs">
            Jobs
          </Tabs.Trigger>
        </Tabs.List>
      </Tabs>
    </LinkProvider>
  ),
  play: async ({ canvas }) => {
    changeSpy.mockClear();
    const jobs = canvas.getByRole('link', { name: 'Jobs' });
    fireEvent.click(jobs, { ctrlKey: true });
    fireEvent.click(jobs, { metaKey: true });
    fireEvent.click(jobs, { shiftKey: true });
    fireEvent.click(jobs, { button: 1 });
    await expect(changeSpy).not.toHaveBeenCalled();
    await expect(jobs).not.toHaveAttribute('aria-current');
    await userEvent.click(jobs);
    await expect(changeSpy).toHaveBeenCalledWith('jobs');
    await expect(jobs).toHaveAttribute('aria-current', 'page');
  },
};

/** A vertical row of links runs the full height of the content beside it, as a tablist does. */
export const VerticalLinksChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { viewport: { value: 'laptop', isRotated: false } },
  render: () => (
    <LinkProvider component={InertLink}>
      <Tabs defaultValue="account" orientation="vertical">
        <Tabs.List aria-label="Settings sections">
          <Tabs.Trigger value="account" href="/account">
            Account
          </Tabs.Trigger>
          <Tabs.Trigger value="billing" href="/billing">
            Billing
          </Tabs.Trigger>
        </Tabs.List>
        <div className="h-80" data-testid="page">
          The page
        </div>
      </Tabs>
    </LinkProvider>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('link', { name: 'Account' }).parentElement!;
    const page = canvas.getByTestId('page');
    await expect(list.getBoundingClientRect().height).toBeCloseTo(
      page.getBoundingClientRect().height,
      0
    );
  },
};

// ── The active tab on the first paint ────────────────────────────────────────

/** Opened on `section`, below a screen of content and inside a box that scrolls too. */
const OpenedOn = ({ section, dir }: { section: string; dir?: 'rtl' }) => (
  <div dir={dir} data-testid="scroller" className="h-[150vh] overflow-y-auto">
    <div className="h-[200vh]" />
    <Tabs defaultValue={section}>
      <Tabs.List>
        {SECTIONS.map((name) => (
          <Tabs.Trigger key={name} value={name}>
            {name}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs>
  </div>
);

// Only the strip has moved: the tab is inside it, and neither the page nor the box around it has
// scrolled down to it.
const expectOpenedInView = async (
  canvas: Parameters<NonNullable<Story['play']>>[0]['canvas'],
  active: HTMLElement
) => {
  const strip = active.closest<HTMLElement>('[role="tablist"]')!.parentElement!;
  await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth);
  await expect(startOffset(active, strip)).toBeGreaterThanOrEqual(-1);
  await expect(endOffset(active, strip)).toBeGreaterThanOrEqual(-1);
  await expect(window.scrollY).toBe(0);
  await expect(canvas.getByTestId('scroller').scrollTop).toBe(0);
  return strip;
};

const fadedEdges = (strip: HTMLElement) => {
  const mask = strip.style.maskImage;
  return {
    start: /^linear-gradient\(to (right|left), (transparent|rgba\(0, 0, 0, 0\))/.test(mask),
    end: /(transparent|rgba\(0, 0, 0, 0\))\)$/.test(mask),
  };
};

export const OpensOnTheLastTabChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <OpenedOn section="Billing" />,
  play: async ({ canvas }) => {
    const strip = await expectOpenedInView(canvas, canvas.getByRole('tab', { name: 'Billing' }));
    await waitFor(() => expect(fadedEdges(strip)).toEqual({ start: true, end: false }));
  },
};

/** A tab in the middle of the row is not left under the fade of an edge. */
export const OpensOnAMiddleTabClearOfTheFadeChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <OpenedOn section="Alerts" />,
  play: async ({ canvas }) => {
    const tab = canvas.getByRole('tab', { name: 'Alerts' });
    const strip = await expectOpenedInView(canvas, tab);
    await expect(startOffset(tab, strip)).toBeGreaterThanOrEqual(23);
    await expect(endOffset(tab, strip)).toBeGreaterThanOrEqual(23);
  },
};

export const OpensOnTheFirstTabUnmovedChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <OpenedOn section="Overview" />,
  play: async ({ canvas }) => {
    const tab = canvas.getByRole('tab', { name: 'Overview' });
    const strip = await expectOpenedInView(canvas, tab);
    await expect(strip.scrollLeft).toBe(0);
  },
};

export const OpensOnTheLastTabRightToLeftChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <OpenedOn section="Billing" dir="rtl" />,
  play: async ({ canvas }) => {
    const strip = await expectOpenedInView(canvas, canvas.getByRole('tab', { name: 'Billing' }));
    await waitFor(() => expect(fadedEdges(strip)).toEqual({ start: true, end: false }));
  },
};

export const OpensOnTheLastLinkChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <div data-testid="scroller" className="h-[150vh] overflow-y-auto">
      <div className="h-[200vh]" />
      <LinkProvider component={InertLink}>
        <Tabs value="Billing">
          <Tabs.List>
            {SECTIONS.map((name) => (
              <Tabs.Trigger key={name} value={name} href={`/${name.toLowerCase()}`}>
                {name}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs>
      </LinkProvider>
    </div>
  ),
  play: async ({ canvas }) => {
    const last = canvas.getByRole('link', { name: 'Billing' });
    const strip = canvas.getByRole('navigation').firstElementChild as HTMLElement;
    await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth);
    await expect(startOffset(last, strip)).toBeGreaterThanOrEqual(-1);
    await expect(endOffset(last, strip)).toBeGreaterThanOrEqual(-1);
    await expect(window.scrollY).toBe(0);
    await expect(canvas.getByTestId('scroller').scrollTop).toBe(0);
  },
};

// A resize is told to its observers before the next paint: two frames on, it has been handled.
const afterResize = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/** The tabs widen after the first paint, as under a web font that loads or a larger text size. */
export const StaysInViewWhenTheTabsWidenChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <OpenedOn section="Billing" />,
  play: async ({ canvas }) => {
    const tab = canvas.getByRole('tab', { name: 'Billing' });
    const strip = await expectOpenedInView(canvas, tab);
    await afterResize();
    strip.style.letterSpacing = '0.2em';
    await waitFor(() => expect(endOffset(tab, strip)).toBeGreaterThanOrEqual(-1));
    // A strip wide enough for every tab has nothing to scroll: narrow again, the tab is back.
    const scroller = canvas.getByTestId('scroller');
    scroller.style.width = '100rem';
    await waitFor(() => expect(strip.scrollLeft).toBe(0));
    await afterResize();
    scroller.style.width = '';
    await waitFor(() => expect(endOffset(tab, strip)).toBeGreaterThanOrEqual(-1));
    await expect(window.scrollY).toBe(0);
    await expect(scroller.scrollTop).toBe(0);
  },
};

/** A strip the reader has scrolled is left where it is when the tabs change size. */
export const LeavesAScrolledStripAloneChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <OpenedOn section="Billing" />,
  play: async ({ canvas }) => {
    const strip = await expectOpenedInView(canvas, canvas.getByRole('tab', { name: 'Billing' }));
    await afterResize();
    strip.scrollLeft = 0;
    strip.style.letterSpacing = '0.2em';
    await afterResize();
    await expect(strip.scrollLeft).toBe(0);
  },
};
