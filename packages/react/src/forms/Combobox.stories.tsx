import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import {
  bothDirections,
  expectActiveOptionInView,
  expectBelow,
  expectFocusBorder,
  expectHoverKeepsScroll,
  expectInViewport,
  expectListFollowsArrows,
  expectMirrored,
  expectOutsideClip,
  expectPlaceholderContrast,
  expectRefFocuses,
  inEachTheme,
  mobileLandscapeViewport,
  scrollAnchor,
} from '../storybook-helpers';
import { Combobox, type ComboboxOption } from './Combobox';

const meta = {
  title: 'Forms/Combobox',
  component: Combobox,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { options: [] },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

const PEOPLE = [
  { value: 'leslie', label: 'Leslie Alexander' },
  { value: 'michael', label: 'Michael Foster' },
  { value: 'dries', label: 'Dries Vincent' },
  { value: 'lindsay', label: 'Lindsay Walton' },
  { value: 'courtney', label: 'Courtney Henry' },
  { value: 'tom', label: 'Tom Cook' },
  { value: 'whitney', label: 'Whitney Francis' },
];

// TUI Plus pattern "Simple" — label + input + dropdown of plain names.
export const Simple: Story = {
  render: () => {
    const [v, setV] = useState('michael');
    return (
      <div className="max-w-md bg-white p-8 dark:bg-gray-900">
        <Combobox label="Assigned to" value={v} onChange={setV} options={PEOPLE} />
      </div>
    );
  },
};

// TUI Plus pattern "With status indicator" — option carries a leading status dot.
export const WithStatusIndicator: Story = {
  render: () => {
    const [v, setV] = useState('');
    const opts = PEOPLE.map((p, i) => ({
      ...p,
      leading: (
        <span
          className={
            i % 3 === 0
              ? 'block size-2 rounded-full bg-green-400'
              : i % 3 === 1
                ? 'block size-2 rounded-full bg-gray-300'
                : 'block size-2 rounded-full bg-amber-400'
          }
          aria-hidden
        />
      ),
    }));
    return (
      <div className="max-w-md bg-white p-8 dark:bg-gray-900">
        <Combobox
          label="Assigned to"
          value={v}
          onChange={setV}
          options={opts}
          placeholder="Select a person"
        />
      </div>
    );
  },
};

// TUI Plus pattern "With secondary text" — secondary text on the right of each row.
export const WithSecondaryText: Story = {
  render: () => {
    const [v, setV] = useState('');
    const opts = PEOPLE.map((p) => ({
      ...p,
      secondary: `@${p.value}`,
      leading: undefined as undefined,
    }));
    void opts; // narrow type
    return (
      <div className="max-w-md bg-white p-8 dark:bg-gray-900">
        <Combobox
          label="Assigned to"
          value={v}
          onChange={setV}
          options={PEOPLE.map((p) => ({ ...p, secondary: `@${p.value}` }))}
          placeholder="Search by name or handle"
        />
      </div>
    );
  },
};

// Helper text + error states.
export const WithError: Story = {
  render: () => (
    <div className="max-w-md bg-white p-8 dark:bg-gray-900">
      <Combobox
        label="Assigned to"
        options={PEOPLE}
        placeholder="Select a person"
        error="This field is required."
      />
    </div>
  ),
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const InputHasComboboxRole: Story = {
  tags: ['!dev'],
  render: () => <Combobox label="X" options={PEOPLE} />,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input[role="combobox"]');
    await expect(input).not.toBeNull();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

export const TypingFiltersAndPickingFires: Story = {
  tags: ['!dev'],
  render: () => {
    const [v, setV] = useState('');
    return (
      <div data-testid="wrap">
        <Combobox label="X" value={v} onChange={setV} options={PEOPLE} />
        <p data-testid="value">{v ?? '—'}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input[role="combobox"]') as HTMLInputElement;
    await userEvent.click(input);
    await userEvent.type(input, 'tom');
    // Listbox shows Tom Cook; press Enter to pick.
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    const out = canvasElement.querySelector('[data-testid="value"]');
    await expect(out?.textContent).toBe('tom');
  },
};

// In the dark themes `dark:border-*` used to win over `focus:border-*` (#151).
export const FocusShowsAccentBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Assigned to', options: PEOPLE },
  play: async ({ canvas }) => {
    await expectFocusBorder(canvas.getByRole('combobox'));
  },
};

export const ErrorFocusShowsRedBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Assigned to', options: PEOPLE, error: 'Pick someone' },
  play: async ({ canvas }) => {
    await expectFocusBorder(canvas.getByRole('combobox'), { token: '--color-red-500' });
  },
};

export const ErrorIsLinkedAsDescription: Story = {
  tags: ['!dev'],
  args: { label: 'Assigned to', options: PEOPLE, error: 'Pick someone' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Assigned to' });
    await expect(field).toHaveAccessibleDescription('Pick someone');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  },
};

export const DescriptionIsLinked: Story = {
  tags: ['!dev'],
  args: { label: 'Assigned to', options: PEOPLE, helperText: 'Owner of the ticket.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Assigned to' });
    await expect(field).toHaveAccessibleDescription('Owner of the ticket.');
    await expect(field).not.toHaveAttribute('aria-invalid');
  },
};

// Tab and a blur used to leave the listbox open over the next field (#151).
const WithNeighbour = (props: { options: typeof PEOPLE }) => (
  <div>
    <Combobox label="Assigned to" {...props} />
    <button type="button">After</button>
  </div>
);

export const ClosesOnTab: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <WithNeighbour options={PEOPLE} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

export const ClosesWhenFocusLeaves: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <WithNeighbour options={PEOPLE} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    canvas.getByRole('button', { name: 'After' }).focus();
    await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'false'));
  },
};

export const ArrowKeysSkipDisabledOptions: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Assigned to',
    options: [
      { value: 'a', label: 'Alice' },
      { value: 'b', label: 'Bob', disabled: true },
      { value: 'c', label: 'Carol' },
    ],
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    const active = input.getAttribute('aria-activedescendant') ?? '';
    await expect(document.getElementById(active)).toHaveTextContent('Carol');
    await userEvent.keyboard('{ArrowUp}');
    const back = input.getAttribute('aria-activedescendant') ?? '';
    await expect(document.getElementById(back)).toHaveTextContent('Alice');
    // Announced as unavailable, and its dimmed text exempt from axe's contrast check.
    const options = within(document.body);
    await expect(options.getByRole('option', { name: 'Bob' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    await expect(options.getByRole('option', { name: 'Alice' })).not.toHaveAttribute(
      'aria-disabled'
    );
  },
};

// Native placeholders sat under 4.5:1 on light and sand (#151).
export const PlaceholderContrastInEveryTheme: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Combobox label="Person" options={PEOPLE} placeholder="Find a person…" />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox');
    inEachTheme(() => expectPlaceholderContrast(input));
  },
};

const comboboxRef = createRef<HTMLInputElement>();

/** The ref gets the combobox `<input>`, not the toggle button, and focusing through it works. */
export const ForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Combobox ref={comboboxRef} label="Assigned to" options={PEOPLE} />,
  play: async ({ canvas }) => {
    await expectRefFocuses(comboboxRef, canvas.getByRole('combobox', { name: 'Assigned to' }));
  },
};

// ── Controlled or not (#151) ─────────────────────────────────────────────────
// Only `undefined` means uncontrolled. The uncontrolled instance starts from its
// default and moves on its own; the controlled one, held at a fixed value, reports
// the change and keeps showing the value it is given.

export const DefaultValueOrControlled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <div className="max-w-md space-y-4">
      <Combobox label="Own" options={PEOPLE} defaultValue="tom" onChange={args.onChange} />
      <Combobox label="Held" options={PEOPLE} value="tom" onChange={args.onChange} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const own = canvas.getByRole('combobox', { name: 'Own' });
    await expect(own).toHaveValue('Tom Cook');
    await userEvent.clear(own);
    await userEvent.type(own, 'Dries');
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('dries');
    await expect(own).toHaveValue('Dries Vincent');

    const held = canvas.getByRole('combobox', { name: 'Held' });
    await userEvent.clear(held);
    await userEvent.type(held, 'Dries');
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('dries');
    // Closed again, the field mirrors the value it is given.
    await expect(held).toHaveValue('Tom Cook');
  },
};

/** Without a visible `label`, `aria-label` names the input: the name a field in a table row has. */
export const AriaLabelNamesTheInput: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <Combobox aria-label="Assignee, row 2" options={PEOPLE} />
      <Combobox label="Owner" aria-label="Ignored" options={PEOPLE} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Assignee, row 2' })).toBeInTheDocument();
    // A visible label wins: the name a screen reader reads is the one on screen.
    await expect(canvas.getByRole('combobox', { name: 'Owner' })).toBeInTheDocument();
    await expect(canvas.queryByRole('combobox', { name: 'Ignored' })).toBeNull();
  },
};

// ── Typed text as the value ──────────────────────────────────────────────────
// `allowCustomValue`: a field that suggests (a catalogue, a list of tags) and accepts what the
// user types. The value is an option's `value` or the text itself.

const SERVICES = [
  { value: 'design', label: 'Landing page design', secondary: '$950.00' },
  { value: 'copy', label: 'Landing page copy', secondary: '$60.00' },
  { value: 'audit', label: 'Landing page audit', secondary: '$320.00' },
  { value: 'workshop', label: 'Brand identity workshop', secondary: '$1,800.00' },
];

/**
 * `allowCustomValue`: picking an option sets its value, and any other text typed is the value as
 * it is. `onChange` fires on every keystroke, and `onSelect` says which option was picked.
 */
export const AllowCustomValue: Story = {
  render: () => {
    const [v, setV] = useState('');
    return (
      <div className="max-w-md bg-white p-8 dark:bg-gray-900">
        <Combobox
          label="Item"
          allowCustomValue
          value={v}
          onChange={setV}
          options={SERVICES}
          placeholder="Select or type an item"
          helperText="Pick from the catalogue, or type your own."
        />
        <p className="mt-3 text-xs text-[var(--color-text-muted)]">
          Value: <code>{v}</code>
        </p>
      </div>
    );
  },
};

const TextAndNeighbour = ({ onSelect }: { onSelect?: (option: ComboboxOption) => void }) => {
  const [v, setV] = useState('');
  return (
    <div>
      <Combobox
        label="Item"
        allowCustomValue
        value={v}
        onChange={setV}
        onSelect={onSelect}
        options={SERVICES}
      />
      <button type="button">After</button>
      <p data-testid="value">{v}</p>
    </div>
  );
};

/** The text typed stays the value, when the list closes and when focus moves on. */
export const AllowCustomValueKeepsTheTypedText: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TextAndNeighbour />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Item' });
    await userEvent.click(input);
    await userEvent.type(input, 'Bespoke work');
    await expect(canvas.getByTestId('value')).toHaveTextContent('Bespoke work');
    await userEvent.tab();
    await userEvent.tab();
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveValue('Bespoke work');
    await expect(canvas.getByTestId('value')).toHaveTextContent('Bespoke work');
    // An empty field is an empty value, not the last option picked.
    await userEvent.clear(input);
    await expect(canvas.getByTestId('value')).toHaveTextContent(/^$/);
  },
};

/** Without the prop, text that is no option is dropped when focus leaves, as it always was. */
export const WithoutAllowCustomValueTheTypedTextIsDropped: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <div>
      <Combobox label="Item" options={SERVICES} onChange={args.onChange} />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Item' });
    await userEvent.type(input, 'Bespoke work');
    await userEvent.tab();
    await userEvent.tab();
    await expect(input).toHaveValue('');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

const ItemInAForm = ({ onSelect }: { onSelect?: (option: ComboboxOption) => void }) => {
  const [v, setV] = useState('');
  const [submits, setSubmits] = useState(0);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmits((n) => n + 1);
      }}
    >
      <Combobox
        label="Item"
        allowCustomValue
        value={v}
        onChange={setV}
        onSelect={onSelect}
        options={SERVICES}
      />
      <p data-testid="value">{v}</p>
      <p data-testid="submits">{submits}</p>
    </form>
  );
};

/**
 * Enter keeps the text: with no option active it closes the list and submits the form around the
 * field; it picks an option only after an arrow key, or a click, chose one.
 */
export const AllowCustomValueEnterKeepsTheText: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onSelect: fn() },
  render: (args) => <ItemInAForm onSelect={args.onSelect} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Item' });
    const submits = canvas.getByTestId('submits');
    await userEvent.type(input, 'Land');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(await page.findAllByRole('option')).toHaveLength(3);
    // Nothing is active until an arrow key moves there: the first match is a suggestion only.
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{Enter}');
    await expect(submits).toHaveTextContent('1');
    await expect(args.onSelect).not.toHaveBeenCalled();
    await expect(input).toHaveValue('Land');
    await expect(canvas.getByTestId('value')).toHaveTextContent('Land');
    await expect(input).toHaveAttribute('aria-expanded', 'false');

    // An arrow key chooses an option, and Enter picks it without submitting.
    await userEvent.type(input, 'ing page c');
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{Enter}');
    await expect(submits).toHaveTextContent('1');
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await expect(args.onSelect).toHaveBeenCalledWith(SERVICES[1]);
    await expect(input).toHaveValue('Landing page copy');
    await expect(canvas.getByTestId('value')).toHaveTextContent('copy');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
};

/** A click on an option fires `onSelect` too, and the typed text that follows is no pick. */
export const AllowCustomValueOnSelectTellsAPickFromTyping: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onSelect: fn() },
  render: (args) => <TextAndNeighbour onSelect={args.onSelect} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Item' });
    await userEvent.type(input, 'Land');
    await expect(args.onSelect).not.toHaveBeenCalled();
    await userEvent.click(await page.findByRole('option', { name: /Landing page audit/ }));
    await expect(args.onSelect).toHaveBeenCalledWith(SERVICES[2]);
    await expect(canvas.getByTestId('value')).toHaveTextContent('audit');
    await expect(input).toHaveValue('Landing page audit');
    await userEvent.type(input, ' extended');
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await expect(canvas.getByTestId('value')).toHaveTextContent('Landing page audit extended');
  },
};

/**
 * With nothing to suggest, no panel opens (the text is accepted anyway), unless the host gave a
 * `labels.emptyCustom`. A field without `allowCustomValue` says `labels.empty`, "No matches found."
 */
export const AllowCustomValueOpensNoEmptyPanel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <Combobox label="Typed" allowCustomValue options={SERVICES} />
      <Combobox
        label="Message"
        allowCustomValue
        options={SERVICES}
        labels={{ emptyCustom: 'Press Enter to use this text.' }}
      />
      <Combobox label="Strict" options={SERVICES} />
    </div>
  ),
  play: async ({ canvas }) => {
    const typed = canvas.getByRole('combobox', { name: 'Typed' });
    await userEvent.type(typed, 'zzz');
    await expect(typed).toHaveAttribute('aria-expanded', 'false');
    await expect(page.queryByRole('listbox')).toBeNull();
    await userEvent.type(typed, '{Backspace>3/}');
    await expect(typed).toHaveAttribute('aria-expanded', 'true');
    await expect(await page.findAllByRole('option')).toHaveLength(SERVICES.length);

    const message = canvas.getByRole('combobox', { name: 'Message' });
    await userEvent.type(message, 'zzz');
    await expect(message).toHaveAttribute('aria-expanded', 'true');
    await expect(await page.findByText('Press Enter to use this text.')).toBeVisible();

    const strict = canvas.getByRole('combobox', { name: 'Strict' });
    await userEvent.type(strict, 'zzz');
    await expect(strict).toHaveAttribute('aria-expanded', 'true');
    await expect(await page.findByText('No matches found.')).toBeVisible();
    // It ends with the list open on no match: axe runs on it.
  },
};

/**
 * With no match the list says so in a status line under its (hidden) listbox, not as an option:
 * nothing in the listbox is a choice, the input points at none, and the message is a polite
 * status, which a screen reader reads when the list turns empty. The line is one element that
 * keeps its place while the panel is open, so a change of its text is what is announced.
 */
export const EmptyListIsAStatusNotAnOption: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Combobox label="Assigned to" options={PEOPLE} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Assigned to' });
    await userEvent.type(input, 'zzz');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const status = await page.findByRole('status');
    await expect(status).toHaveTextContent('No matches found.');
    await expect(status).toBeVisible();
    await expect(page.queryAllByRole('option')).toHaveLength(0);
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    // The keys have nothing to move to, and Enter picks nothing.
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(input).toHaveValue('zzz');

    // The text goes and comes back in the same element: that is what a screen reader hears.
    await userEvent.clear(input);
    await waitFor(() => expect(page.getAllByRole('option')).toHaveLength(PEOPLE.length));
    await expect(status).toBeInTheDocument();
    await expect(status).toBeEmptyDOMElement();
    await userEvent.type(input, 'zzz');
    await expect(status).toHaveTextContent('No matches found.');
  },
};

/** The field shows the value it is given: the text itself, or the label of the option it names. */
export const AllowCustomValueShowsTheValue: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <Combobox label="Held text" allowCustomValue options={SERVICES} value="Bespoke work" />
      <Combobox
        label="Default text"
        allowCustomValue
        options={SERVICES}
        defaultValue="Bespoke work"
      />
      <Combobox label="Option" allowCustomValue options={SERVICES} value="copy" />
      <Combobox label="Not an option" options={SERVICES} value="Bespoke work" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Held text' })).toHaveValue('Bespoke work');
    await expect(canvas.getByRole('combobox', { name: 'Default text' })).toHaveValue(
      'Bespoke work'
    );
    await expect(canvas.getByRole('combobox', { name: 'Option' })).toHaveValue('Landing page copy');
    // Without the prop a value that names no option shows nothing, as before.
    await expect(canvas.getByRole('combobox', { name: 'Not an option' })).toHaveValue('');
  },
};

// ── Open state (#151) ────────────────────────────────────────────────────────
// `open` / `defaultOpen` / `onOpenChange`, only `undefined` meaning uncontrolled.
// `defaultOpen` starts it open and it closes on its own; held at a fixed `open`,
// it reports what the user asks for and keeps the state it is given.

export const OpenStateDefaultOrControlled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onOpenChange: fn() },
  render: (args) => (
    <div className="max-w-md space-y-4">
      <Combobox label="Own" options={PEOPLE} defaultOpen onOpenChange={args.onOpenChange} />
      <div className="pt-64">
        <Combobox label="Held" options={PEOPLE} open={false} onOpenChange={args.onOpenChange} />
      </div>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const own = canvas.getByRole('combobox', { name: 'Own' });
    await expect(own).toHaveAttribute('aria-expanded', 'true');
    // Focus asks to open a list already open: nothing to report.
    await userEvent.click(own);
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await expect(own).toHaveAttribute('aria-expanded', 'false');

    const held = canvas.getByRole('combobox', { name: 'Held' });
    await userEvent.click(held);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(held).toHaveAttribute('aria-expanded', 'false');
    await expect(within(document.body).queryByRole('listbox')).toBeNull();
  },
};

// ── Floating listbox (#151) ──────────────────────────────────────────────────
// The listbox renders in a portal: no `overflow: hidden` ancestor clips it, and
// it follows its field while the page scrolls.

const page = within(document.body);

/** A card that clips its content no longer cuts the listbox off. */
export const ListboxEscapesOverflowHidden: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="clip" className="h-28 max-w-md overflow-hidden rounded-lg border p-3">
      <Combobox label="Assigned to" options={PEOPLE} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    expectOutsideClip(await page.findByRole('listbox'), canvas.getByTestId('clip'));
  },
};

/** The listbox follows its field on scroll, as wide; Escape and an outside click close it. */
export const ListboxFollowsFieldAndCloses: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="scroller" className="h-64 overflow-y-auto">
      <div className="max-w-md space-y-4 p-6 pb-[600px]">
        <Combobox label="Assigned to" options={PEOPLE} />
        <button type="button">Outside</button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox');
    const field = input.parentElement!;
    await userEvent.click(input);
    const listbox = await page.findByRole('listbox');
    await scrollAnchor(canvas.getByTestId('scroller'), field);
    await waitFor(() => expectBelow(listbox, field, { offset: 4, align: 'start' }));
    await expect(listbox.getBoundingClientRect().width).toBeCloseTo(
      field.getBoundingClientRect().width,
      0
    );

    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(page.queryByRole('listbox')).toBeNull();
    await expect(input).toHaveFocus();

    await userEvent.click(canvas.getByRole('button', { name: 'Toggle options' }));
    await page.findByRole('listbox');
    await userEvent.click(canvas.getByRole('button', { name: 'Outside' }));
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(page.queryByRole('listbox')).toBeNull();
  },
};

/** A click on an option picks it: the listbox in its portal is still part of the field. */
export const ClickOnAnOptionPicks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => <Combobox label="Assigned to" options={PEOPLE} onChange={args.onChange} />,
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.click(await page.findByRole('option', { name: 'Tom Cook' }));
    await expect(args.onChange).toHaveBeenCalledWith('tom');
    await expect(input).toHaveValue('Tom Cook');
    await expect(input).toHaveFocus();
    await expect(page.queryByRole('listbox')).toBeNull();
  },
};

// A disabled option shows the not-allowed cursor, not the pointer of its default (#290).
export const DisabledOptionShowsNotAllowedCursor: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Assigned to',
    options: [
      { value: 'a', label: 'Alice' },
      { value: 'b', label: 'Bob', disabled: true },
    ],
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    const options = within(document.body);
    await expect(getComputedStyle(options.getByRole('option', { name: 'Bob' })).cursor).toBe(
      'not-allowed'
    );
    await expect(getComputedStyle(options.getByRole('option', { name: 'Alice' })).cursor).toBe(
      'pointer'
    );
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The toggle sits on the end edge of the field, and what is typed follows its own direction. */
export const ToggleSitsOnTheEndEdgeInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <Combobox label="Assignee" options={PEOPLE} />),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) =>
      within(box).getByRole('button', { name: 'Toggle options' })
    );
    for (const input of canvasElement.querySelectorAll('input')) {
      expect(getComputedStyle(input).unicodeBidi).toBe('plaintext');
    }
  },
};

/** The provider's French reaches the list's lines and the toggle; its own `labels` win. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        combobox: {
          empty: 'Aucun résultat',
          emptyCustom: 'Appuyez sur Entrée pour utiliser ce texte.',
          toggle: 'Basculer les options',
        },
      }}
    >
      <div className="space-y-6">
        <div role="group" aria-label="Fournisseur">
          <Combobox label="Personne" options={PEOPLE} />
        </div>
        <div role="group" aria-label="Propre">
          <Combobox
            label="Autre personne"
            options={PEOPLE}
            labels={{ toggle: 'Ouvrir la liste' }}
          />
        </div>
        <div role="group" aria-label="Texte libre">
          <Combobox label="Texte" options={PEOPLE} allowCustomValue />
        </div>
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const provided = within(canvas.getByRole('group', { name: 'Fournisseur' }));
    await expect(provided.getByRole('button', { name: 'Basculer les options' })).toBeVisible();
    await userEvent.type(provided.getByRole('combobox', { name: 'Personne' }), 'zzz');
    await expect(await page.findByText('Aucun résultat')).toBeVisible();
    await userEvent.keyboard('{Escape}');

    const own = within(canvas.getByRole('group', { name: 'Propre' }));
    await expect(own.getByRole('button', { name: 'Ouvrir la liste' })).toBeVisible();

    // With `allowCustomValue` the list stays closed unless the app wrote a line for it.
    const custom = within(canvas.getByRole('group', { name: 'Texte libre' }));
    await userEvent.type(custom.getByRole('combobox', { name: 'Texte' }), 'zzz');
    await expect(await page.findByText('Appuyez sur Entrée pour utiliser ce texte.')).toBeVisible();
  },
};

const HOSTS = Array.from({ length: 40 }, (_, i) => ({
  value: `node-${i + 1}`,
  label: `node-${i + 1}`,
}));

// ── The list follows the active option (#784) ────────────────────────────────

/** The arrows keep the active option in view, down to the last one and back up. */
export const ArrowsKeepTheActiveOptionInView: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Host', options: HOSTS },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Host' }));
    await expectListFollowsArrows(canvas.getByRole('combobox', { name: 'Host' }));
  },
};

/** The mouse makes the option under it active and never scrolls the list. */
export const HoverDoesNotScrollTheList: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Host', options: HOSTS },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Host' }));
    await expectHoverKeepsScroll(canvas.getByRole('combobox', { name: 'Host' }));
  },
};

/** Typing goes back to the first match, in view whatever the list was scrolled to. */
export const TypingShowsTheFirstMatch: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Host', options: HOSTS },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Host' });
    await userEvent.click(input);
    const list = await page.findByRole('listbox');
    // As the wheel does: the active option is still the first one.
    list.scrollTop = 600;
    await userEvent.type(input, 'node');
    await expectActiveOptionInView(input);
  },
};

/** Typing with no option active starts the list from its top again, wherever the arrows had led. */
export const TypingStartsTheListFromItsTop: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Host', options: HOSTS, allowCustomValue: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Host' });
    await userEvent.click(input);
    const list = await page.findByRole('listbox');
    await userEvent.keyboard('{ArrowDown>25/}');
    await waitFor(() => expect(list.scrollTop).toBeGreaterThan(0));
    await userEvent.type(input, 'node');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await waitFor(() => expect(list.scrollTop).toBe(0));
  },
};

/**
 * On a phone held sideways the list is shorter than usual: it keeps to the room on its side of the
 * field, which stays in sight while the user types, and scrolls to its last option.
 */
export const ListKeepsClearOfTheFieldOnALowScreen: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileLandscapeViewport,
  render: () => (
    <div className="fixed inset-x-0 top-1/2 mx-auto w-64 -translate-y-1/2">
      <Combobox label="Host" options={HOSTS} />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Host' });
    await userEvent.click(input);
    const list = await page.findByRole('listbox');
    await waitFor(() => expectInViewport(list));
    const field = input.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    await expect(box.top >= field.bottom || box.bottom <= field.top).toBe(true);
    await userEvent.keyboard('{ArrowUp}');
    await expectActiveOptionInView(input);
  },
};
