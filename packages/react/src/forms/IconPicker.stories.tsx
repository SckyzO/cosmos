import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Bell,
  Book,
  Calendar,
  Clock,
  Cloud,
  Cpu,
  Database,
  FileText,
  Folder,
  Gauge,
  Globe,
  HardDrive,
  House,
  Key,
  Link,
  Lock,
  Mail,
  Network,
  Server,
  Settings,
  Shield,
  Terminal,
  Thermometer,
  User,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { frenchLabels } from '../locales/fr/frenchLabels';
import {
  bothDirections,
  directionBox,
  expectNoHorizontalOverflow,
  keyToEnd,
  mobileViewport,
  portalDocsParams,
} from '../storybook-helpers';
import { FormRow } from './FormRow';
import { IconPicker, type IconMap } from './IconPicker';

const meta = {
  title: 'Forms/Icon Picker',
  component: IconPicker,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof IconPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── Data ─────────────────────────────────────────────────────────────────────

// The short list an app hands the picker: 30 icons, in the order shown.
const SHORT_LIST: IconMap = {
  house: House,
  server: Server,
  database: Database,
  cpu: Cpu,
  'hard-drive': HardDrive,
  network: Network,
  cloud: Cloud,
  shield: Shield,
  lock: Lock,
  key: Key,
  user: User,
  users: Users,
  settings: Settings,
  bell: Bell,
  mail: Mail,
  calendar: Calendar,
  clock: Clock,
  activity: Activity,
  gauge: Gauge,
  terminal: Terminal,
  folder: Folder,
  'file-text': FileText,
  book: Book,
  globe: Globe,
  link: Link,
  wrench: Wrench,
  zap: Zap,
  thermometer: Thermometer,
  'arrow-down': ArrowDown,
  'arrow-up': ArrowUp,
};

// lucide's names as its site writes them: `ArrowDown` is `arrow-down`, `AArrowDown` `a-arrow-down`.
const kebab = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

// The rest, as an app loads it: lucide's whole set, imported on the first call only.
let lucideSet: Promise<IconMap> | undefined;
const loadLucide = () =>
  (lucideSet ??= import('lucide-react').then(({ icons }) =>
    Object.fromEntries(Object.entries(icons).map(([name, icon]) => [kebab(name), icon]))
  ));

// Icons the checks can tell apart: each draws a dot and says its name in `data-icon`.
const fakeIcons = (names: readonly string[]): IconMap =>
  Object.fromEntries(
    names.map((name) => [
      name,
      ({ className }: { className?: string }) => (
        <svg data-icon={name} className={className} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="5" fill="currentColor" />
        </svg>
      ),
    ])
  );

const page = () => within(document.body);
const findPanel = (name: string | RegExp) => page().findByRole('dialog', { name });
const cellNames = (panel: HTMLElement) =>
  within(panel)
    .queryAllByRole('button')
    .filter((button) => button.hasAttribute('aria-pressed'))
    .map((button) => button.getAttribute('aria-label'));
const statusOf = (panel: HTMLElement) => within(panel).getByRole('status').textContent;
const drawn = (element: HTMLElement) =>
  element.querySelector('svg')?.getAttribute('data-icon') ??
  element.querySelector('svg')?.getAttribute('class');

// A load the play function settles: each call to `loadMore` waits on the next entry.
type Pending = { resolve: (icons: IconMap) => void; reject: (error: Error) => void };
const pending: Pending[] = [];
const heldLoad = () =>
  new Promise<IconMap>((resolve, reject) => {
    pending.push({ resolve, reject });
  });

// ── Stories ──────────────────────────────────────────────────────────────────

/** In a FormRow, open: the search field, then the 30 icons of the short list, the picked one marked. */
export const Default: Story = {
  args: { icons: SHORT_LIST, defaultValue: 'server', defaultOpen: true },
  parameters: { ...portalDocsParams.lg(), layout: 'padded' },
  render: (args) => (
    <div className="max-w-xl">
      <FormRow label="Link icon">
        <IconPicker {...args} />
      </FormRow>
    </div>
  ),
};

/**
 * With `loadMore`, an "All icons" button ends the grid: here it loads lucide's whole set, named in
 * kebab case, after the short list. The grid draws 240 icons at most and asks for a longer search.
 */
export const WithAllIcons: Story = {
  ...Default,
  args: { icons: SHORT_LIST, loadMore: loadLucide, defaultValue: 'server', defaultOpen: true },
};

/** Disabled: the trigger shows the icon and opens nothing. */
export const Disabled: Story = {
  args: { icons: SHORT_LIST, defaultValue: 'server', disabled: true },
  render: (args) => (
    <div className="max-w-xl">
      <FormRow label="Link icon">
        <IconPicker {...args} />
      </FormRow>
    </div>
  ),
};

// ── Checks ───────────────────────────────────────────────────────────────────

/**
 * The search field has the focus; Down enters the grid on the picked icon. The grid is one tab
 * stop; the arrows move by a cell and by a row (8 to a row), Home and End go to the ends, Enter
 * picks, closes and gives the focus back to the trigger. Space picks too, and Escape closes.
 */
export const KeyboardChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_LIST, defaultValue: 'server', onChange: fn() },
  render: (args) => <IconPicker {...args} />,
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Icon server' });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(trigger);
    const panel = await findPanel('Icon');
    let dialog = within(panel);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() =>
      expect(dialog.getByRole('textbox', { name: 'Search icons' })).toHaveFocus()
    );

    const cells = dialog.getAllByRole('button').filter((b) => b.hasAttribute('aria-pressed'));
    await expect(cells).toHaveLength(30);
    await expect(cells.filter((cell) => cell.tabIndex === 0)).toHaveLength(1);
    await expect(dialog.getByRole('button', { name: 'server' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(dialog.getByRole('button', { name: 'house' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );

    const expectAt = (name: string) => expect(dialog.getByRole('button', { name })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expectAt('server');
    await userEvent.keyboard('{ArrowDown}');
    await expectAt('key'); // 1 + 8: one row down
    await userEvent.keyboard('{ArrowUp}');
    await expectAt('server');
    await userEvent.keyboard('{End}');
    await expectAt('arrow-up');
    await userEvent.keyboard('{Home}');
    await expectAt('house');
    // Still one tab stop, on the icon moved to.
    await expect(cells.filter((cell) => cell.tabIndex === 0)).toEqual([
      dialog.getByRole('button', { name: 'house' }),
    ]);

    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(args.onChange).toHaveBeenLastCalledWith('house');
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAccessibleName('Icon house');

    await userEvent.keyboard('{Enter}');
    dialog = within(await findPanel('Icon'));
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expectAt('server');
    await userEvent.keyboard(' ');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(args.onChange).toHaveBeenLastCalledWith('server');

    await userEvent.click(trigger);
    await findPanel('Icon');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

/**
 * The search ignores case and reads a space as a hyphen; a search with no match says so. The
 * search starts empty on each opening.
 */
export const SearchChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_LIST },
  render: (args) => <IconPicker {...args} />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Icon none' });
    await userEvent.click(trigger);
    const panel = await findPanel('Icon');
    const search = within(panel).getByRole('textbox', { name: 'Search icons' });
    await waitFor(() => expect(search).toHaveFocus());

    await userEvent.type(search, 'arrow down');
    await expect(cellNames(panel)).toEqual(['arrow-down']);
    await userEvent.clear(search);
    await userEvent.type(search, 'ARROW');
    await expect(cellNames(panel)).toEqual(['arrow-down', 'arrow-up']);
    await userEvent.clear(search);
    await userEvent.type(search, 'arrow-up');
    await expect(cellNames(panel)).toEqual(['arrow-up']);

    await userEvent.clear(search);
    await userEvent.type(search, 'zebra');
    await expect(cellNames(panel)).toEqual([]);
    await expect(within(panel).getByRole('status')).toHaveTextContent('No icon matches.');
    // Down with no icon stays in the field.
    await userEvent.keyboard('{ArrowDown}');
    await expect(search).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await userEvent.click(trigger);
    const reopened = await findPanel('Icon');
    await expect(within(reopened).getByRole('textbox')).toHaveValue('');
    await expect(cellNames(reopened)).toHaveLength(30);
  },
};

const SHORT_FAKES = fakeIcons(['house', 'server', 'database']);
const REST_FAKES = fakeIcons(['activity', 'house', 'server-cog', 'zap']);

/**
 * "All icons" loads the rest: the focus stays in the search, "Loading icons…" shows while it
 * waits, a failure says so with a retry, and the loaded icons come after the short list with no
 * name twice, under the search typed before. The button then goes; one load in all.
 */
export const LoadChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_FAKES, loadMore: fn(heldLoad) },
  render: (args) => <IconPicker {...args} />,
  play: async ({ args, canvas }) => {
    pending.length = 0;
    await userEvent.click(canvas.getByRole('button', { name: 'Icon none' }));
    const panel = await findPanel('Icon');
    const dialog = within(panel);
    const search = dialog.getByRole('textbox', { name: 'Search icons' });
    await expect(args.loadMore).not.toHaveBeenCalled();
    await expect(cellNames(panel)).toEqual(['house', 'server', 'database']);

    // "se" finds house, server and database here.
    await userEvent.type(search, 'se');
    await userEvent.click(dialog.getByRole('button', { name: 'All icons' }));
    await expect(args.loadMore).toHaveBeenCalledTimes(1);
    await expect(dialog.getByRole('status')).toHaveTextContent('Loading icons…');
    await expect(dialog.queryByRole('button', { name: 'All icons' })).toBeNull();
    await expect(search).toHaveFocus();

    pending[0]!.reject(new Error('offline'));
    await waitFor(() =>
      expect(dialog.getByRole('status')).toHaveTextContent('The icons could not be loaded.')
    );
    await userEvent.click(dialog.getByRole('button', { name: 'Retry' }));
    await expect(args.loadMore).toHaveBeenCalledTimes(2);
    await expect(dialog.getByRole('status')).toHaveTextContent('Loading icons…');

    pending[1]!.resolve(REST_FAKES);
    await waitFor(() =>
      expect(cellNames(panel)).toEqual(['house', 'server', 'database', 'server-cog'])
    );
    await expect(search).toHaveValue('se');
    await expect(search).toHaveFocus();
    await userEvent.clear(search);
    await expect(cellNames(panel)).toEqual([
      'house',
      'server',
      'database',
      'activity',
      'server-cog',
      'zap',
    ]);
    await expect(dialog.queryByRole('button', { name: /All icons|Retry/ })).toBeNull();
    await expect(statusOf(panel)).toBe('');

    await userEvent.click(dialog.getByRole('button', { name: 'zap' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    const trigger = canvas.getByRole('button', { name: 'Icon zap' });
    await expect(drawn(trigger)).toBe('zap');
    await expect(args.loadMore).toHaveBeenCalledTimes(2);
  },
};

const MANY = fakeIcons(Array.from({ length: 1000 }, (_, index) => `glyph-${index}`));

/** Past 240 matches the grid draws 240 icons and counts the rest; a longer search narrows them. */
export const CapChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_FAKES, loadMore: () => Promise.resolve(MANY) },
  render: (args) => <IconPicker {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Icon none' }));
    const panel = await findPanel('Icon');
    const dialog = within(panel);
    await userEvent.click(dialog.getByRole('button', { name: 'All icons' }));
    await waitFor(() =>
      expect(dialog.getByRole('status')).toHaveTextContent(
        '1,003 icons match. Type more to narrow them down.'
      )
    );
    await expect(cellNames(panel)).toHaveLength(240);
    await userEvent.type(dialog.getByRole('textbox'), 'glyph 99');
    await expect(cellNames(panel)).toHaveLength(11); // glyph-99 and glyph-990 to glyph-999
    await expect(statusOf(panel)).toBe('');
  },
};

/**
 * A value in no list shows a placeholder icon. With `loadMore`, the picker loads the rest once on
 * mount, and a value from it shows its own icon; a value the rest lacks keeps the placeholder.
 */
export const UnknownValueChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_FAKES, loadMore: fn(() => Promise.resolve(REST_FAKES)) },
  render: (args) => (
    <div className="flex gap-3">
      <IconPicker icons={SHORT_FAKES} defaultValue="gone" aria-label="No loader" />
      <IconPicker {...args} defaultValue="zap" aria-label="From the rest" />
      <IconPicker icons={SHORT_FAKES} defaultValue="house" aria-label="Short list" />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const placeholder = canvas.getByRole('button', { name: 'No loader gone' });
    await expect(drawn(placeholder)).toContain('lucide-circle-dashed');
    await expect(drawn(canvas.getByRole('button', { name: 'Short list house' }))).toBe('house');
    const fromRest = canvas.getByRole('button', { name: 'From the rest zap' });
    await waitFor(() => expect(drawn(fromRest)).toBe('zap'));
    await expect(args.loadMore).toHaveBeenCalledTimes(1);

    // Loaded already: the panel has no "All icons" button and lists the rest.
    await userEvent.click(fromRest);
    const panel = await findPanel('From the rest');
    await expect(within(panel).queryByRole('button', { name: 'All icons' })).toBeNull();
    await expect(within(panel).getByRole('button', { name: 'zap' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(args.loadMore).toHaveBeenCalledTimes(1);
  },
};

const ControlledHost = ({ onChange }: { onChange: (name: string) => void }) => {
  const [icon, setIcon] = useState('server');
  return (
    <div className="grid justify-items-start gap-3">
      <button type="button" onClick={() => setIcon('database')}>
        Reset to database
      </button>
      <IconPicker
        icons={SHORT_FAKES}
        value={icon}
        onChange={(next) => {
          onChange(next);
          setIcon(next);
        }}
      />
    </div>
  );
};

/** With `value` held by the host, a pick calls `onChange` and the trigger shows what comes back. */
export const ControlledChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_FAKES, onChange: fn() },
  render: (args) => <ControlledHost onChange={args.onChange!} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Reset to database' }));
    const trigger = canvas.getByRole('button', { name: 'Icon database' });
    await expect(drawn(trigger)).toBe('database');
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.click(trigger);
    const panel = await findPanel('Icon');
    await userEvent.click(within(panel).getByRole('button', { name: 'house' }));
    await expect(args.onChange).toHaveBeenCalledWith('house');
    await expect(canvas.getByRole('button', { name: 'Icon house' })).toBe(trigger);
    await expect(drawn(trigger)).toBe('house');
  },
};

const DOCS_FAKES = fakeIcons(['house', 'book']);

/**
 * The trigger reads the field's name, then the picked icon: a FormRow's label (and its
 * description), the app's `aria-label`, else `labels.label`, "Icon". With no icon it reads
 * "none". The panel is named by the field alone. The labels translate.
 */
export const NamingChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_FAKES },
  render: () => (
    <div className="grid max-w-xl gap-4">
      <FormRow label="Link icon" description="Shown in the sidebar.">
        <IconPicker icons={SHORT_FAKES} defaultValue="server" />
      </FormRow>
      <IconPicker icons={DOCS_FAKES} defaultValue="book" aria-label="Icon, Docs" />
      <IconPicker icons={DOCS_FAKES} defaultValue="book" />
      <IconPicker icons={DOCS_FAKES} />
      <LabelsProvider labels={frenchLabels} locale="fr-FR">
        <IconPicker icons={SHORT_FAKES} defaultValue="server" />
        <IconPicker icons={SHORT_FAKES} />
      </LabelsProvider>
    </div>
  ),
  play: async ({ canvas }) => {
    const closes = async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    };

    const inRow = canvas.getByRole('button', { name: 'Link icon server' });
    await expect(inRow).toHaveAccessibleDescription('Shown in the sidebar.');
    await userEvent.click(inRow);
    await findPanel('Link icon');
    await closes();

    await userEvent.click(canvas.getByRole('button', { name: 'Icon, Docs book' }));
    await findPanel('Icon, Docs');
    await closes();

    await userEvent.click(canvas.getByRole('button', { name: 'Icon book' }));
    await findPanel('Icon');
    await closes();
    await expect(canvas.getByRole('button', { name: 'Icon none' })).toBeVisible();

    await expect(canvas.getByRole('button', { name: 'Icône aucune' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Icône server' }));
    const panel = await findPanel('Icône');
    const search = within(panel).getByRole('textbox', { name: 'Rechercher une icône' });
    await userEvent.type(search, 'zebra');
    await expect(statusOf(panel)).toBe('Aucune icône ne correspond.');
  },
};

/** On a phone, the open panel stays in the viewport and the page does not scroll sideways. */
export const MobileChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_LIST, defaultValue: 'server' },
  globals: mobileViewport,
  render: (args) => <IconPicker {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Icon server' }));
    const panel = await findPanel('Icon');
    const box = panel.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(0);
    await expect(box.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
    expectNoHorizontalOverflow();
    expectNoHorizontalOverflow(panel);
  },
};

/** The arrows follow the reading direction: in right to left, ArrowLeft goes to the next icon. */
export const RightToLeftChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { icons: SHORT_LIST },
  render: () => bothDirections(() => <IconPicker icons={SHORT_LIST} defaultValue="server" />),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      await userEvent.click(within(directionBox(canvasElement, dir)).getByRole('button'));
      const dialog = within(await findPanel('Icon'));
      await waitFor(() => expect(dialog.getByRole('textbox')).toHaveFocus());
      await userEvent.keyboard('{ArrowDown}');
      await expect(dialog.getByRole('button', { name: 'server' })).toHaveFocus();
      await userEvent.keyboard(dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}');
      await expect(dialog.getByRole('button', { name: 'database' })).toHaveFocus();
      await userEvent.keyboard(dir === 'rtl' ? '{ArrowRight}' : '{ArrowLeft}');
      await userEvent.keyboard(dir === 'rtl' ? '{ArrowRight}' : '{ArrowLeft}');
      await expect(dialog.getByRole('button', { name: 'house' })).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    }
  },
};
