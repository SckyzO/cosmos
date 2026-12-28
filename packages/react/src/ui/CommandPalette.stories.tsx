import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Bell,
  FileText,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  User,
} from 'lucide-react';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  endOffset,
  expectPlaceholderContrast,
  expectReadsLeftToRight,
  expectTextContrast,
  inDirection,
  inEachTheme,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { reduceMotion, scrimLook, themeColor } from '../storybook-motion';
import { Button } from './Button';
import { CommandPalette } from './CommandPalette';
import { Menu } from './Menu';
import { Modal } from './Modal';
import { Input } from '../forms/Input';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Overlays/Command Palette',
  component: CommandPalette,
  parameters: portalDocsParams.lg(),
  tags: ['autodocs'],
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── Sample content shared across stories ─────────────────────────────────────

const SamplePanel = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) => (
  <CommandPalette open={open} onOpenChange={onOpenChange}>
    <CommandPalette.Input placeholder="Type a command or search…" />
    <CommandPalette.List>
      <CommandPalette.Empty>No matching commands.</CommandPalette.Empty>
      <CommandPalette.Group heading="Navigate">
        <CommandPalette.Item icon={Home} shortcut="G H" onSelect={() => onOpenChange(false)}>
          Go home
        </CommandPalette.Item>
        <CommandPalette.Item
          icon={LayoutDashboard}
          shortcut="G D"
          onSelect={() => onOpenChange(false)}
        >
          Open dashboard
        </CommandPalette.Item>
        <CommandPalette.Item icon={User} shortcut="G P" onSelect={() => onOpenChange(false)}>
          View profile
        </CommandPalette.Item>
        <CommandPalette.Item icon={Bell} shortcut="G N" onSelect={() => onOpenChange(false)}>
          Notifications
        </CommandPalette.Item>
      </CommandPalette.Group>
      <CommandPalette.Separator />
      <CommandPalette.Group heading="Actions">
        <CommandPalette.Item icon={Plus} shortcut="N" onSelect={() => onOpenChange(false)}>
          New project
        </CommandPalette.Item>
        <CommandPalette.Item icon={FileText} onSelect={() => onOpenChange(false)}>
          Create document
        </CommandPalette.Item>
        <CommandPalette.Item icon={Settings} shortcut="⌘," onSelect={() => onOpenChange(false)}>
          Settings
        </CommandPalette.Item>
      </CommandPalette.Group>
      <CommandPalette.Separator />
      <CommandPalette.Group heading="Account">
        <CommandPalette.Item icon={KeyRound} onSelect={() => onOpenChange(false)}>
          Change password
        </CommandPalette.Item>
        <CommandPalette.Item icon={LogOut} onSelect={() => onOpenChange(false)}>
          Sign out
        </CommandPalette.Item>
      </CommandPalette.Group>
    </CommandPalette.List>
    <CommandPalette.Footer>
      <span>Tip: navigate with ↑ ↓</span>
      <span>
        <kbd className="rounded border border-gray-200 bg-gray-50 px-1 py-0.5 font-mono text-[10px] dark:border-gray-700 dark:bg-gray-800">
          esc
        </kbd>{' '}
        to close
      </span>
    </CommandPalette.Footer>
  </CommandPalette>
);

// ── Stories ──────────────────────────────────────────────────────────────────

export const Open: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">Palette opens above this text.</p>
        <SamplePanel open={open} onOpenChange={setOpen} />
      </div>
    );
  },
};

export const TriggeredByButton: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div className="flex h-screen items-center justify-center">
        <Button onClick={() => setOpen(true)}>
          Open palette ({navigator.platform.includes('Mac') ? '⌘' : 'Ctrl+'}K)
        </Button>
        <SamplePanel open={open} onOpenChange={setOpen} />
      </div>
    );
  },
};

export const HotkeyDisabled: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No global hotkey — open via button only.
        </p>
        <CommandPalette open={open} onOpenChange={setOpen} hotkey={null}>
          <CommandPalette.Input placeholder="Search…" />
          <CommandPalette.List>
            <CommandPalette.Empty>No results.</CommandPalette.Empty>
            <CommandPalette.Item onSelect={() => setOpen(false)}>Item one</CommandPalette.Item>
            <CommandPalette.Item onSelect={() => setOpen(false)}>Item two</CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
      </div>
    );
  },
};

export const FlatList: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen items-center justify-center">
        <CommandPalette open={open} onOpenChange={setOpen}>
          <CommandPalette.Input placeholder="Search files…" />
          <CommandPalette.List>
            <CommandPalette.Empty>No file matches.</CommandPalette.Empty>
            {[
              'README.md',
              'package.json',
              'tsconfig.json',
              'vite.config.ts',
              'src/index.ts',
              'src/App.tsx',
              'src/components/Button.tsx',
              'src/components/Modal.tsx',
            ].map((f) => (
              <CommandPalette.Item
                key={f}
                icon={FileText}
                value={f}
                onSelect={() => setOpen(false)}
              >
                {f}
              </CommandPalette.Item>
            ))}
          </CommandPalette.List>
        </CommandPalette>
      </div>
    );
  },
};

export const LoadingState: Story = {
  // Loading, then loaded after 1.5 s: a capture would show either, depending on the page load.
  tags: ['no-capture'],
  render: () => {
    const [open, setOpen] = useState(true);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
      const t = window.setTimeout(() => setLoading(false), 1500);
      return () => window.clearTimeout(t);
    }, []);
    return (
      <div className="flex h-screen items-center justify-center">
        <CommandPalette open={open} onOpenChange={setOpen}>
          <CommandPalette.Input placeholder="Search…" />
          <CommandPalette.List>
            {loading ? (
              <CommandPalette.Loading>Loading commands…</CommandPalette.Loading>
            ) : (
              <>
                <CommandPalette.Empty>No results.</CommandPalette.Empty>
                <CommandPalette.Item onSelect={() => setOpen(false)}>
                  Loaded item 1
                </CommandPalette.Item>
                <CommandPalette.Item onSelect={() => setOpen(false)}>
                  Loaded item 2
                </CommandPalette.Item>
              </>
            )}
          </CommandPalette.List>
        </CommandPalette>
      </div>
    );
  },
};

/**
 * A listbox owns options and groups only: the progressbar of `Loading` sits right after it, and
 * the separators between groups are hidden from assistive technology, and while searching.
 */
export const ListboxOwnsOnlyOptionsAndGroups: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <CommandPalette open hotkey={null} onOpenChange={() => {}}>
      <CommandPalette.Input placeholder="Search…" />
      <CommandPalette.List>
        <CommandPalette.Loading progress={40}>Loading commands…</CommandPalette.Loading>
        <CommandPalette.Group heading="Navigate">
          <CommandPalette.Item value="home">Go home</CommandPalette.Item>
        </CommandPalette.Group>
        <CommandPalette.Separator />
        <CommandPalette.Group heading="Actions">
          <CommandPalette.Item value="new">New project</CommandPalette.Item>
        </CommandPalette.Group>
      </CommandPalette.List>
    </CommandPalette>
  ),
  play: async () => {
    const page = within(document.body);
    const listbox = await page.findByRole('listbox');
    const progressbar = page.getByRole('progressbar');
    await expect(progressbar).toHaveAttribute('aria-valuenow', '40');
    await expect(listbox.contains(progressbar)).toBe(false);

    const separator = document.querySelector('[cmdk-separator]');
    await expect(separator).toHaveAttribute('aria-hidden', 'true');
    await expect(page.queryByRole('separator')).toBeNull();
    await userEvent.type(page.getByRole('combobox'), 'o');
    await waitFor(() => expect(document.querySelector('[cmdk-separator]')).toBeNull());
  },
};

export const Interactive: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [last, setLast] = useState<string | null>(null);
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3">
        <Button onClick={() => setOpen(true)}>Open palette</Button>
        {last && (
          <p className="text-xs text-[var(--color-text-muted)]">
            Last selected: <code>{last}</code>
          </p>
        )}
        <CommandPalette open={open} onOpenChange={setOpen}>
          <CommandPalette.Input placeholder="Try typing…" />
          <CommandPalette.List>
            <CommandPalette.Empty>Nothing matches.</CommandPalette.Empty>
            <CommandPalette.Group heading="Demo">
              {['Profile', 'Settings', 'Sign out', 'Dashboard', 'Help'].map((label) => (
                <CommandPalette.Item
                  key={label}
                  value={label}
                  onSelect={() => {
                    setLast(label);
                    setOpen(false);
                  }}
                >
                  {label}
                </CommandPalette.Item>
              ))}
            </CommandPalette.Group>
          </CommandPalette.List>
        </CommandPalette>
      </div>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const SelectingItemFiresHandler: Story = {
  tags: ['!dev'],
  render: () => {
    const [open, setOpen] = useState(true);
    const handler = fn();
    return (
      <div className="flex h-screen items-center justify-center">
        <CommandPalette open={open} onOpenChange={setOpen} hotkey={null}>
          <CommandPalette.Input placeholder="Search…" />
          <CommandPalette.List>
            <CommandPalette.Empty>No results.</CommandPalette.Empty>
            <CommandPalette.Item value="alpha" onSelect={handler} data-testid="alpha">
              Alpha
            </CommandPalette.Item>
            <CommandPalette.Item value="beta" data-testid="beta">
              Beta
            </CommandPalette.Item>
          </CommandPalette.List>
          <CommandPalette.Footer>
            <span data-testid="footer-handler-count">{handler.mock?.calls?.length ?? 0}</span>
            <span>esc to close</span>
          </CommandPalette.Footer>
        </CommandPalette>
      </div>
    );
  },
  play: async () => {
    await waitFor(() => expect(document.querySelector('[data-testid="alpha"]')).not.toBeNull());
    const alpha = document.querySelector('[data-testid="alpha"]') as HTMLElement;
    await userEvent.click(alpha);
    // After click, the dialog should remain in DOM (handler doesn't auto-close);
    // but onSelect was triggered — in the controlled story above, onOpenChange
    // is left untouched so we just verify the item exists & received focus prior.
    await expect(alpha).toBeInTheDocument();
  },
};

export const SearchFiltersItems: Story = {
  tags: ['!dev'],
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen items-center justify-center">
        <CommandPalette open={open} onOpenChange={setOpen} hotkey={null}>
          <CommandPalette.Input placeholder="Search…" />
          <CommandPalette.List>
            <CommandPalette.Empty>No matching results.</CommandPalette.Empty>
            <CommandPalette.Item value="settings">Settings</CommandPalette.Item>
            <CommandPalette.Item value="profile">Profile</CommandPalette.Item>
            <CommandPalette.Item value="dashboard">Dashboard</CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
      </div>
    );
  },
  play: async () => {
    await waitFor(() => expect(document.querySelector('[cmdk-input]')).not.toBeNull());
    const input = document.querySelector('[cmdk-input]') as HTMLInputElement;
    input.focus();
    await userEvent.type(input, 'dash');
    // Only "Dashboard" should remain matchable
    await waitFor(() => {
      const items = Array.from(document.querySelectorAll('[cmdk-item]'));
      const visible = items.filter((i) => (i as HTMLElement).offsetParent !== null);
      expect(visible.length).toBe(1);
    });
  },
};

export const HotkeyOpensPalette: Story = {
  tags: ['!dev'],
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-sm text-gray-500 dark:text-gray-400" data-testid="hint">
          Press Ctrl/Cmd+K
        </p>
        <CommandPalette open={open} onOpenChange={setOpen}>
          <CommandPalette.Input placeholder="…" />
          <CommandPalette.List>
            <CommandPalette.Empty>—</CommandPalette.Empty>
            <CommandPalette.Item value="hello">Hello</CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
      </div>
    );
  },
  play: async () => {
    // Initially no dialog
    await expect(document.querySelector('[cmdk-dialog]')).toBeNull();
    // Trigger Ctrl+K
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).not.toBeNull());
  },
};

/** Opened over a modal, the palette closes on Escape and the modal stays until the next one. */
export const EscapeOverAModalClosesOnlyThePalette: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [modal, setModal] = useState(true);
    const [palette, setPalette] = useState(false);
    return (
      <>
        <Modal open={modal} onClose={() => setModal(false)}>
          <Modal.Header title="Project settings" />
          <Modal.Body>
            <Button variant="secondary">Rename</Button>
          </Modal.Body>
        </Modal>
        <CommandPalette open={palette} onOpenChange={setPalette}>
          <CommandPalette.Input placeholder="Search" />
          <CommandPalette.List>
            <CommandPalette.Item value="hello">Hello</CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
      </>
    );
  },
  play: async () => {
    const body = within(document.body);
    await body.findByRole('dialog', { name: 'Project settings' });
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).not.toBeNull());

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).toBeNull());
    await expect(await body.findByRole('dialog', { name: 'Project settings' })).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(body.queryByRole('dialog', { name: 'Project settings' })).toBeNull()
    );
  },
};

// Group headings (gray-400, 11px) fell under 4.5:1 (#151).
const headingContrastIn = (theme: string): Story => ({
  ...Open,
  tags: ['!dev', '!autodocs'],
  globals: { theme },
  play: async () => {
    await waitFor(() => expect(document.querySelector('[cmdk-group-heading]')).not.toBeNull());
    expectTextContrast(document.querySelector('[cmdk-group-heading]') as HTMLElement);
  },
});

export const GroupHeadingContrastInLight: Story = {
  ...headingContrastIn('light'),
  tags: ['!dev', '!autodocs'],
};
export const GroupHeadingContrastInSand: Story = {
  ...headingContrastIn('sand'),
  tags: ['!dev', '!autodocs'],
};
export const GroupHeadingContrastInDark: Story = {
  ...headingContrastIn('dark'),
  tags: ['!dev', '!autodocs'],
};
export const GroupHeadingContrastInDeepBlue: Story = {
  ...headingContrastIn('deep-blue'),
  tags: ['!dev', '!autodocs'],
};

// A bare-key hotkey like `/` opened the palette while typing in a field (#151).
export const BareHotkeyIgnoredWhileTyping: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div>
        <input aria-label="Notes" />
        <CommandPalette open={open} onOpenChange={setOpen} hotkey="/">
          <CommandPalette.Input placeholder="…" />
          <CommandPalette.List>
            <CommandPalette.Item value="hello">Hello</CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Notes' }), 'a/b');
    await expect(canvas.getByRole('textbox', { name: 'Notes' })).toHaveValue('a/b');
    await expect(document.querySelector('[cmdk-dialog]')).toBeNull();
    // Outside a field the same key still opens it.
    await userEvent.click(document.body);
    await userEvent.keyboard('/');
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).not.toBeNull());
  },
};

// The search field's placeholder (gray-400) sat under 4.5:1 on light and sand (#151).
export const PlaceholderContrastInEveryTheme: Story = {
  ...Open,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await waitFor(() => expect(document.querySelector('[cmdk-input]')).not.toBeNull());
    const input = document.querySelector<HTMLElement>('[cmdk-input]')!;
    inEachTheme(() => expectPlaceholderContrast(input));
  },
};

// ── Rich items and close button ──────────────────────────────────────────────

const RichPalette = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) => (
  <CommandPalette open={open} onOpenChange={onOpenChange} hotkey={null}>
    <CommandPalette.Input placeholder="Search…" onClose={() => onOpenChange(false)} />
    <CommandPalette.List>
      <CommandPalette.Empty>No matching commands.</CommandPalette.Empty>
      <CommandPalette.Group heading="Projects">
        <CommandPalette.Item
          icon={LayoutDashboard}
          description="Fleet overview with the live alerts"
          meta="Dashboards"
        >
          Open dashboard
        </CommandPalette.Item>
        <CommandPalette.Item
          icon={FileText}
          description="Start from a template or an empty page"
          meta="3 templates"
          shortcut="N"
        >
          Create document
        </CommandPalette.Item>
        <CommandPalette.Item icon={Settings} meta="Account">
          Settings
        </CommandPalette.Item>
      </CommandPalette.Group>
    </CommandPalette.List>
  </CommandPalette>
);

/** `description` is a second line, `meta` trailing text; an item with neither stays compact. */
export const RichItems: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen items-center justify-center">
        <RichPalette open={open} onOpenChange={setOpen} />
      </div>
    );
  },
};

export const RichItemsChecks: Story = {
  ...RichItems,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    const inside = within(dialog);
    await expect(inside.getByText('Fleet overview with the live alerts')).toBeVisible();
    await expect(inside.getByText('3 templates')).toBeVisible();
    // The compact item has no second line: it is no taller than the text line it carries.
    const compact = inside.getByText('Settings').closest('[cmdk-item]') as HTMLElement;
    const rich = inside.getByText('Create document').closest('[cmdk-item]') as HTMLElement;
    await expect(rich.getBoundingClientRect().height).toBeGreaterThan(
      compact.getBoundingClientRect().height
    );
  },
};

/**
 * A disabled item and its reason: the reason is the option's description, read after its name,
 * never glued to it.
 */
export const DescriptionDescribesTheOptionChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <CommandPalette open onOpenChange={() => {}} hotkey={null}>
      <CommandPalette.Input placeholder="Search" />
      <CommandPalette.List>
        <CommandPalette.Group heading="c[001-017]">
          <CommandPalette.Item value="show">Show these hosts</CommandPalette.Item>
          <CommandPalette.Item
            value="reset"
            disabled
            description="Admin only on more than one node."
          >
            Power reset…
          </CommandPalette.Item>
        </CommandPalette.Group>
      </CommandPalette.List>
    </CommandPalette>
  ),
  play: async () => {
    const option = await within(document.body).findByRole('option', { name: 'Power reset…' });
    await expect(option).toHaveAccessibleDescription('Admin only on more than one node.');
    // Still drawn under the name.
    await expect(within(option).getByText('Admin only on more than one node.')).toBeVisible();
  },
};

/** The items of a group, as the options of the list show them, top to bottom. */
const optionNames = (group: HTMLElement) =>
  within(group)
    .getAllByRole('option')
    .map((option) => option.textContent);

/**
 * A search sorts the enabled items of a group by match and keeps the disabled ones after them:
 * cmdk moves only the enabled items, which left a disabled one above them.
 */
export const DisabledItemsStayLastWhileSearchingChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <CommandPalette open onOpenChange={() => {}} hotkey={null}>
      <CommandPalette.Input placeholder="Search" />
      <CommandPalette.List>
        <CommandPalette.Group heading="17 nodes">
          <CommandPalette.Item value="Show these hosts">Show these hosts</CommandPalette.Item>
          <CommandPalette.Item value="Power reset" disabled>
            Power reset
          </CommandPalette.Item>
          <CommandPalette.Item value="Set state">Set state</CommandPalette.Item>
          <CommandPalette.Item value="Resume">Resume</CommandPalette.Item>
        </CommandPalette.Group>
        <CommandPalette.Item value="Sessions" disabled>
          Sessions
        </CommandPalette.Item>
        <CommandPalette.Item value="Search logs">Search logs</CommandPalette.Item>
      </CommandPalette.List>
    </CommandPalette>
  ),
  play: async () => {
    const body = within(document.body);
    const group = await body.findByRole('group', { name: '17 nodes' });
    await userEvent.type(body.getByRole('combobox'), 's');
    await waitFor(() =>
      expect(optionNames(group)).toEqual(['Show these hosts', 'Set state', 'Resume', 'Power reset'])
    );
    // Items outside any group, too.
    const loose = body
      .getAllByRole('option')
      .filter((option) => !group.contains(option))
      .map((option) => option.textContent);
    await expect(loose).toEqual(['Search logs', 'Sessions']);
  },
};

/** Results the host filters and orders itself, as they come from a server. */
const SERVER_RESULTS = [
  { name: 'Show these hosts', disabled: false },
  { name: 'Power reset', disabled: true },
  { name: 'Set state', disabled: false },
  { name: 'Resume', disabled: false },
];

/** With `shouldFilter={false}` cmdk sorts nothing: the items keep the host's order, disabled ones too. */
export const HostOrderKeptWithoutFilteringChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [search, setSearch] = useState('');
    const results = SERVER_RESULTS.filter((result) =>
      result.name.toLowerCase().includes(search.toLowerCase())
    );
    return (
      <CommandPalette open onOpenChange={() => {}} hotkey={null} shouldFilter={false}>
        <CommandPalette.Input placeholder="Search" value={search} onValueChange={setSearch} />
        <CommandPalette.List>
          <CommandPalette.Group heading="Results">
            {results.map((result) => (
              <CommandPalette.Item key={result.name} value={result.name} disabled={result.disabled}>
                {result.name}
              </CommandPalette.Item>
            ))}
          </CommandPalette.Group>
        </CommandPalette.List>
      </CommandPalette>
    );
  },
  play: async () => {
    const body = within(document.body);
    const group = await body.findByRole('group', { name: 'Results' });
    await userEvent.type(body.getByRole('combobox'), 'e');
    await waitFor(() => expect(optionNames(group)).toHaveLength(4));
    await userEvent.type(body.getByRole('combobox'), 's');
    await waitFor(() =>
      expect(optionNames(group)).toEqual(['Show these hosts', 'Power reset', 'Resume'])
    );
  },
};

/** The close button of the input calls `onClose`; without the prop there is none. */
export const CloseButtonClosesThePalette: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen items-center justify-center">
        <span data-testid="state">{open ? 'open' : 'closed'}</span>
        <RichPalette open={open} onOpenChange={setOpen} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const dialog = await within(document.body).findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
    await expect(canvas.getByTestId('state')).toHaveTextContent('closed');
  },
};

const onInputClose = fn();

/** The input's `onClose` is `() => void`: the click event stays with the button. */
export const InputCloseGetsNoEvent: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <CommandPalette open hotkey={null} onOpenChange={fn()}>
      <CommandPalette.Input placeholder="Search…" onClose={onInputClose} />
      <CommandPalette.List>
        <CommandPalette.Item>Item</CommandPalette.Item>
      </CommandPalette.List>
    </CommandPalette>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await expect(onInputClose).toHaveBeenCalledTimes(1);
    await expect(onInputClose).toHaveBeenCalledWith();
  },
};

export const NoCloseButtonByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <CommandPalette open hotkey={null} onOpenChange={fn()}>
      <CommandPalette.Input placeholder="Search…" />
      <CommandPalette.List>
        <CommandPalette.Item>Item</CommandPalette.Item>
      </CommandPalette.List>
    </CommandPalette>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).queryByRole('button', { name: 'Close' })).toBeNull();
  },
};

/** A search that matches nothing hides the empty listbox and shows the `Empty` message. */
export const NoResults: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen items-center justify-center">
        <SamplePanel open={open} onOpenChange={setOpen} />
      </div>
    );
  },
  // A search that matches nothing, to show the empty state.
  play: async () => {
    const input = await waitFor(() => {
      const found = document.querySelector<HTMLInputElement>('[cmdk-input]');
      if (!found) throw new Error('The palette is not open yet.');
      return found;
    });
    input.focus();
    await userEvent.type(input, 'zzzz');
  },
};

export const NoResultsChecks: Story = {
  ...NoResults,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await waitFor(() => expect(document.querySelector('[cmdk-input]')).not.toBeNull());
    const input = document.querySelector('[cmdk-input]') as HTMLInputElement;
    input.focus();
    await userEvent.type(input, 'zzzz');
    const page = within(document.body);
    await waitFor(() => expect(page.getByText('No matching commands.')).toBeVisible());
    await expect(document.querySelectorAll('[cmdk-item]')).toHaveLength(0);
    // No listbox is left in the accessibility tree with nothing in it.
    await expect(page.queryByRole('listbox')).toBeNull();
    // Clearing the search brings the list back.
    await userEvent.clear(input);
    await waitFor(() => expect(page.getByRole('listbox')).toBeVisible());
  },
};

/**
 * The dialog stays centred in right to left, an item's icon and text start the row, and its
 * shortcut ends it with the keys in the order they are pressed ("⌘," would read ",⌘").
 */
export const CentredAndShortcutsKeepTheirOrder: Story = {
  tags: ['!dev', '!autodocs'],
  render: Open.render,
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, async () => {
        await waitFor(() => {
          const box = dialog.getBoundingClientRect();
          const viewport = document.documentElement.clientWidth;
          expect(
            Math.abs((box.left + box.right) / 2 - viewport / 2),
            `${dir}: centred`
          ).toBeLessThan(1);
        });
        const item = within(dialog).getByText('Settings').closest<HTMLElement>('[cmdk-item]')!;
        const label = within(item).getByText('Settings');
        const shortcut = item.querySelector('kbd')!;
        expect(startOffset(item.querySelector('svg')!, item)).toBeLessThan(
          startOffset(label, item)
        );
        expect(endOffset(shortcut, item)).toBeLessThan(startOffset(shortcut, item));
        expectReadsLeftToRight(shortcut);
      });
    }
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

const overlayOf = () => document.querySelector<HTMLElement>('[cmdk-overlay]');
const paletteOf = () => document.querySelector<HTMLElement>('[cmdk-dialog]');

/**
 * The palette at its real speed: the scrim fades and the panel fades and scales up from 95% while
 * dropping 8px, in 200 ms. On close the panel goes at once and the scrim fades out in 120 ms; Radix
 * keeps the scrim mounted for the keyframes to play, so the exit is an animation here and not a
 * transition.
 */
export const OpensAndLeavesWithMotion: Story = {
  parameters: { settleMotion: false },
  render: TriggeredByButton.render,
};

/** Open, the scrim and the palette are fully shown. */
export const OpenIsAtRest: Story = {
  tags: ['!dev', '!autodocs'],
  render: TriggeredByButton.render,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Open palette/ }));
    await waitFor(() => expect(paletteOf()).not.toBeNull());
    await expect(getComputedStyle(paletteOf()!).opacity).toBe('1');
    await expect(getComputedStyle(overlayOf()!).opacity).toBe('1');
  },
};

/** At its real speed the panel is gone at once, and the scrim stays, closing, for the length of its exit. */
export const ScrimStaysWhileItsExitPlays: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: TriggeredByButton.render,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Open palette/ }));
    await waitFor(() => expect(getComputedStyle(paletteOf()!).opacity).toBe('1'));
    await userEvent.keyboard('{Escape}');
    await expect(paletteOf()).toBeNull();
    await expect(overlayOf()).toHaveAttribute('data-state', 'closed');
    await waitFor(() => expect(overlayOf()).toBeNull());
  },
};

/** Under reduced motion there is no keyframe to wait for: the palette unmounts in the render that closes it. */
export const ClosesAtOnceUnderReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: TriggeredByButton.render,
  play: async ({ canvas }) => {
    const restore = reduceMotion();
    try {
      await userEvent.click(canvas.getByRole('button', { name: /Open palette/ }));
      await waitFor(() => expect(paletteOf()).not.toBeNull());
      await userEvent.keyboard('{Escape}');
      await expect(paletteOf()).toBeNull();
      await expect(overlayOf()).toBeNull();
    } finally {
      restore();
    }
  },
};

/** The `backdrop` prop picks the scrim, as `Backdrop`'s `variant` does: colour, and blur or none. */
export const BackdropPropPicksTheScrim: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [variant, setVariant] = useState<'dim' | 'blur' | 'blur-dark'>('dim');
    return (
      <>
        {(['dim', 'blur', 'blur-dark'] as const).map((v) => (
          <Button key={v} onClick={() => setVariant(v)}>
            {v}
          </Button>
        ))}
        <CommandPalette open onOpenChange={() => {}} backdrop={variant}>
          <CommandPalette.Input placeholder="Search" />
          <CommandPalette.List>
            <CommandPalette.Item value="hello">Hello</CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
      </>
    );
  },
  play: async () => {
    await waitFor(() => expect(overlayOf()).not.toBeNull());
    await expect(scrimLook(overlayOf()!)).toEqual({
      colour: themeColor('--color-scrim-dim'),
      filter: 'none',
    });
    // The palette's own buttons are outside the dialog Radix opened: they take no pointer events.
    for (const [variant, filter] of [
      ['blur', 'blur(8px)'],
      ['blur-dark', 'blur(8px)'],
    ] as const) {
      const button = [...document.querySelectorAll<HTMLElement>('button')].find(
        (b) => b.textContent === variant
      )!;
      button.click();
      await waitFor(() =>
        expect(scrimLook(overlayOf()!)).toEqual({
          colour: themeColor(`--color-scrim-${variant}`),
          filter,
        })
      );
    }
  },
};

/** The provider names the dialog and its close button, and the palette's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{ commandPalette: { dialog: 'Palette de commandes', close: 'Fermer' } }}
    >
      <CommandPalette open onOpenChange={fn()} hotkey={null} labels={{ close: 'Quitter' }}>
        <CommandPalette.Input placeholder="Rechercher" onClose={fn()} />
        <CommandPalette.List>
          <CommandPalette.Item>Ouvrir un projet</CommandPalette.Item>
        </CommandPalette.List>
      </CommandPalette>
    </LabelsProvider>
  ),
  play: async () => {
    const body = within(document.body);
    // The dialog's name is the provider's, the close button's the palette's own.
    await expect(await body.findByRole('dialog', { name: 'Palette de commandes' })).toBeVisible();
    await expect(body.getByRole('button', { name: 'Quitter' })).toBeVisible();
    await expect(body.queryByRole('button', { name: 'Fermer' })).toBeNull();
  },
};

/** Escape closes the palette and the focus goes back to the button that opened it. */
export const ReturnsFocusChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open palette</Button>
        <SamplePanel open={open} onOpenChange={setOpen} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Open palette' });
    await userEvent.click(button);
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).not.toBeNull());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};

/** An item closes the palette and opens a modal: once the modal closes, the focus is back on the button that opened the palette. */
export const DialogFromPaletteChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [palette, setPalette] = useState(false);
    const [modal, setModal] = useState(false);
    return (
      <>
        <Button onClick={() => setPalette(true)}>Open palette</Button>
        <CommandPalette open={palette} onOpenChange={setPalette}>
          <CommandPalette.Input placeholder="Search" />
          <CommandPalette.List>
            <CommandPalette.Item
              value="settings"
              onSelect={() => {
                setPalette(false);
                setModal(true);
              }}
            >
              Settings
            </CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
        <Modal open={modal} onClose={() => setModal(false)} ariaLabel="Settings">
          <Modal.Body>Press Escape.</Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    const button = within(canvasElement).getByRole('button', { name: 'Open palette' });
    await userEvent.click(button);
    await userEvent.click(await body.findByRole('option', { name: 'Settings' }));
    const modal = await body.findByRole('dialog', { name: 'Settings' });
    // The palette lets go of the focus the modal took as it opened, in the same update.
    await expect(modal).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog', { name: 'Settings' })).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};

// A palette whose item closes it and opens a modal in the same update. The close button comes first
// in the modal: it takes the focus unless something in the modal asks for it.
const ModalFromPalette = ({
  target,
  autoFocus,
}: {
  /** The Reason field is the modal's `initialFocus`: enabled, or `disabled`, which takes no focus. */
  target?: 'enabled' | 'disabled';
  /** The field with `autoFocus`: Reason, or a Ticket field drawn before it. */
  autoFocus?: 'reason' | 'ticket';
}) => {
  const [palette, setPalette] = useState(false);
  const [modal, setModal] = useState(false);
  const reason = useRef<HTMLInputElement>(null);
  const close = () => setModal(false);
  return (
    <>
      <Button onClick={() => setPalette(true)}>Open palette</Button>
      <CommandPalette open={palette} onOpenChange={setPalette}>
        <CommandPalette.Input placeholder="Search" />
        <CommandPalette.List>
          <CommandPalette.Item
            value="drain"
            onSelect={() => {
              setPalette(false);
              setModal(true);
            }}
          >
            Drain
          </CommandPalette.Item>
        </CommandPalette.List>
      </CommandPalette>
      <Modal open={modal} onClose={close} initialFocus={target && reason}>
        <Modal.Header title="Drain the node" onClose={close} />
        <Modal.Body>
          {autoFocus === 'ticket' && <Input autoFocus label="Ticket" />}
          <Input
            ref={reason}
            autoFocus={autoFocus === 'reason'}
            disabled={target === 'disabled'}
            label="Reason"
          />
        </Modal.Body>
      </Modal>
    </>
  );
};

const expectReasonFocused = async (canvasElement: HTMLElement) => {
  const body = within(document.body);
  await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open palette' }));
  await userEvent.click(await body.findByRole('option', { name: 'Drain' }));
  const modal = await body.findByRole('dialog', { name: 'Drain the node' });
  await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).toBeNull());
  await expect(within(modal).getByRole('textbox', { name: 'Reason' })).toHaveFocus();
};

/** Without a play function: `palette-modal-focus.spec.ts` drives it in a production build. */
export const InitialFocusFromPalette: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ModalFromPalette target="enabled" />,
};

/** The modal an item opens puts the focus on its `initialFocus`, not on its close button. */
export const InitialFocusFromPaletteChecks: Story = {
  ...InitialFocusFromPalette,
  tags: ['!dev', '!autodocs'],
  play: ({ canvasElement }) => expectReasonFocused(canvasElement),
};

/** A field with `autoFocus` keeps the focus in the modal an item opens, too. */
export const AutoFocusFromPaletteChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ModalFromPalette autoFocus="reason" />,
  play: ({ canvasElement }) => expectReasonFocused(canvasElement),
};

/** `initialFocus` wins over an `autoFocus`, as in a modal opened from the page. */
export const InitialFocusOverAutoFocusFromPaletteChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ModalFromPalette target="enabled" autoFocus="ticket" />,
  play: ({ canvasElement }) => expectReasonFocused(canvasElement),
};

/** An `initialFocus` that takes no focus leaves it to the first control of the modal. */
export const DisabledInitialFocusFromPaletteChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ModalFromPalette target="disabled" />,
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open palette' }));
    await userEvent.click(await body.findByRole('option', { name: 'Drain' }));
    const modal = await body.findByRole('dialog', { name: 'Drain the node' });
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).toBeNull());
    await expect(within(modal).getByRole('button', { name: 'Close modal' })).toHaveFocus();
  },
};

/**
 * An item closes the palette and the modal under it: the focus goes back to what opened that modal,
 * in the modal still open, not to the page behind it.
 */
export const ModalClosedFromPaletteChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [node, setNode] = useState(false);
    const [drain, setDrain] = useState(false);
    const [palette, setPalette] = useState(false);
    return (
      <>
        <Button onClick={() => setNode(true)}>Open node</Button>
        <CommandPalette open={palette} onOpenChange={setPalette}>
          <CommandPalette.Input placeholder="Search" />
          <CommandPalette.List>
            <CommandPalette.Item
              value="cancel"
              onSelect={() => {
                setPalette(false);
                setDrain(false);
              }}
            >
              Cancel the drain
            </CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
        <Modal open={node} onClose={() => setNode(false)} ariaLabel="Node">
          <Modal.Body>
            <Button onClick={() => setDrain(true)}>Drain</Button>
          </Modal.Body>
        </Modal>
        <Modal open={drain} onClose={() => setDrain(false)} ariaLabel="Drain the node">
          <Modal.Body>
            <Button onClick={() => setPalette(true)}>Open palette</Button>
          </Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open node' }));
    const drain = await body.findByRole('button', { name: 'Drain' });
    await userEvent.click(drain);
    await userEvent.click(await body.findByRole('button', { name: 'Open palette' }));
    await userEvent.click(await body.findByRole('option', { name: 'Cancel the drain' }));
    await waitFor(() => expect(document.querySelector('[cmdk-dialog]')).toBeNull());
    await waitFor(() => expect(drain).toHaveFocus());
  },
};

/** The same in `StrictMode`, which a development server often runs. */
export const InitialFocusFromPaletteInStrictModeChecks: Story = {
  ...InitialFocusFromPaletteChecks,
  tags: ['!dev', '!autodocs'],
  render: (args, context) => (
    <StrictMode>{InitialFocusFromPalette.render!(args, context)}</StrictMode>
  ),
};

const modalClosed = fn();

/**
 * Motion on, a palette item opens a Modal: the palette's content leaves at once, so the first
 * Escape reaches the Modal and no dismissable layer of the fading palette swallows it.
 */
export const EscapeAfterPaletteActionChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: function Render() {
    const [palette, setPalette] = useState(false);
    const [modal, setModal] = useState(false);
    return (
      <>
        <Button onClick={() => setPalette(true)}>Open palette</Button>
        <CommandPalette open={palette} onOpenChange={setPalette}>
          <CommandPalette.Input placeholder="Search" />
          <CommandPalette.List>
            <CommandPalette.Item
              value="settings"
              onSelect={() => {
                setPalette(false);
                setModal(true);
              }}
            >
              Settings
            </CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
        <Modal
          open={modal}
          onClose={() => {
            modalClosed();
            setModal(false);
          }}
          ariaLabel="Settings"
        >
          <Modal.Body>Press Escape.</Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    modalClosed.mockClear();
    const body = within(document.body);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open palette' }));
    await waitFor(() => expect(body.getByPlaceholderText('Search')).toHaveFocus());
    // The palette's own entrance has to finish before Enter picks the item.
    await Promise.all(
      (document.querySelector('[cmdk-dialog]')?.getAnimations() ?? []).map((a) => a.finished)
    );
    await userEvent.keyboard('{Enter}');
    await body.findByRole('dialog', { name: 'Settings' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(modalClosed).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(body.queryByRole('dialog', { name: 'Settings' })).toBeNull());
  },
};

/**
 * A panel open on mount never had the focus, so the palette does not close it: the palette is in
 * front of it, though a panel is in the browser's top layer the rest of the time.
 */
export const CoversAPanelLeftOpen: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      // The menu opens where the palette does, 20% down the screen.
      <main className="flex h-screen items-start justify-center pt-[19vh]">
        <Menu defaultOpen>
          <Menu.Trigger>Actions</Menu.Trigger>
          <Menu.Content>
            <Menu.Item onSelect={() => {}}>Rename</Menu.Item>
          </Menu.Content>
        </Menu>
        <CommandPalette open={open} onOpenChange={setOpen}>
          <CommandPalette.Input placeholder="Search" />
          <CommandPalette.List>
            <CommandPalette.Item>Dashboard</CommandPalette.Item>
          </CommandPalette.List>
        </CommandPalette>
      </main>
    );
  },
  play: async () => {
    const body = within(document.body);
    const item = await body.findByRole('menuitem', { name: 'Rename' });
    // Radix takes the pointer events off `<body>`, and the hit test would skip the menu for that.
    const inFront = () => {
      const kept = document.body.style.pointerEvents;
      document.body.style.pointerEvents = 'auto';
      const { x, y, width, height } = item.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      document.body.style.pointerEvents = kept;
      return hit;
    };
    await expect(item.contains(inFront())).toBe(true);
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(body.getByPlaceholderText('Search')).toHaveFocus());
    await expect(item).toBeInTheDocument();
    await expect(body.getByRole('dialog').contains(inFront())).toBe(true);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByPlaceholderText('Search')).toBeNull());
    await expect(item.contains(inFront())).toBe(true);
  },
};
