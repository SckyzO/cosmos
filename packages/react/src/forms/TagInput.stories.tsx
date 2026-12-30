import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import {
  expectFocusBorder,
  expectGraphicContrast,
  expectHoverKeepsScroll,
  expectListFollowsArrows,
  expectNoHorizontalOverflow,
  expectPlaceholderContrast,
  expectRefFocuses,
  inEachTheme,
  mobileViewport,
  portalDocsParams,
} from '../storybook-helpers';
import { Input } from './Input';
import { MultiSelect } from './MultiSelect';
import { TagInput } from './TagInput';

const meta = {
  title: 'Forms/TagInput',
  component: TagInput,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof TagInput>;

export default meta;
type Story = StoryObj<typeof meta>;

const SUGGESTIONS = ['design', 'frontend', 'backend', 'infrastructure', 'security', 'docs'];

const page = within(document.body);

export const Basic: Story = {
  render: () => {
    const [v, setV] = useState<string[]>(['design', 'release']);
    return (
      <div className="max-w-md">
        <TagInput label="Tags" placeholder="Add a tag" value={v} onChange={setV} />
      </div>
    );
  },
};

export const WithSuggestions: Story = {
  parameters: portalDocsParams.lg(),
  render: () => (
    <div className="max-w-md">
      <TagInput
        label="Tags"
        placeholder="Add a tag"
        suggestions={SUGGESTIONS}
        defaultValue={['design']}
        defaultOpen
      />
    </div>
  ),
};

/** `validate` turns a text down: it stays in the input and the field says why. */
export const WithValidation: Story = {
  render: () => (
    <div className="max-w-md">
      <TagInput
        label="Invite by email"
        placeholder="name@example.com"
        defaultValue={['leslie@example.com']}
        validate={(text) => /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(text)}
        invalidMessage="Enter a valid email address."
        helperText="Press Enter or comma to add an address."
        separators={['Enter', ',', ' ']}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole('textbox', { name: 'Invite by email' }),
      'not-an-email{Enter}'
    );
  },
};

/** A pasted list adds each of its items. */
export const PasteAList: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="max-w-md">
      <TagInput label="Tags" placeholder="Paste a list" />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('textbox', { name: 'Tags' }));
    await userEvent.paste('design, frontend,backend, , design,security');
    await expect(canvas.getAllByRole('button', { name: /^Remove/ })).toHaveLength(4);
  },
};

/** With `maxTags` the count shows at the end of the helper line, and the limit once it is reached. */
export const MaxTags: Story = {
  render: () => (
    <div className="max-w-md space-y-4">
      <TagInput label="Tags" maxTags={5} defaultValue={['design', 'docs', 'release']} />
      <TagInput
        label="Tags, limit reached"
        maxTags={3}
        defaultValue={['design', 'docs', 'release']}
      />
    </div>
  ),
};

export const WithError: Story = {
  render: () => (
    <div className="max-w-md">
      <TagInput label="Tags" required error="Add at least one tag." />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="max-w-md space-y-4">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TagInput key={size} label={size} size={size} defaultValue={['design', 'docs']} />
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="max-w-md">
      <TagInput label="Tags" disabled defaultValue={['design', 'docs']} />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [v, setV] = useState<string[]>(['design']);
    return (
      <div className="max-w-md space-y-3">
        <TagInput label="Tags" value={v} onChange={setV} />
        <p className="text-sm text-gray-600 dark:text-gray-300" data-testid="value">
          {v.length ? v.join(', ') : 'no tags'}
        </p>
        <button
          type="button"
          onClick={() => setV([])}
          className="focus-visible:focus-indicator text-brand-600 dark:text-brand-400 rounded-md text-sm underline"
        >
          Clear
        </button>
      </div>
    );
  },
};

export const ControlledChecks: Story = {
  ...Controlled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Tags' }), 'docs{Enter}');
    await expect(canvas.getByTestId('value')).toHaveTextContent('design, docs');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(canvas.getByTestId('value')).toHaveTextContent('no tags');
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const EnterAndCommaAddTags: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.type(input, 'one{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['one']);
    await userEvent.type(input, 'two,');
    await expect(args.onChange).toHaveBeenLastCalledWith(['one', 'two']);
    // The comma is not typed, and the input is empty again.
    await expect(input).toHaveValue('');
    await userEvent.type(input, '  three  {Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['one', 'two', 'three']);
    // Nothing typed: nothing added.
    await userEvent.type(input, '{Enter},');
    await expect(args.onChange).toHaveBeenCalledTimes(3);
    await expect(input).toHaveValue('');
  },
};

export const SeparatorsAreConfigurable: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', separators: [';', 'Tab'], onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await expect(input).toHaveAccessibleDescription(/^Press semicolon or Tab to add a tag\./);
    // Enter and comma are text now.
    await userEvent.type(input, 'a,b{Enter}');
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.type(input, ';');
    await expect(args.onChange).toHaveBeenLastCalledWith(['a,b']);
    await userEvent.type(input, 'c{Tab}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['a,b', 'c']);
    await expect(input).toHaveFocus();
  },
};

export const PasteSplitsOnSeparators: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.click(input);
    await userEvent.paste('one, two,three,, one');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenLastCalledWith(['one', 'two', 'three']);
    await expect(input).toHaveValue('');
    // No separator in the text: it is typed in as any paste.
    await userEvent.paste('four');
    await expect(input).toHaveValue('four');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

export const NoDuplicates: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', defaultValue: ['Design'], onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.type(input, 'design{Enter}');
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(canvas.getAllByRole('button', { name: /^Remove/ })).toHaveLength(1);
    await expect(canvas.getByRole('status')).toHaveTextContent('design is already added');
  },
};

export const BackspaceRemovesTheLastTagOnlyWhenEmpty: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', defaultValue: ['one', 'two', 'three'], onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.click(input);
    await userEvent.type(input, 'x{Backspace}');
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Backspace}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['one', 'two']);
    await userEvent.keyboard('{Backspace}{Backspace}');
    await expect(args.onChange).toHaveBeenLastCalledWith([]);
    await userEvent.keyboard('{Backspace}');
    await expect(args.onChange).toHaveBeenCalledTimes(3);
  },
};

export const RemoveButtonRemovesAndFocusReturnsToTheInput: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', defaultValue: ['one', 'two'], onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove one' }));
    await expect(args.onChange).toHaveBeenCalledWith(['two']);
    await expect(canvas.getByRole('textbox')).toHaveFocus();
  },
};

export const ValidateRejectsWithTheError: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Tags',
    validate: (text: string) => /^[a-z]+$/.test(text),
    invalidMessage: 'Lowercase letters only.',
    onChange: fn(),
  },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.type(input, 'Nope{Enter}');
    await expect(args.onChange).not.toHaveBeenCalled();
    // The text stays for the user to fix, and the field says why.
    await expect(input).toHaveValue('Nope');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(/^Lowercase letters only\./);
    await expect(canvas.getByRole('status')).toHaveTextContent('Lowercase letters only.');
    await userEvent.clear(input);
    await userEvent.type(input, 'fine{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['fine']);
    await expect(input).not.toHaveAttribute('aria-invalid');
  },
};

export const DefaultMessageForARejectedText: Story = {
  tags: ['!dev'],
  args: { label: 'Tags', validate: () => false },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.type(input, 'abc{Enter}');
    await expect(input).toHaveAccessibleDescription(/^"abc" is not a valid tag\./);
  },
};

export const ErrorPropWinsOverValidation: Story = {
  tags: ['!dev'],
  args: { label: 'Tags', error: 'Add at least one tag.', validate: () => false },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.type(input, 'abc{Enter}');
    await expect(input).toHaveAccessibleDescription('Add at least one tag. 0 tags');
  },
};

export const MaxTagsRefusesMore: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', maxTags: 2, defaultValue: ['one', 'two'], onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await expect(input).toHaveAccessibleDescription(/2 of 2 tags$/);
    await userEvent.type(input, 'three{Enter}');
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('status')).toHaveTextContent('Maximum of 2 tags reached');
    // The refused text stays in the input; emptied, Backspace frees a place.
    await userEvent.clear(input);
    await userEvent.keyboard('{Backspace}');
    await userEvent.type(input, 'three{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['one', 'three']);
  },
};

export const SuggestionsPickWithTheKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', suggestions: SUGGESTIONS, defaultValue: ['design'], onChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Tags' });
    await userEvent.click(input);
    const listbox = await page.findByRole('listbox', { name: 'Suggestions' });
    // The ones already added are not offered again.
    await expect(within(listbox).queryByRole('option', { name: 'design' })).toBeNull();
    await expect(within(listbox).getAllByRole('option')).toHaveLength(SUGGESTIONS.length - 1);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['design', 'backend']);
    // Stays open for the next one.
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.type(input, 'sec');
    await expect(within(listbox).getAllByRole('option')).toHaveLength(1);
    await userEvent.click(within(listbox).getByRole('option', { name: 'security' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['design', 'backend', 'security']);
  },
};

/** Enter adds the typed text, not the first suggestion, until an arrow key picks one. */
export const EnterAddsTheTypedTextNotTheFirstSuggestion: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', suggestions: SUGGESTIONS, onChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Tags' }), 'des{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['des']);
  },
};

export const AnnouncesAdditionsAndRemovals: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', maxTags: 5 },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    const status = canvas.getByRole('status');
    await userEvent.type(input, 'one{Enter}');
    await expect(status).toHaveTextContent('one added, 1 tags');
    await userEvent.type(input, 'two{Enter}');
    await expect(status).toHaveTextContent('two added, 2 tags');
    await userEvent.keyboard('{Backspace}');
    await expect(status).toHaveTextContent('two removed, 1 tags');
    await userEvent.paste('a,b');
    await expect(status).toHaveTextContent('a, b added, 3 tags');
  },
};

/** The count follows the tags, and `limitLabel` takes its place at the limit. */
export const MaxTagsShowsTheCount: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', maxTags: 3, defaultValue: ['one'] },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await expect(canvas.getByText('1 / 3')).toBeVisible();
    await userEvent.type(input, 'two{Enter}');
    await expect(canvas.getByText('2 / 3')).toBeVisible();
    await userEvent.type(input, 'three{Enter}');
    await expect(canvas.getByText('Limit reached')).toBeVisible();
    await expect(canvas.queryByText('3 / 3')).toBeNull();
    // The text for assistive technology stays, and the helper keeps its line.
    await expect(canvas.getByText('3 of 3 tags')).toHaveClass('sr-only');
    await expect(canvas.getByText('Press Enter or comma to add a tag.')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove three' }));
    await expect(canvas.getByText('2 / 3')).toBeVisible();
  },
};

/** The count and the limit text are labels, for another language. */
export const CountAndLimitCanBeTranslated: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Étiquettes',
    maxTags: 2,
    defaultValue: ['un'],
    labels: { count: (count, max) => `${count} sur ${max}`, limit: 'Limite atteinte' },
    helperText: 'Entrée ou virgule pour ajouter.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1 sur 2')).toBeVisible();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Étiquettes' }), 'deux{Enter}');
    await expect(canvas.getByText('Limite atteinte')).toBeVisible();
  },
};

export const NoLimitNoCount: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', defaultValue: ['one', 'two'] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.textContent).not.toMatch(/\d+ \/ \d+|Limit reached/);
  },
};

/** The count has its own place at the end of the line, even without a helper text. */
export const CountWithoutHelperText: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', maxTags: 4, defaultValue: ['one'], separators: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1 / 4')).toBeVisible();
  },
};

/**
 * A tag in the field has a surface of its own: its background was the field's, 1:1 in the dark
 * themes, and 1.1:1 in the light ones. The ratio is the one a person sees, whatever the theme.
 */
export const ChipsStandOutFromTheFieldInEveryTheme: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="max-w-md space-y-4">
      <TagInput label="Tags" defaultValue={['design', 'docs']} />
      <MultiSelect
        label="Teams"
        options={[
          { value: 'a', label: 'Platform' },
          { value: 'b', label: 'Billing' },
        ]}
        defaultValue={['a', 'b']}
      />
    </div>
  ),
  play: ({ canvas }) => {
    const chips = canvas
      .getAllByRole('button', { name: /^Remove / })
      .map((remove) => remove.parentElement!);
    expect(chips).toHaveLength(4);
    inEachTheme(() => {
      for (const chip of chips) expectGraphicContrast(chip, 'backgroundColor', 1.3);
    });
  },
};

/** Label, spacing and helper are the ones of Input: same colour, 6px under the label, 4px over the helper. */
export const LabelAndHelperMatchInput: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="max-w-md space-y-4">
      <Input label="Input" description="Helper text" />
      <TagInput label="TagInput" helperText="Helper text" />
      <MultiSelect label="MultiSelect" options={[]} helperText="Helper text" />
    </div>
  ),
  play: ({ canvas }) => {
    const helpers = canvas.getAllByText('Helper text');
    // The box of each field: the input itself, or the box around the input of the two others.
    const rows = [
      { name: 'Input', box: canvas.getByRole('textbox', { name: 'Input' }) },
      {
        name: 'TagInput',
        box: canvas.getByRole('textbox', { name: 'TagInput' }).parentElement!,
      },
      {
        name: 'MultiSelect',
        box: canvas.getByRole('combobox', { name: 'MultiSelect' }).parentElement!,
      },
    ].map(({ name, box }, i) => {
      const label = canvas.getByText(name, { selector: 'label' });
      const helper = helpers[i]!;
      return {
        color: getComputedStyle(label).color,
        size: getComputedStyle(label).fontSize,
        above: Math.round(box.getBoundingClientRect().top - label.getBoundingClientRect().bottom),
        below: Math.round(helper.getBoundingClientRect().top - box.getBoundingClientRect().bottom),
        helperColor: getComputedStyle(helper).color,
      };
    });
    expect(rows[1], 'TagInput').toEqual(rows[0]);
    expect(rows[2], 'MultiSelect').toEqual(rows[0]);
    expect(rows[0]!.above).toBe(6);
    expect(rows[0]!.below).toBe(4);
  },
};

export const HelperAndCountAreTheDescription: Story = {
  tags: ['!dev'],
  args: { label: 'Tags', defaultValue: ['one'] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Tags' })).toHaveAccessibleDescription(
      'Press Enter or comma to add a tag. 1 tag'
    );
  },
};

/** Only the remove buttons of the tags take Tab, then the input. */
export const TagsAreNotExtraTabStops: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      <TagInput label="Tags" defaultValue={['one', 'two']} />
      <button type="button">After</button>
    </div>
  ),
  play: async ({ canvas }) => {
    const stops = [
      canvas.getByRole('button', { name: 'Remove one' }),
      canvas.getByRole('button', { name: 'Remove two' }),
      canvas.getByRole('textbox'),
      canvas.getByRole('button', { name: 'After' }),
    ];
    stops[0]!.focus();
    for (const stop of stops.slice(1)) {
      await userEvent.tab();
      await expect(stop).toHaveFocus();
    }
  },
};

export const FocusShowsAccentBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Tags' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox');
    await expectFocusBorder(input, { border: input.parentElement! });
  },
};

export const ErrorFocusShowsRedBorderInDark: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: { label: 'Tags', error: 'Add a tag' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox');
    await expectFocusBorder(input, { border: input.parentElement!, token: '--color-red-500' });
  },
};

export const PlaceholderContrastInEveryTheme: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TagInput label="Tags" placeholder="Add a tag…" />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox');
    inEachTheme(() => expectPlaceholderContrast(input));
  },
};

export const EmptyFieldMatchesTheOtherFieldHeights: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="max-w-md space-y-3">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TagInput key={size} label={size} size={size} placeholder={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = { sm: 32, md: 36, lg: 44 };
    for (const [size, height] of Object.entries(heights)) {
      const field = canvas.getByPlaceholderText(size).parentElement!;
      await expect(field.getBoundingClientRect().height).toBe(height);
    }
  },
};

const tagInputRef = createRef<HTMLInputElement>();

export const ForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TagInput ref={tagInputRef} label="Tags" />,
  play: async ({ canvas }) => {
    await expectRefFocuses(tagInputRef, canvas.getByRole('textbox', { name: 'Tags' }));
  },
};

// Only `undefined` means uncontrolled (#151): the held one reports the change and keeps its value.
export const DefaultValueOrControlled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  render: (args) => (
    <div className="max-w-md space-y-4">
      <TagInput label="Own" defaultValue={['one']} onChange={args.onChange} />
      <TagInput label="Held" value={['one']} onChange={args.onChange} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Own' }), 'two{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['one', 'two']);
    await expect(canvas.getAllByRole('button', { name: 'Remove two' })).toHaveLength(1);

    await userEvent.type(canvas.getByRole('textbox', { name: 'Held' }), 'three{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['one', 'three']);
    await expect(canvas.queryAllByRole('button', { name: 'Remove three' })).toHaveLength(0);
  },
};

export const OpenStateDefaultOrControlled: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onOpenChange: fn() },
  render: (args) => (
    <div className="max-w-md space-y-4">
      <TagInput
        label="Own"
        suggestions={SUGGESTIONS}
        defaultOpen
        onOpenChange={args.onOpenChange}
      />
      <div className="pt-64">
        <TagInput
          label="Held"
          suggestions={SUGGESTIONS}
          open={false}
          onOpenChange={args.onOpenChange}
        />
      </div>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const own = canvas.getByRole('combobox', { name: 'Own' });
    await expect(own).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(own);
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await expect(own).toHaveAttribute('aria-expanded', 'false');

    const held = canvas.getByRole('combobox', { name: 'Held' });
    await userEvent.click(held);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await expect(held).toHaveAttribute('aria-expanded', 'false');
    await expect(page.queryByRole('listbox')).toBeNull();
  },
};

/** At 375px the tags wrap and the input keeps its minimum width: the page does not scroll sideways. */
export const MobileKeepsTheInputUsable: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <div className="p-4">
      <TagInput
        label="Tags"
        placeholder="Add a tag"
        defaultValue={[
          'design',
          'frontend',
          'backend',
          'infrastructure',
          'a-very-long-tag-name-that-must-truncate-not-widen-the-page',
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const input = canvas.getByRole('textbox');
    await expect(input.getBoundingClientRect().width).toBeGreaterThanOrEqual(96);
    await expect(input.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** What is typed follows its own direction, and the tags start at the start edge. */
export const TypedTextFollowsItsOwnDirectionInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div dir="rtl">
      <TagInput label="Tags" value={['design']} onChange={() => {}} />
    </div>
  ),
  play: ({ canvas }) => {
    const input = canvas.getByRole('textbox');
    expect(getComputedStyle(input).unicodeBidi).toBe('plaintext');
    expect(getComputedStyle(input).direction).toBe('rtl');
  },
};

/** The provider's French words the helper line, the errors, the counts and the announcements. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        tagInput: {
          suggestions: 'Propositions',
          helper: (keys) => `Appuyez sur ${keys.join(' ou ')} pour ajouter une étiquette.`,
          comma: 'virgule',
          invalid: (tag) => `« ${tag} » n’est pas une étiquette valide.`,
          count: (count, max) => `${count} sur ${max}`,
          limit: 'Limite atteinte',
          tagCount: (count) => `${count} étiquette${count === 1 ? '' : 's'}`,
          tagCountOfMax: (count, max) => `${count} sur ${max} étiquettes`,
          added: (tags, count) => `${tags.join(', ')} ajouté, ${count} étiquettes`,
          removed: (tag, count) => `${tag} retiré, ${count} étiquettes`,
          alreadyAdded: (tag) => `${tag} est déjà ajouté`,
          maxReached: (max) => `Maximum de ${max} étiquettes atteint`,
        },
      }}
    >
      <div className="space-y-6">
        <TagInput
          label="Étiquettes"
          suggestions={SUGGESTIONS}
          maxTags={2}
          validate={(t) => t !== 'bad'}
        />
        <TagInput label="Autres" maxTags={1} defaultValue={['a']} labels={{ limit: 'Plein' }} />
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Étiquettes' });
    await expect(input).toHaveAccessibleDescription(
      /Appuyez sur Enter ou virgule pour ajouter une étiquette\./
    );
    await userEvent.click(input);
    await expect(await page.findByRole('listbox', { name: 'Propositions' })).toBeVisible();
    await userEvent.type(input, 'one{Enter}');
    await expect(canvas.getAllByRole('status')[0]).toHaveTextContent('one ajouté, 1 étiquettes');
    await expect(canvas.getByText('1 sur 2')).toBeVisible();
    await userEvent.type(input, 'one{Enter}');
    await expect(canvas.getAllByRole('status')[0]).toHaveTextContent('one est déjà ajouté');
    await userEvent.type(input, 'bad{Enter}');
    await expect(
      await canvas.findAllByText('« bad » n’est pas une étiquette valide.')
    ).toHaveLength(2);
    await userEvent.clear(input);
    await userEvent.type(input, 'two{Enter}');
    await expect(canvas.getByText('Limite atteinte')).toBeVisible();
    await userEvent.type(input, 'three{Enter}');
    await expect(canvas.getAllByRole('status')[0]).toHaveTextContent(
      'Maximum de 2 étiquettes atteint'
    );

    // Its own `limit` wins over the provider's.
    await expect(canvas.getByText('Plein')).toBeVisible();
  },
};

const HOSTS = Array.from({ length: 40 }, (_, i) => `node-${i + 1}`);

// ── The list follows the active option (#784) ────────────────────────────────

/** The arrows keep the active suggestion in view, down to the last one and back up. */
export const ArrowsKeepTheActiveOptionInView: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Host', suggestions: HOSTS },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Host' }));
    await expectListFollowsArrows(canvas.getByRole('combobox', { name: 'Host' }));
  },
};

/** The mouse makes the suggestion under it active and never scrolls the list. */
export const HoverDoesNotScrollTheList: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Host', suggestions: HOSTS },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Host' }));
    await expectHoverKeepsScroll(canvas.getByRole('combobox', { name: 'Host' }));
  },
};

/** Typing with no option active starts the list from its top again, wherever the arrows had led. */
export const TypingStartsTheListFromItsTop: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Host', suggestions: HOSTS },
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

// ── The error of a refused text, and the text being typed (#831) ─────────────

const notBad = (text: string) => !text.startsWith('bad');

const pasteInto = async (input: HTMLElement, text: string) => {
  await userEvent.click(input);
  await userEvent.paste(text);
};

const expectRefused = async (input: HTMLElement, text: string) => {
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription(new RegExp(`^"${text}" is not a valid tag\\.`));
};

const expectNotRefused = (input: HTMLElement) => expect(input).not.toHaveAttribute('aria-invalid');

/**
 * An app that holds the tags and passes a new array at each render. With `later` it applies a
 * change on "Apply" only; `accept` is what it makes of the tags it gets.
 */
const TagsHost = ({
  later = false,
  accept = (next) => next,
}: {
  later?: boolean;
  accept?: (next: string[]) => string[];
}) => {
  const [tags, setTags] = useState(['one', 'two']);
  const [pending, setPending] = useState(tags);
  const [renders, setRenders] = useState(1);
  return (
    <div className="max-w-md space-y-3">
      <TagInput
        label="Tags"
        value={[...tags]}
        onChange={(next) => (later ? setPending : setTags)(accept(next))}
        validate={notBad}
      />
      <button type="button" onClick={() => setTags(pending)}>
        Apply
      </button>
      <button type="button" onClick={() => setTags(['one'])}>
        Reset
      </button>
      <button type="button" onClick={() => setRenders(renders + 1)}>
        Render {renders}
      </button>
    </div>
  );
};

/** A refused paste is not in the field: removing a tag makes its error moot. */
export const RefusedPasteErrorGoesWithARemoval: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', defaultValue: ['one', 'two'], validate: notBad },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await pasteInto(input, 'bad, three');
    await expectRefused(input, 'bad');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove one' }));
    await expectNotRefused(input);
  },
};

export const RefusedPasteErrorGoesWithAnAddition: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', validate: notBad },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await pasteInto(input, 'bad, three');
    await expectRefused(input, 'bad');
    await userEvent.paste('four, five');
    await expectNotRefused(input);
  },
};

/** The app changes `value`: the error goes. The same tags in a new array are no change. */
export const RefusedPasteErrorGoesWhenTheAppChangesTheTags: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TagsHost />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await pasteInto(input, 'bad, three');
    await userEvent.click(canvas.getByRole('button', { name: 'Render 1' }));
    await expect(canvas.getByRole('button', { name: 'Render 2' })).toBeVisible();
    await expectRefused(input, 'bad');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expectNotRefused(input);
  },
};

/** The tag a paste adds before its refused text is not a change that makes the error moot. */
export const PartlyRefusedPasteKeepsItsError: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', defaultValue: ['one'], validate: notBad },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await pasteInto(input, 'good, bad');
    const removeGood = canvas.getByRole('button', { name: 'Remove good' });
    await expectRefused(input, 'bad');
    // Back to the tags from before the paste: a change all the same.
    await userEvent.click(removeGood);
    await expectNotRefused(input);
  },
};

export const PartlyRefusedPasteKeepsItsErrorControlled: Story = {
  ...PartlyRefusedPasteKeepsItsError,
  tags: ['!dev', '!autodocs'],
  args: {},
  render: () => <TagsHost />,
};

/** An app that writes the tags its own way, and passes them back later. */
export const PartlyRefusedPasteKeepsItsErrorWithASlowApp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TagsHost later accept={(next) => next.map((tag) => tag.toLowerCase())} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await pasteInto(input, 'GOOD, bad');
    await expectRefused(input, 'bad');
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('button', { name: 'Remove good' })).toBeVisible();
    await expectRefused(input, 'bad');
    // The next change is the app's own.
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expectNotRefused(input);
  },
};

/** An app that turns down the added tag too: the next change of the tags still ends the error. */
export const PartlyRefusedPasteErrorGoesWhenTheAppAddsNothing: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TagsHost accept={(next) => next.filter((tag) => tag !== 'good')} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await pasteInto(input, 'good, bad');
    await expectRefused(input, 'bad');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expectNotRefused(input);

    await pasteInto(input, 'good, bad');
    await expectRefused(input, 'bad');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove one' }));
    await expectNotRefused(input);
  },
};

/** A refused typed text is still in the field: its error outlives a change of the tags. */
export const RefusedTypedTextKeepsItsErrorWhileInTheField: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', defaultValue: ['one', 'two', 'three'], validate: notBad },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    await userEvent.type(input, 'bad{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove one' }));
    await expect(input).toHaveValue('bad');
    await expectRefused(input, 'bad');
    // A refused paste shows its own error, then gives the place back.
    await pasteInto(input, 'bad2, four');
    await expectRefused(input, 'bad2');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove two' }));
    await expectRefused(input, 'bad');
    await userEvent.type(input, 'x');
    await expectNotRefused(input);
  },
};

export const PickingASuggestionEndsTheErrorOfTheTypedText: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Tags',
    suggestions: SUGGESTIONS,
    validate: (text: string) => SUGGESTIONS.includes(text),
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Tags' });
    await userEvent.type(input, 'des{Enter}');
    await expectRefused(input, 'des');
    await userEvent.click(await page.findByRole('option', { name: 'design' }));
    await expect(input).toHaveValue('');
    await expectNotRefused(input);
  },
};

/** A suggestion `validate` turns down leaves the field empty: the error says why no tag came. */
export const RefusedSuggestionShowsItsError: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    label: 'Tags',
    defaultValue: ['one'],
    suggestions: ['good', 'bad'],
    validate: notBad,
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Tags' });
    await userEvent.type(input, 'ba');
    await userEvent.click(await page.findByRole('option', { name: 'bad' }));
    await expect(input).toHaveValue('');
    await expectRefused(input, 'bad');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove one' }));
    await expectNotRefused(input);
  },
};

export const OnInputChangeGivesTheTextBeingTyped: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: 'Tags', validate: notBad, onInputChange: fn() },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Tags' });
    const texts = () => (args.onInputChange as ReturnType<typeof fn>).mock.calls.map(([t]) => t);
    await userEvent.type(input, 'ab');
    await expect(texts()).toEqual(['a', 'ab']);
    // Entered, the text is a tag and the field is empty.
    await userEvent.keyboard('{Enter}');
    await expect(texts()).toEqual(['a', 'ab', '']);
    // Nothing typed: nothing to say, nor for a pasted list, which never is in the field.
    await userEvent.keyboard('{Enter},{Backspace}');
    await userEvent.paste('one, two');
    await expect(texts()).toHaveLength(3);
    // A pasted text without a separator is typed in.
    await userEvent.paste('bad');
    await expect(texts().slice(3)).toEqual(['bad']);
    // Refused, it stays in the field.
    await userEvent.keyboard('{Enter},');
    await expect(input).toHaveValue('bad');
    await expect(texts()).toHaveLength(4);
    await userEvent.clear(input);
    await expect(texts().slice(4)).toEqual(['']);
  },
};

/** An error that arrives above an open menu moves the field: the menu goes down and up with it. */
export const MenuFollowsAFieldPushedDown: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [error, setError] = useState('');
    return (
      <div className="max-w-md space-y-4">
        <Input label="Name" error={error} />
        <TagInput label="Tags" suggestions={SUGGESTIONS} />
        <button
          type="button"
          onClick={() => setError((shown) => (shown ? '' : 'This name is taken.'))}
        >
          Answer
        </button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    // Fonts first, so a late font swap can't move the field by itself.
    await document.fonts.ready;
    const input = canvas.getByRole('combobox', { name: 'Tags' });
    await userEvent.click(input);
    const list = await page.findByRole('listbox');
    const gap = () => list.getBoundingClientRect().top - input.getBoundingClientRect().bottom;
    const top = input.getBoundingClientRect().top;
    const before = gap();
    // Not a user's click, which would close the menu: the answer comes from elsewhere.
    const answer = canvas.getByRole('button', { name: 'Answer' });
    answer.click();
    await waitFor(() => expect(input.getBoundingClientRect().top).toBeGreaterThan(top + 10));
    await waitFor(() => expect(gap()).toBeCloseTo(before, 0));
    answer.click();
    await waitFor(() => expect(input.getBoundingClientRect().top).toBeCloseTo(top, 0));
    await waitFor(() => expect(gap()).toBeCloseTo(before, 0));
    await expect(list).toBeVisible();
  },
};
