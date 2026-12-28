import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box, LayoutDashboard, Layers, Settings, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Shell } from '../layout/Shell';
import { Sidebar } from '../layout/Sidebar';
import { Topbar } from '../layout/Topbar';
import { Navbar } from '../navigation/Navbar';
import {
  expectNoHorizontalOverflow,
  keyToEnd,
  mobileViewport,
  portalDocsParams,
} from '../storybook-helpers';
import { scrimLook, themeColor } from '../storybook-motion';
import { Button } from '../ui/Button';
import {
  Customizer,
  CUSTOMIZER_DEFAULT_VALUE,
  type CustomizerPreset,
  type CustomizerProps,
  type CustomizerValue,
} from './Customizer';
import {
  applyAppearance,
  COSMOS_SYSTEM_THEME,
  COSMOS_THEMES,
  type CosmosAccent,
  type CosmosRadius,
  type CosmosTextSize,
} from './appearance';
import { LabelsProvider } from '../labels/LabelsProvider';

const base: CustomizerValue = { ...CUSTOMIZER_DEFAULT_VALUE };

const PRESETS: CustomizerPreset[] = [
  {
    id: 'cosmos',
    label: 'Cosmos',
    value: { theme: 'light', accent: 'blue', font: 'outfit', density: 'default' },
  },
  { id: 'night-ops', label: 'Night ops', value: { theme: 'dark', accent: 'teal' } },
  { id: 'sand', label: 'Sand', value: { theme: 'sand', accent: 'orange' } },
];

// The host owns the value: this keeps it, and passes every change on to the story's `onChange`.
const Controlled = (args: CustomizerProps) => {
  const [value, setValue] = useState(args.value);
  return (
    <Customizer
      {...args}
      value={value}
      onChange={(next) => {
        setValue(next);
        args.onChange(next);
      }}
    />
  );
};

const meta = {
  title: 'Settings/Customizer',
  component: Customizer,
  parameters: portalDocsParams.lg(),
  tags: ['autodocs'],
  args: { open: true, onClose: fn(), value: base, onChange: fn() },
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof Customizer>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── Stories ──────────────────────────────────────────────────────────────────

/** The panel open, with the Cosmos defaults. It holds the choice only: the host applies it. */
export const Default: Story = {};

/** `presets` adds a section of starting points; the one that matches the value shows as selected. */
export const WithPresets: Story = { args: { presets: PRESETS } };

/** A host with a fixed layout leaves the layout, sidebar and container sections out of `sections`. */
export const WithSectionsHidden: Story = {
  args: { sections: ['theme', 'accent', 'font', 'textSize', 'density', 'radius', 'direction'] },
};

/** `help` adds a `?` after each section heading, whose tooltip says what the section changes. */
export const WithHelp: Story = {
  args: { help: true },
  // The first tooltip open, to show it.
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Customize' });
    await userEvent.hover(within(dialog).getAllByRole('button', { name: 'Help' })[0]);
  },
};

/**
 * `variant="sliders"` picks the text size, the density and the corner radius on a slider with a
 * stop per value: the heading's row shows the current one, the track marks the one Reset returns
 * to. With `COSMOS_SYSTEM_THEME` in `themes`, System is a switch on the Theme row.
 */
export const Sliders: Story = {
  args: {
    variant: 'sliders',
    help: true,
    themes: [COSMOS_SYSTEM_THEME, ...COSMOS_THEMES],
    value: { ...base, textSize: 'lg', density: 'compact', radius: 'sm' },
  },
};

/**
 * With System on, the card of the theme the device resolves to is marked (from `systemThemes`,
 * light and dark by default), and follows the device; picking a card turns System off.
 */
export const SlidersFollowingTheSystem: Story = {
  args: { ...Sliders.args, value: { ...base, theme: 'system' } },
};

/** On a phone the panel takes the whole width. */
const mobile: Story = {
  args: { presets: PRESETS },
  globals: mobileViewport,
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    expectNoHorizontalOverflow();
  },
};

export const SlidersMobileChecks: Story = {
  ...Sliders,
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    expectNoHorizontalOverflow();
  },
};

// ── In an app ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'cosmos-customizer-story';
// What `applyAppearance` writes on `<html>`, put back when the story goes away.
const ROOT_ATTRIBUTES = [
  'class',
  'data-accent',
  'data-font',
  'data-text-size',
  'data-density',
  'data-radius',
  'data-motion',
  'dir',
];

// The page as it is now (the toolbar's theme, accent… ), so the story starts from what is shown.
const valueOfPage = (): CustomizerValue => {
  const root = document.documentElement;
  return {
    ...CUSTOMIZER_DEFAULT_VALUE,
    theme:
      (['sand', 'dark', 'deep-blue'] as const).find((t) => root.classList.contains(t)) ?? 'light',
    accent: (root.dataset.accent as CosmosAccent | undefined) ?? 'blue',
    textSize: (root.dataset.textSize as CosmosTextSize | undefined) ?? 'md',
    radius: (root.dataset.radius as CosmosRadius | undefined) ?? 'default',
    motion: root.dataset.motion === 'reduced' ? 'reduced' : 'full',
    direction: root.dir === 'rtl' ? 'rtl' : 'ltr',
  };
};

const readStored = (): CustomizerValue => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...valueOfPage(), ...(JSON.parse(stored) as CustomizerValue) };
  } catch {
    // Storage blocked, or a value that isn't JSON: start from the page.
  }
  return valueOfPage();
};

const store = (value: CustomizerValue) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: the choice lasts until the page closes.
  }
};

const OpenButton = ({ onClick }: { onClick: () => void }) => (
  <Button variant="secondary" size="sm" icon={SlidersHorizontal} onClick={onClick}>
    Customize
  </Button>
);

const Page = () => (
  <div className="p-6">
    <h2 className="text-2xl font-semibold text-[var(--color-text-primary)]">Overview</h2>
    <div className="mt-4 grid grid-cols-3 gap-4">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div
          key={n}
          className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-6"
        >
          <p className="text-2xs tracking-wider text-[var(--color-text-muted)] uppercase">
            Card {n}
          </p>
          <p className="text-brand-600 dark:text-brand-400 mt-2 text-3xl font-bold">{n * 12}</p>
        </div>
      ))}
    </div>
  </div>
);

// What a host does with the value: `applyAppearance` for the page, and the rest as props of the
// Shell and the Sidebar. The Customizer sits beside the Shell, so swapping the layout never
// re-creates it.
const App = () => {
  const [value, setValue] = useState(readStored);
  const [open, setOpen] = useState(false);

  // `applyAppearance` leaves the document changed: put it back for the next story.
  useEffect(() => {
    const root = document.documentElement;
    const before = ROOT_ATTRIBUTES.map((name) => [name, root.getAttribute(name)] as const);
    return () =>
      before.forEach(([name, attribute]) =>
        attribute === null ? root.removeAttribute(name) : root.setAttribute(name, attribute)
      );
  }, []);
  useEffect(() => applyAppearance(value), [value]);

  const change = (next: CustomizerValue) => {
    setValue(next);
    store(next);
  };
  const { layout, sidebar, container } = { ...CUSTOMIZER_DEFAULT_VALUE, ...value };
  const customize = <OpenButton onClick={() => setOpen(true)} />;

  return (
    <>
      <Shell
        container={container}
        sidebarCollapsed={sidebar === 'collapsed' || sidebar === 'hover'}
        onCollapsedChange={(collapsed) =>
          change({ ...value, sidebar: collapsed ? 'collapsed' : 'expanded' })
        }
        // The compact sidebar has no collapsed state: its hamburger would do nothing.
        collapseControl={sidebar === 'compact' ? 'sidebar' : 'topbar'}
        topbar={
          layout === 'horizontal' ? (
            <Navbar>
              <Navbar.Brand>
                <span className="ms-2 text-lg font-semibold text-gray-900 dark:text-white">
                  Cosmos
                </span>
                <Navbar.Items>
                  <Navbar.Item active href="#">
                    Dashboard
                  </Navbar.Item>
                  <Navbar.Item href="#">Library</Navbar.Item>
                  <Navbar.Item href="#">Settings</Navbar.Item>
                </Navbar.Items>
              </Navbar.Brand>
              <Navbar.Actions>{customize}</Navbar.Actions>
            </Navbar>
          ) : (
            <Topbar pageTitle="Dashboard" endActions={customize} />
          )
        }
        sidebar={
          layout === 'horizontal' ? undefined : (
            <Sidebar
              variant={sidebar === 'compact' ? 'compact' : 'default'}
              expandOnHover={sidebar === 'hover' ? 'overlay' : false}
            >
              <Sidebar.Brand
                logo={<Box className="h-5 w-5" />}
                title="Cosmos"
                subtitle="Design system"
              />
              <div className="py-3">
                <Sidebar.Item icon={LayoutDashboard} label="Dashboard" active />
                <Sidebar.Item icon={Layers} label="Library" />
                <Sidebar.Item icon={Settings} label="Settings" />
              </div>
            </Sidebar>
          )
        }
      >
        <Page />
      </Shell>
      <Customizer
        open={open}
        onClose={() => setOpen(false)}
        value={value}
        onChange={change}
        presets={PRESETS}
      />
    </>
  );
};

/**
 * The whole wiring. The value is kept in `localStorage` and applied on every change:
 * `applyAppearance` for the theme, accent, font, text size, density, radius, animations and
 * direction; `container`, the sidebar mode (`sidebarCollapsed`, `expandOnHover`, `variant`) and the
 * layout (a `Navbar` in place of the `Sidebar`) as props of `Shell` and `Sidebar`.
 */
export const InAnApp: Story = {
  parameters: portalDocsParams.full(),
  render: () => <App />,
};

// ── Interaction tests ────────────────────────────────────────────────────────

const panel = () => within(document.body).getByRole('dialog', { name: 'Customize' });
const group = (name: string) => within(panel()).getByRole('radiogroup', { name });
// The font is a select, the other sections are radio groups.
const choose = async (groupName: string, option: string) => {
  const select = within(panel()).queryByRole('combobox', { name: groupName });
  if (select) return userEvent.selectOptions(select, option);
  return userEvent.click(within(group(groupName)).getByRole('radio', { name: option }));
};

export const EachOptionCallsOnChange: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ args }) => {
    const steps: [group: string, option: string, patch: Partial<CustomizerValue>][] = [
      ['Theme', 'Deep Blue', { theme: 'deep-blue' }],
      ['Accent color', 'Teal', { accent: 'teal' }],
      ['Font', 'Inter', { font: 'inter' }],
      ['Text size', 'Large', { textSize: 'lg' }],
      ['Density', 'Compact', { density: 'compact' }],
      ['Corner radius', 'Large', { radius: 'lg' }],
      ['Animations', 'Reduced', { motion: 'reduced' }],
      ['Direction', 'Right to left', { direction: 'rtl' }],
      ['Layout', 'Horizontal', { layout: 'horizontal' }],
      ['Sidebar', 'Compact', { sidebar: 'compact' }],
      ['Sidebar', 'On hover', { sidebar: 'hover' }],
      ['Container', 'Boxed', { container: 'boxed' }],
    ];
    let expected = base;
    for (const [groupName, option, patch] of steps) {
      await choose(groupName, option);
      // The whole new value, not the field.
      expected = { ...expected, ...patch };
      await expect(args.onChange).toHaveBeenLastCalledWith(expected);
    }
    await expect(args.onChange).toHaveBeenCalledTimes(steps.length);
  },
};

export const SectionsAreInTheDocumentedOrder: Story = {
  tags: ['!dev', '!autodocs'],
  args: { presets: PRESETS },
  play: async () => {
    const names = [...panel().querySelectorAll('[role="radiogroup"], select')]
      .map((el) => el.getAttribute('aria-labelledby'))
      .map((id) => document.getElementById(id ?? '')?.textContent);
    await expect(names).toEqual([
      'Presets',
      'Theme',
      'Accent color',
      'Font',
      'Text size',
      'Density',
      'Corner radius',
      'Animations',
      'Direction',
      'Layout',
      'Sidebar',
      'Container',
    ]);
  },
};

export const PresetMergesItsValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    presets: PRESETS,
    onChange: fn(),
    value: { ...base, textSize: 'lg' as const, font: 'inter' as const },
  },
  play: async ({ args }) => {
    await choose('Presets', 'Night ops');
    // Its fields over the current value; the others are kept.
    await expect(args.onChange).toHaveBeenLastCalledWith({
      ...args.value,
      theme: 'dark',
      accent: 'teal',
    });
  },
};

export const PresetMatchingTheValueIsSelected: Story = {
  tags: ['!dev', '!autodocs'],
  args: { presets: PRESETS, value: { ...base, theme: 'dark', accent: 'teal' } },
  play: async () => {
    const presets = within(group('Presets'));
    await expect(presets.getByRole('radio', { name: 'Night ops' })).toBeChecked();
    await expect(presets.getByRole('radio', { name: 'Cosmos' })).not.toBeChecked();
    await expect(presets.getByRole('radio', { name: 'Sand' })).not.toBeChecked();
    // One more field than the preset sets: still the preset's own fields all match.
    await choose('Font', 'Inter');
    await expect(presets.getByRole('radio', { name: 'Night ops' })).toBeChecked();
    await choose('Accent color', 'Rose');
    await expect(presets.getByRole('radio', { name: 'Night ops' })).not.toBeChecked();
  },
};

export const NoPresetsNoSection: Story = {
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await expect(within(panel()).queryByRole('radiogroup', { name: 'Presets' })).toBeNull();
    await expect(group('Theme')).toBeVisible();
  },
};

export const ResetRestoresTheDefaultValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    onChange: fn(),
    value: { ...base, theme: 'dark', accent: 'teal', layout: 'horizontal' },
    defaultValue: { ...base, theme: 'sand', accent: 'orange' },
  },
  play: async ({ args }) => {
    await userEvent.click(within(panel()).getByRole('button', { name: 'Reset' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(args.defaultValue);
  },
};

export const ResetFallsBackToTheCosmosDefaults: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), value: { ...base, theme: 'dark', direction: 'rtl', radius: 'none' } },
  play: async ({ args }) => {
    await userEvent.click(within(panel()).getByRole('button', { name: 'Reset' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(CUSTOMIZER_DEFAULT_VALUE);
  },
};

// `navigator.clipboard.writeText` rejects in the vitest browser sandbox (no user gesture, no
// permission): stub it for the duration of the test, as the Clipboard stories do.
const stubClipboard = (writeText: (text: string) => Promise<void>) => {
  const original = navigator.clipboard;
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  return () =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: original });
};

export const CopyWritesTheValueAsJson: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: { ...base, theme: 'dark', accent: 'teal', container: 'boxed' } },
  play: async ({ args }) => {
    const writeText = fn(() => Promise.resolve());
    const restore = stubClipboard(writeText);
    try {
      await userEvent.click(within(panel()).getByRole('button', { name: 'Copy config' }));
      await expect(writeText).toHaveBeenCalledWith(JSON.stringify(args.value, null, 2));
      // Said politely, to a screen reader, and gone after a moment.
      await expect(within(panel()).getByRole('status')).toHaveTextContent('Copied');
    } finally {
      restore();
    }
  },
};

/** Plain http: the browser gives no `navigator.clipboard`. `copies` is what the fallback answers. */
const stubPlainHttp = (copies: boolean) => {
  const clipboard = navigator.clipboard;
  const execCommand = document.execCommand;
  const selected: string[] = [];
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  document.execCommand = () => {
    const field = document.activeElement;
    if (field instanceof HTMLTextAreaElement) {
      selected.push(field.value.slice(field.selectionStart, field.selectionEnd));
    }
    return copies;
  };
  return {
    selected,
    restore: () => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard });
      document.execCommand = execCommand;
    },
  };
};

export const CopyFallsBackOverPlainHttp: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: { ...base, theme: 'dark', accent: 'teal' } },
  play: async ({ args }) => {
    const browser = stubPlainHttp(true);
    try {
      const button = within(panel()).getByRole('button', { name: 'Copy config' });
      await userEvent.click(button);
      await waitFor(() => expect(within(panel()).getByRole('status')).toHaveTextContent('Copied'));
      await expect(browser.selected).toEqual([JSON.stringify(args.value, null, 2)]);
      await expect(button).toHaveFocus();
    } finally {
      browser.restore();
    }
  },
};

/** Neither way copies: the button shows it, says it, and comes back to rest. */
export const CopyShowsAndAnnouncesAFailure: Story = {
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const browser = stubPlainHttp(false);
    try {
      const button = within(panel()).getByRole('button', { name: 'Copy config' });
      await userEvent.click(button);
      await waitFor(() => expect(button).toHaveTextContent('Could not copy'));
      await expect(button.querySelector('svg')).toHaveClass('lucide-x');
      await expect(within(panel()).getByRole('status')).toHaveTextContent('Could not copy');
      await waitFor(() => expect(button).toHaveTextContent('Copy config'));
      await expect(button.querySelector('svg')).toHaveClass('lucide-copy');
    } finally {
      browser.restore();
    }
  },
};

export const SectionsHidesTheOnesLeftOut: Story = {
  tags: ['!dev', '!autodocs'],
  args: { presets: PRESETS, sections: ['theme', 'accent', 'direction'] },
  play: async () => {
    const shown = within(panel())
      .getAllByRole('radiogroup')
      .map((el) => document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent);
    await expect(shown).toEqual(['Theme', 'Accent color', 'Direction']);
  },
};

// ── Help ─────────────────────────────────────────────────────────────────────

const HELP: [section: string, text: string][] = [
  ['Presets', 'Starting points that set several choices at once.'],
  [
    'Theme',
    'The colors of the whole interface. System follows the light or dark mode of your device.',
  ],
  ['Accent color', 'The color of buttons, links, the current page and selections.'],
  ['Font', 'The typeface of the whole interface.'],
  ['Text size', 'Scales every text of the interface, menus and tables included.'],
  ['Density', 'The space inside rows, fields and buttons. Compact fits more on the screen.'],
  ['Corner radius', 'How round the corners of cards, buttons and fields are.'],
  ['Animations', 'Animations and transitions. Reduced keeps only what helps you follow a change.'],
  ['Direction', 'The reading direction: left to right, or right to left for Arabic or Hebrew.'],
  ['Layout', 'Where the navigation sits: a sidebar down the side, or a bar across the top.'],
  [
    'Sidebar',
    'How the sidebar shows: open, folded to its icons, opening on hover, or icons over labels.',
  ],
  [
    'Container',
    'Whether pages use the whole width of the window or a centered column of a fixed width.',
  ],
];

const helpButtons = () => within(panel()).queryAllByRole('button', { name: 'Help' });

/**
 * Each section has one help button after its heading, in the panel's order, whose tooltip holds
 * the section's text; the heading alone still names the picker.
 */
export const WithHelpChecks: Story = {
  ...WithHelp,
  args: { help: true, presets: PRESETS },
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const buttons = helpButtons();
    await expect(buttons).toHaveLength(HELP.length);
    for (const [index, [section, text]] of HELP.entries()) {
      const button = buttons[index];
      await expect(button).toHaveAccessibleDescription(text);
      // The heading on the button's row is the section's.
      const row = button.closest('div.flex')!.parentElement!;
      await expect(row.querySelector('p')).toHaveTextContent(section);
    }
    await expect(group('Theme')).toBeVisible();
    await expect(within(panel()).getByRole('combobox', { name: 'Font' })).toBeVisible();

    await userEvent.hover(buttons[5]);
    const tooltip = within(document.body)
      .getAllByRole('tooltip')
      .find((tip) => tip.textContent === HELP[5][1])!;
    await waitFor(() => expect(tooltip).toBeVisible());
  },
};

/** A hidden section shows no help: only the shown ones have a `?`. */
export const HelpOfHiddenSectionsIsNotShown: Story = {
  tags: ['!dev', '!autodocs'],
  args: { help: true, sections: ['theme', 'accent', 'direction'] },
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const descriptions = helpButtons().map(
      (button) =>
        document.getElementById(button.getAttribute('aria-describedby') ?? '')?.textContent
    );
    await expect(descriptions).toEqual(
      HELP.filter(([section]) => ['Theme', 'Accent color', 'Direction'].includes(section)).map(
        ([, text]) => text
      )
    );
  },
};

/** Without `help`, no section has a `?`. */
export const NoHelpByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: { presets: PRESETS },
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    await expect(helpButtons()).toHaveLength(0);
  },
};

// ── Sliders ──────────────────────────────────────────────────────────────────

const slider = (name: string) => within(panel()).getByRole('slider', { name });
// The Slider's own box: the handle, its positioning span, the Radix root, the box.
const sliderBox = (name: string) => slider(name).parentElement!.parentElement!.parentElement!;
// The current stop, on the heading's row.
const shownStop = (name: string) => sliderBox(name).querySelector('bdi')!.textContent;
const referenceLabel = (name: string) =>
  sliderBox(name).querySelector('span[data-slider-reference]:not([data-slider-tick])');

/**
 * Text size, density and corner radius are sliders named by their heading, the heading's row shows
 * the current stop and the track marks the default; animations and direction stay segmented.
 */
export const SlidersChecks: Story = {
  ...Sliders,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    for (const [name, stop, reference] of [
      ['Text size', 'Large', 'Default'],
      ['Density', 'Compact', 'Default'],
      ['Corner radius', 'Small', 'Default'],
    ]) {
      await expect(slider(name)).toHaveAttribute('aria-valuetext', stop);
      await expect(shownStop(name)).toBe(stop);
      await expect(referenceLabel(name)).toHaveTextContent(reference);
      await expect(within(panel()).queryByRole('radiogroup', { name })).toBeNull();
    }
    // Every stop has its tick: four text sizes, three densities, four radii.
    await expect(sliderBox('Text size').querySelectorAll('[data-slider-tick]')).toHaveLength(4);
    await expect(sliderBox('Density').querySelectorAll('[data-slider-tick]')).toHaveLength(3);
    await expect(group('Animations')).toBeVisible();
    await expect(group('Direction')).toBeVisible();
    // The sliders take their help, after the heading.
    await expect(helpButtons()).toHaveLength(11);
    // Their headings take the color of the other section headings.
    const heading = document.getElementById(group('Theme').getAttribute('aria-labelledby') ?? '')!;
    for (const name of ['Text size', 'Density', 'Corner radius']) {
      const title = within(sliderBox(name)).getByText(name);
      await expect(getComputedStyle(title).color).toBe(getComputedStyle(heading).color);
    }
  },
};

/** The arrow keys move one stop, and `onChange` gets the stop's id; Reset moves the handle back. */
export const SlidersMoveByStopAndReset: Story = {
  ...Sliders,
  tags: ['!dev', '!autodocs'],
  args: { ...Sliders.args, onChange: fn() },
  play: async ({ args }) => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const handle = slider('Text size');
    handle.focus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(args.onChange).toHaveBeenLastCalledWith({ ...args.value, textSize: 'xl' });
    await expect(handle).toHaveAttribute('aria-valuetext', 'Extra large');
    await expect(shownStop('Text size')).toBe('Extra large');

    slider('Density').focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      ...args.value,
      textSize: 'xl',
      density: 'default',
    });

    await userEvent.click(within(panel()).getByRole('button', { name: 'Reset' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(CUSTOMIZER_DEFAULT_VALUE);
    for (const name of ['Text size', 'Density', 'Corner radius']) {
      await expect(slider(name)).toHaveAttribute('aria-valuetext', 'Default');
    }
  },
};

/** The stop the track marks is `defaultValue`'s, then the Cosmos default's. */
export const SlidersMarkTheDefaultValue: Story = {
  ...Sliders,
  tags: ['!dev', '!autodocs'],
  args: {
    ...Sliders.args,
    defaultValue: { theme: 'light', accent: 'blue', textSize: 'lg', radius: 'none' },
  },
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    await expect(referenceLabel('Text size')).toHaveTextContent('Large');
    // At an end of the track, the end label is the reference's.
    await expect(referenceLabel('Corner radius')).toHaveTextContent('None');
    await expect(referenceLabel('Density')).toHaveTextContent('Default');
  },
};

// What the device asks for in the test browser, as the switch reads it.
const resolvedSystemTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

/**
 * The System switch sets `system`; off, it sets the theme the system resolves to, so the page does
 * not change; picking a card turns it off. System is no longer a card.
 */
export const SlidersSystemSwitch: Story = {
  ...Sliders,
  tags: ['!dev', '!autodocs'],
  args: { ...Sliders.args, onChange: fn() },
  play: async ({ args }) => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const system = within(panel()).getByRole('switch', { name: 'System' });
    await expect(within(group('Theme')).queryByRole('radio', { name: 'System' })).toBeNull();
    await expect(within(group('Theme')).getAllByRole('radio')).toHaveLength(4);
    await expect(system).not.toBeChecked();

    await userEvent.click(system);
    await expect(args.onChange).toHaveBeenLastCalledWith({ ...args.value, theme: 'system' });
    await expect(system).toBeChecked();
    // The card of the theme the system resolves to is the marked one.
    await expect(within(group('Theme')).getByRole('radio', { checked: true })).toHaveAccessibleName(
      resolvedSystemTheme() === 'dark' ? 'Dark' : 'Light'
    );

    await userEvent.click(system);
    await expect(args.onChange).toHaveBeenLastCalledWith({
      ...args.value,
      theme: resolvedSystemTheme(),
    });
    await expect(system).not.toBeChecked();

    await userEvent.click(system);
    await expect(system).toBeChecked();
    await choose('Theme', 'Sand');
    await expect(args.onChange).toHaveBeenLastCalledWith({ ...args.value, theme: 'sand' });
    await expect(system).not.toBeChecked();
  },
};

// A device color scheme the story sets: `window.matchMedia` answers the `prefers-color-scheme`
// queries from it, and tells their listeners when it changes. The other queries go through.
const fakeColorScheme = () => {
  const real = window.matchMedia.bind(window);
  const listeners = new Set<EventListener>();
  let dark = false;
  window.matchMedia = (query: string) =>
    query.includes('prefers-color-scheme')
      ? ({
          media: query,
          matches: query.includes('dark') ? dark : !dark,
          addEventListener: (_type: string, listener: EventListener) => listeners.add(listener),
          removeEventListener: (_type: string, listener: EventListener) =>
            listeners.delete(listener),
        } as unknown as MediaQueryList)
      : real(query);
  return {
    setDark: (next: boolean) => {
      dark = next;
      listeners.forEach((listener) => listener(new Event('change')));
    },
    restore: () => {
      window.matchMedia = real;
    },
  };
};
let colorScheme: ReturnType<typeof fakeColorScheme> | undefined;

/**
 * System on marks the card `systemThemes` resolves to, and the mark follows the device; off sets
 * that theme; picking the marked card turns System off too.
 */
export const SlidersFollowingTheSystemChecks: Story = {
  ...SlidersFollowingTheSystem,
  tags: ['!dev', '!autodocs'],
  args: {
    ...SlidersFollowingTheSystem.args,
    value: { ...base, theme: 'system', systemThemes: { light: 'sand', dark: 'deep-blue' } },
    onChange: fn(),
  },
  beforeEach: () => {
    colorScheme = fakeColorScheme();
    return () => colorScheme?.restore();
  },
  play: async ({ args }) => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const system = within(panel()).getByRole('switch', { name: 'System' });
    const marked = () => within(group('Theme')).getAllByRole('radio', { checked: true });
    await expect(system).toBeChecked();
    await expect(marked()).toEqual([within(group('Theme')).getByRole('radio', { name: 'Sand' })]);

    // The device turns dark: the mark moves, and the value stays `system`.
    colorScheme!.setDark(true);
    await waitFor(() => expect(marked()[0]).toHaveAccessibleName('Deep Blue'));
    await expect(marked()).toHaveLength(1);
    await expect(args.onChange).not.toHaveBeenCalled();

    // Off: the theme on screen, so the page does not change.
    await userEvent.click(system);
    await expect(args.onChange).toHaveBeenLastCalledWith({ ...args.value, theme: 'deep-blue' });
    await expect(system).not.toBeChecked();

    // On again, then a click on the marked card: that theme, and System off.
    await userEvent.click(system);
    await expect(system).toBeChecked();
    await choose('Theme', 'Deep Blue');
    await expect(args.onChange).toHaveBeenLastCalledWith({ ...args.value, theme: 'deep-blue' });
    await expect(system).not.toBeChecked();
  },
};

/** Without `COSMOS_SYSTEM_THEME` in `themes` there is no switch; `segments` keeps System a card. */
export const SystemSwitchOnlyUnderSlidersWithSystem: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'sliders', themes: COSMOS_THEMES },
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    await expect(within(panel()).queryByRole('switch')).toBeNull();
    await expect(within(group('Theme')).getAllByRole('radio')).toHaveLength(4);
  },
};

export const SegmentsKeepSystemACard: Story = {
  tags: ['!dev', '!autodocs'],
  args: { themes: [COSMOS_SYSTEM_THEME, ...COSMOS_THEMES] },
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    await expect(within(panel()).queryByRole('switch')).toBeNull();
    await expect(within(group('Theme')).getByRole('radio', { name: 'System' })).toBeVisible();
  },
};

/** In right to left the sliders run from the end side, and the marked default follows. */
export const SlidersRunFromTheRightInRightToLeft: Story = {
  ...Sliders,
  tags: ['!dev', '!autodocs'],
  globals: { direction: 'rtl' },
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const box = sliderBox('Text size');
    const track = box.querySelector('[data-orientation="horizontal"]')!.getBoundingClientRect();
    const small = within(box).getByText('Small').getBoundingClientRect();
    const reference = referenceLabel('Text size')!.getBoundingClientRect();
    // The smallest stop is on the right, the default a third of the way from it.
    await expect(Math.abs(small.right - track.right)).toBeLessThan(1);
    const center = (rect: DOMRect) => rect.left + rect.width / 2;
    await expect(center(reference)).toBeGreaterThan(center(track));
    await expect(center(reference)).toBeLessThan(small.left);
  },
};

// ── Focus and direction ──────────────────────────────────────────────────────

// A host that applies the direction to the page, as it should: `dir` flips under the open panel.
const AppliesDirection = (args: CustomizerProps) => {
  const [value, setValue] = useState<CustomizerValue>({
    ...args.value,
    direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
  });
  useEffect(() => {
    const before = document.documentElement.getAttribute('dir');
    return () => {
      if (before === null) document.documentElement.removeAttribute('dir');
      else document.documentElement.setAttribute('dir', before);
    };
  }, []);
  useEffect(() => applyAppearance(value), [value]);
  return <Customizer {...args} value={value} onChange={setValue} />;
};

export const SwitchingDirectionKeepsTheFocusInThePanel: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => <AppliesDirection {...args} />,
  play: async () => {
    const root = document.documentElement;
    const from = root.dir === 'rtl' ? 'Right to left' : 'Left to right';
    const to = root.dir === 'rtl' ? 'Left to right' : 'Right to left';
    for (const option of [to, from]) {
      await choose('Direction', option);
      await expect(root.dir).toBe(option === 'Right to left' ? 'rtl' : '');
      const radio = within(group('Direction')).getByRole('radio', { name: option });
      await expect(radio).toBeChecked();
      // The page re-rendered under the other direction, and the focus stayed where it was.
      await expect(radio).toHaveFocus();
      await expect(panel()).toContainElement(document.activeElement as HTMLElement);
    }
  },
};

export const RightToLeftPanelSitsOnTheLeft: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { direction: 'rtl' },
  play: async () => {
    const box = panel().getBoundingClientRect();
    // The end side of the line is the left one under `dir="rtl"`.
    await expect(box.left).toBe(0);
    await expect(box.right).toBeLessThan(window.innerWidth);
  },
};

export const LeftToRightPanelSitsOnTheRight: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { direction: 'ltr' },
  play: async () => {
    const box = panel().getBoundingClientRect();
    await expect(box.right).toBe(window.innerWidth);
    await expect(box.left).toBeGreaterThan(0);
  },
};

// ── The wiring story ─────────────────────────────────────────────────────────

export const InAnAppAppliesTheChoice: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.full(),
  render: () => <App />,
  play: async ({ canvas }) => {
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Customize' }));
      await expect(canvas.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();

      await choose('Theme', 'Sand');
      await expect(document.documentElement).toHaveClass('sand');
      await choose('Accent color', 'Teal');
      await expect(document.documentElement).toHaveAttribute('data-accent', 'teal');
      await choose('Density', 'Compact');
      await expect(document.documentElement).toHaveAttribute('data-density', 'compact');
      await choose('Corner radius', 'Large');
      await expect(document.documentElement).toHaveAttribute('data-radius', 'lg');

      // Horizontal: a Navbar takes the place of the Sidebar.
      await choose('Layout', 'Horizontal');
      await waitFor(() =>
        expect(canvas.queryByRole('navigation', { name: 'Main navigation' })).toBeNull()
      );
      await choose('Layout', 'Vertical');
      await expect(canvas.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();

      await choose('Container', 'Boxed');

      // The value is kept for the next visit.
      await expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({
        theme: 'sand',
        accent: 'teal',
        density: 'compact',
        radius: 'lg',
        container: 'boxed',
      });
    } finally {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Nothing was stored.
      }
    }
  },
};

// ── Scrim ────────────────────────────────────────────────────────────────────

/** `backdrop` picks the scrim behind the panel: dim by default, `blur` blurs the page. */
export const BackdropPropPicksTheScrim: Story = {
  tags: ['!dev', '!autodocs'],
  args: { backdrop: 'blur' },
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const scrim = document.body.querySelector<HTMLElement>('[data-slot="backdrop"]')!;
    await expect(scrimLook(scrim)).toEqual({
      colour: themeColor('--color-scrim-blur'),
      filter: 'blur(8px)',
    });
  },
};

/** Without `backdrop`, dim: the colour alone. */
export const ScrimIsDimByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await within(document.body).findByRole('dialog', { name: 'Customize' });
    const scrim = document.body.querySelector<HTMLElement>('[data-slot="backdrop"]')!;
    await expect(scrimLook(scrim)).toEqual({
      colour: themeColor('--color-scrim-dim'),
      filter: 'none',
    });
  },
};

/** The provider writes the panel's texts and the names of the options, and the customizer's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <LabelsProvider
      labels={{
        customizer: {
          title: 'Personnaliser',
          subtitle: "Les changements s'appliquent aussitôt.",
          reset: 'Réinitialiser',
          copyConfig: 'Copier la configuration',
          theme: 'Thème',
          layoutVertical: 'Verticale',
          layoutHorizontal: 'Horizontale',
          directionLtr: 'De gauche à droite',
          directionRtl: 'De droite à gauche',
        },
        appearance: { themeLight: 'Clair', radiusLarge: 'Grand' },
      }}
    >
      <Customizer {...args} labels={{ reset: 'Remettre' }} />
    </LabelsProvider>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Personnaliser' });
    const scope = within(dialog);
    await expect(scope.getByText("Les changements s'appliquent aussitôt.")).toBeVisible();
    await expect(scope.getByText('Thème')).toBeVisible();
    await expect(scope.getByText('Clair')).toBeVisible();
    await expect(scope.getByText('Verticale')).toBeVisible();
    await expect(scope.getByText('De gauche à droite')).toBeVisible();
    await expect(scope.getByRole('button', { name: 'Copier la configuration' })).toBeVisible();
    // The customizer's own label wins over the provider's.
    await expect(scope.getByRole('button', { name: 'Remettre' })).toBeVisible();
    await expect(scope.queryByRole('button', { name: 'Réinitialiser' })).toBeNull();
  },
};
