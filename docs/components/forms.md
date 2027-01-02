# Forms

Storybook group: Forms. The text fields, selects and pickers are documented in Storybook; this page holds the ones that need more than their props. The rich text editor is in [Optional entries](../guides/optional-entries.md#editor).

The words the form components write themselves (the names of their buttons, their placeholders and
error lines, what their live regions announce) are `labels`: translate them once with
`LabelsProvider` ([Translating](../guides/translating.md)), or for one field with its own `labels`
prop, which wins. A text that holds a value is a function of it: `tagInput.added: (tags, count) =>
…`. The keys are the component's name, `datePicker`, `fileInput`, `formFooter`…, and `englishLabels`
lists them all.

`react-day-picker/locale` has translated locales for `Calendar`, with names of their own for the
buttons, which the dictionary overrides when the app sets them. `DatePicker` has no `locale` prop
(it takes `calendarLocale`), so by default its calendar writes the months and weekdays in English
whatever the dictionary says. Props: [`Calendar`](../api/forms.md#calendar),
[`DatePicker`](../api/forms.md#datepicker).

## Slider

Storybook: [Slider](https://sckyzo.github.io/cosmos/?path=/docs/forms-slider--docs).

`Slider` is a position on a scale, or a range of it. The tick of `reference` is drawn with or
without `marks`; a `reference` at an end of the scale gives its color to that end label. Props:
[`Slider`](../api/forms.md#slider).

```tsx
import { Slider } from '@sckyzo/cosmos-react';

<Slider
  label="Text size"
  tooltip="Scales every text of the interface."
  min={0}
  max={3}
  marks
  reference={1}
  formatValue={(n) => ['Small', 'Default', 'Large', 'Extra large'][n]}
  value={stop}
  onChange={(n) => setStop(n as number)}
/>;
```

```tsx
import { Slider } from '@sckyzo/cosmos-react';

<Slider
  label="Price"
  defaultValue={[200, 800]}
  max={1000}
  step={10}
  formatValue={(n) => `$${n}`}
  onChange={(range) => setPrice(range)}
/>;
```

## Color and phone fields

Storybook: [Color Input](https://sckyzo.github.io/cosmos/?path=/docs/forms-color-input--docs), [Phone Input](https://sckyzo.github.io/cosmos/?path=/docs/forms-phone-input--docs).

`ColorInput` picks a color from named swatches (arrows move between them) or a hex field. Props:
[`ColorInput`](../api/forms.md#colorinput).

`PhoneInput` is a country list and a number field. The names of the countries come from
`Intl.DisplayNames` in the page language. A calling code shared by several countries keeps the
current one if it has it, else takes the code's main country. The package carries no phone
metadata: plug `libphonenumber-js` or another library into `format` and `validate`. Props:
[`PhoneInput`](../api/forms.md#phoneinput).

```tsx
import { isValidPhoneNumber } from 'libphonenumber-js';
import { ColorInput, PhoneInput } from '@sckyzo/cosmos-react';

<ColorInput label="Event colour" value={colour} onChange={setColour} />

<PhoneInput
  label="Phone number"
  defaultCountry="FR"
  value={phone}
  onChange={setPhone}
  validate={(v) => (isValidPhoneNumber(v) ? undefined : 'Enter a valid phone number.')}
/>
```

## Error summary

Storybook: [Error Summary](https://sckyzo.github.io/cosmos/?path=/docs/forms-error-summary--docs). The whole screen is in [Examples/Settings](https://sckyzo.github.io/cosmos/?path=/story/examples-settings--load-error).

`ErrorSummary` is the banner a form shows above its fields when it could not be submitted. Each
link moves the focus to its field and brings it to the middle of the view, so a keyboard or screen
reader user lands on the field to fix without scrolling for it. The summary names the fields, it
does not repeat their messages. A `field` that is not on the page leaves the link to the browser,
which follows `#field`. Entries that name the same field each keep their link. Props:
[`ErrorSummary`](../api/forms.md#errorsummary).

```tsx
import { ErrorSummary, Input } from '@sckyzo/cosmos-react';

<ErrorSummary
  title="We couldn’t save your changes"
  errors={[
    { field: 'name', label: 'Organisation name' },
    { field: 'booking-url', label: 'Booking URL' },
  ]}
/>
<Input id="name" label="Organisation name" error="Enter a name." />
<Input id="booking-url" label="Booking URL" error="That address is taken." />
```

`labels.message` rewrites the sentence around the links for another language or wording. It owns
the words that depend on the count ("field" and "fields", "needs" and "need") and how the links are
joined.

```tsx
import { Fragment } from 'react';
import { ErrorSummary } from '@sckyzo/cosmos-react';

<ErrorSummary
  title="Nous n’avons pas pu enregistrer"
  errors={errors}
  labels={{
    message: (count, links) => (
      <>
        Corrigez {count} {count === 1 ? 'champ' : 'champs'} :{' '}
        {links.map((link, i) => (
          <Fragment key={i}>
            {i > 0 && (i === links.length - 1 ? ' et ' : ', ')}
            {link}
          </Fragment>
        ))}
        .
      </>
    ),
  }}
/>;
```

## Messages under a field

Storybook: [Field errors](https://sckyzo.github.io/cosmos/?path=/docs/forms-field-errors--docs).

The line under a field (its `description`, `helperText`, `error` or `success` message) is the same piece in
`Input`, `Select`, `Combobox`, `MultiSelect`, `PhoneInput`, `ColorInput`, `DatePicker`,
`FileInput`, `TimePicker`, the card fields and the `CheckboxGroup` and `RadioGroup`. A message that
shows after the first render, such as an error after a submit, unfolds under the field in 200ms
instead of pushing the rest of the form down at once, and folds back and is removed when it clears.
A field that has its message from the first render simply has it. How it is read does not change:
it is the same element with the same `id` and `aria-live`, in the accessibility tree and named by the
field from the render that shows it, and out of both from the render that hides it. `Textarea` keeps
a line for its message and counter, so its error shows in place and nothing moves. `DatePicker` and
`TimePicker` are described by those lines too; the range picker describes both its triggers.

A `description` stays when the field is in error or shows a success message: the hint it gives
still holds while the value is refused. The message is a line of its own under it, and the field is
described by both, the description first (`<id>-desc`, then `<id>-msg`). Every field with a
`description` does so, `RichTextEditor` included. The `helperText` of `Combobox` and `MultiSelect`
gives its place to the `error` instead.

## Time picker

Storybook: [Time Picker](https://sckyzo.github.io/cosmos/?path=/docs/forms-time-picker--docs).

`TimePicker` writes its own text and reads what is typed as a time, `0830`, `9.45` or the locale's
own day periods included. While the person types, `onChange` waits for the minutes (or a day
period). A text that is no time goes back to the value when the field is left. With `name`, a form
gets the value from a hidden input. Props: [`TimePicker`](../api/forms.md#timepicker).

A time that sits next to its date with no label of its own takes `labelSpace`:

```tsx
import { DatePicker, TimePicker } from '@sckyzo/cosmos-react';

<div className="flex items-start gap-3">
  <DatePicker label="Start date" value={day} onChange={setDay} weekStartsOn={1} />
  <TimePicker aria-label="Start time" labelSpace hourCycle="h23" value={time} onChange={setTime} />
</div>;
```

## Date range presets

Storybook: [Date Picker](https://sckyzo.github.io/cosmos/?path=/docs/forms-date-picker--docs).

`DatePicker mode="range"` takes `presets`: buttons next to the calendar that set the whole range in
one click. A `range` that is a function makes its days when the picker draws. Props:
[`DatePicker`](../api/forms.md#datepicker).

```tsx
import { endOfMonth, startOfMonth, subDays } from 'date-fns';
import { DatePicker, type DateRangePreset } from '@sckyzo/cosmos-react';

const presets: DateRangePreset[] = [
  { label: 'Last 7 days', range: (today) => ({ from: subDays(today, 6), to: today }) },
  { label: 'This month', range: (today) => ({ from: startOfMonth(today), to: endOfMonth(today) }) },
  { label: 'First quarter', range: { from: new Date(2026, 0, 1), to: new Date(2026, 2, 31) } },
];

<DatePicker
  mode="range"
  label="Report period"
  presets={presets}
  value={range}
  onChange={setRange}
/>;
```

Picking a range by hand takes two clicks. The first day starts it and the calendar stays open. The
second ends it, in order whichever day comes first, and the calendar closes; the same day twice is a
range of one day. Opened on a finished range, a click starts another. Picking a preset does what
picking its two days does, `onChange` included. The preset of the current range is also tinted, so
reopening the calendar shows which one is on. A preset gets `today` at the start of its day, so
`to: today` covers that whole day for a host that filters on `<= to`.

## Combobox with typed text

Storybook: [Combobox](https://sckyzo.github.io/cosmos/?path=/docs/forms-combobox--docs).

`allowCustomValue` makes the typed text the value of a `Combobox`, for a field that suggests (a
catalogue, a list of tags) and lets the user write their own entry. Props:
[`Combobox`](../api/forms.md#combobox).

```tsx
import { Combobox } from '@sckyzo/cosmos-react';

<Combobox
  label="Item"
  allowCustomValue
  value={item}
  onChange={setItem}
  onSelect={(option) => setRate(RATES[option.value])}
  options={catalogue}
  placeholder="Select or type an item"
/>;
```

- A text equal to the `value` of an option names that option: keep the values (SKUs, ids) out of
  what people type, or use the labels as values.
- With an option active, Enter picks it and the form stays put; with none, Enter closes the list
  and goes on to submit the form around the field.
- The "No matches found." or `labels.emptyCustom` message is a status line under the list, not an
  option, so the input points at nothing and a screen reader reads it when the list turns empty.
  `MultiSelect` says it the same way.

## Select

Storybook: [Select](https://sckyzo.github.io/cosmos/?path=/docs/forms-select--docs).

`Select` is a native `<select>`: a form, a label and the platform's keyboard and phone picker work
as they do for any select. Cosmos draws the closed field in every browser; the open list is the
browser's. Where it takes the look of the `Combobox` list, it has the same panel, rows of
`py-row-8 px-3` (36px at the default density) and the accent under the pointer or the keyboard
focus. For a list that looks the same in every browser, with typing to filter, descriptions or an
icon on each option, use [`Combobox`](#combobox-with-typed-text).

The icon in the closed field follows the value, each change and the reset of its form. An option
holding an icon has it in its markup: in a test, `userEvent.selectOptions` picks it by its value,
since it matches a text against the option's `innerHTML`. Props: [`Select`](../api/forms.md#select).

```tsx
import { BookOpen, StickyNote, Tag } from 'lucide-react';
import { Select } from '@sckyzo/cosmos-react';

<Select
  label="Kind"
  icon={Tag}
  options={[
    { value: 'note', label: 'Note', icon: StickyNote },
    { value: 'logbook', label: 'Logbook entry', icon: BookOpen },
  ]}
/>;
```

## Time range select

Storybook: [Time Range Select](https://sckyzo.github.io/cosmos/?path=/docs/forms-time-range-select--docs).

`TimeRangeSelect` picks the window of a chart or a page: a `Select` of relative ranges and, when you
want one, a Pause button for the data behind it. Pausing is the host's job: the component only
reports it. Props: [`TimeRangeSelect`](../api/forms.md#timerangeselect).

- The text of a range with no `label` takes the largest unit that divides its `ms`, except that a
  single day is 24 hours ("Last 24 hours", "Last 7 days"). The French dictionary writes these with
  the right article and agreement.
- A `value` or `defaultValue` that is not one of `ranges` makes the select show the first range
  while the state holds the unknown value, and development builds warn once.
- The Pause button reads "Pause" with a pause icon, "Resume" with a play icon once paused, so it
  takes no `aria-pressed`.

## Number input

Storybook: [Number Input](https://sckyzo.github.io/cosmos/?path=/docs/forms-number-input--docs).

`NumberInput` writes a number between `min` and `max` with step buttons. Props:
[`NumberInput`](../api/forms.md#numberinput).

```tsx
import { NumberInput } from '@sckyzo/cosmos-react';

<NumberInput
  aria-label="Rate"
  controls="stacked"
  prefix="$"
  unit="/h"
  value={rate}
  onChange={setRate}
  min={0}
/>;
```

- `prefix` is in a `<bdi>` of its own, small and dimmed like `unit`. It is part of neither the value
  nor the accessible name: name the field with `aria-label` or a `FormRow`.
- A field made wider than its content, by a width in `className` or by `fullWidth`, gives the room
  to the value: the arrows stay on the end edge (with `controls="sides"`, the buttons stay on both
  edges and the value is centred between them).
- Leaving the field or pressing Enter also gives an empty field its value back and rewrites the text
  as the value. Enter is not prevented, so in a form the submit that follows reads the committed
  value.
- With `integer`, give whole bounds as well as a whole `step`.

## Form footer

Storybook: [Form Footer](https://sckyzo.github.io/cosmos/?path=/docs/forms-form-footer--docs).

`FormFooter` is the Cancel and Save row of a form. With `sticky`, the buttons wrap under `extra` on
a narrow screen, and a field that takes the focus is scrolled clear of the bar (WCAG 2.4.11).
`submitDescribedBy` applies to the built-in submit button only, not to buttons you pass as
`children`. Props: [`FormFooter`](../api/forms.md#formfooter).

```tsx
import { FormFooter } from '@sckyzo/cosmos-react';

<form id="settings">
  {/* fields */}
  <p id="why-disabled">Change a setting to save.</p>
  <FormFooter
    sticky
    formId="settings"
    submitDisabled={!dirty}
    submitDescribedBy="why-disabled"
    onCancel={reset}
  />
</form>;
```

## Form row

Storybook: [Form Row](https://sckyzo.github.io/cosmos/?path=/docs/forms-form-row--docs).

`FormRow` puts a label and its description at the start of a row and the control at the end. The
control goes under the label below `sm`, and also wherever the row is too narrow for the two.
`PasswordInput` reads the row too, as `Input` does. The row's description comes last among the ids a
field is described by, after its own message and the `aria-describedby` you pass. For a control that
does not read the row, `children` is a function. Props: [`FormRow`](../api/forms.md#formrow).

```tsx
import { FormRow } from '@sckyzo/cosmos-react';

<FormRow label="Region" description="Where the cluster runs">
  {({ labelId, descriptionId }) => (
    <select aria-labelledby={labelId} aria-describedby={descriptionId}>
      …
    </select>
  )}
</FormRow>;
```

The `label` of an `Input` takes a node too, like that of a `FormRow`: a word set apart ("Type **17**
to confirm"). The spaces between its parts stay in the accessible name.

```tsx
import { Input } from '@sckyzo/cosmos-react';

<Input
  label={
    <>
      Type <strong>{count}</strong> to confirm
    </>
  }
/>;
```

## Toggle

Storybook: [Toggle](https://sckyzo.github.io/cosmos/?path=/docs/forms-toggle--docs).

A `Toggle` is named like an `Input`, and its `description` is never part of its name: a switch
labelled "Sound" with a description is named "Sound" (it used to be "Sound Two short tones…"). A
test that finds it by label and description together must use the label, and can check the
description with `toHaveAccessibleDescription`. Props: [`Toggle`](../api/forms.md#toggle).

## Line items editor

Storybook: [Line Items Editor](https://sckyzo.github.io/cosmos/?path=/docs/forms-line-items-editor--docs).

`LineItemsEditor` is the list of lines of a new invoice or order. It adds up what the user types
and nothing else: tax, discounts and shipping are the page's. Props:
[`LineItemsEditor`](../api/forms.md#lineitemseditor).

```tsx
import { useState } from 'react';
import { LineItemsEditor, Totals, type LineItem } from '@sckyzo/cosmos-react';

const [lines, setLines] = useState<LineItem[]>([]);

<LineItemsEditor
  aria-label="Invoice items"
  currency="USD"
  locale="en-US"
  value={lines}
  onChange={setLines}
  catalogue={[
    { label: 'Landing page design', rate: 950 },
    { label: 'Copy editing (per page)', rate: 45 },
  ]}
  error={submitted && lines.length === 0 ? 'Add at least one line.' : undefined}
  footer={({ subtotal }) => (
    <>
      <Totals.Row label="Tax (20%)" value={subtotal * 0.2} />
      <Totals.Total label="Total due" value={subtotal * 1.2} />
    </>
  )}
/>;
```

- **Value.** The editor gives an `id` to every line it adds: use it as the key of your own data. A
  pick from the catalogue is one `onChange` call, with the label and the rate together.
- **Layout.** The 42rem is a container query, so a card beside a summary switches on its own width,
  not the window's. As a grid, the titles are drawn once above it. Narrower, each card keeps the
  titles of its fields in view, the item on the full width, the quantity and the rate side by side,
  and "Add line" as wide as the editor. Every field has a name of its own, "Quantity, line 2".
- **Item.** Typing, even the whole label of a catalogue entry, never copies its rate. The list
  writes each rate for the currency. With a catalogue, the combobox toggle is one more Tab stop per
  line.
- **Quantity and rate.** The quantity is a `NumberInput` with its arrows;
  `quantity={{ min: 0.5, step: 0.5 }}` suits hours. The rate is a `NumberInput` with no buttons and
  the sign of the currency in front, from 0 and in steps of the smallest unit of the currency (a
  browser checking the form around it refuses a rate with more decimals than the currency has).
- **Amounts and rounding.** The smallest unit is the one `Intl.NumberFormat` knows (2 decimals for
  USD, none for JPY, a half rounds up as it reads in decimal). Without a `currency` the figures are
  plain numbers, up to three decimals. `summarizeLineItems(lines, { currency, locale })` gives the
  same `{ subtotal }` for lines you hold from elsewhere, such as a draft loaded from a server.
- **Totals.** Besides `Totals.Row` and `Totals.Total`, `footer` can return a `Totals.Note`.
- **Errors.** `error` describes the editor and "Add line", the one button that can fix it. With no
  line, an empty state offers that button.
- **Keyboard.** Tab goes through the item, the quantity, the rate and the remove button of each
  line, then "Add line". A removed line never hands the focus to a field, which would open the list
  of a catalogue, so the same key removes the next line. A new line takes the focus in its item
  field.
- **Announcements.** The status says "Line 3 added. 3 lines." and "Line 2 removed. 2 lines left.
  Subtotal $1,900.00." and, when a committed cell changed the subtotal, "Subtotal $1,900.00".
- **Read only.** `readOnly` keeps the same grid and cards, for a sent invoice.
- **Words.** The two controls the editor borrows are not in its `labels`: the toggle of the
  catalogue's combobox ("Toggle options") and the arrows of the quantity ("Increase", "Decrease")
  take the `combobox` and `numberInput` words of `LabelsProvider`.

There is no reordering of lines and no limit on their number.

## Repeater

Storybook: [Repeater](https://sckyzo.github.io/cosmos/?path=/docs/forms-repeater--docs).

`Repeater` is a list of rows of your own fields: the links of a menu, the headers of a request,
environment variables. Where `LineItemsEditor` knows its fields (an item, a quantity, a rate), this
one draws whatever the function you give it returns, for an item of any type. Props:
[`Repeater`](../api/forms.md#repeater).

```tsx
import { useState } from 'react';
import { Input, Repeater } from '@sckyzo/cosmos-react';

type Link = { name: string; url: string };
const [links, setLinks] = useState<Link[]>([]);

<Repeater
  value={links}
  onChange={setLinks}
  create={() => ({ name: '', url: 'https://' })}
  rowLabel={(link, i) => link.name || `Link ${i + 1}`}
  max={10}
  labels={{ add: 'Add a link', empty: 'No custom link' }}
>
  {(link, { label, update }) => (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Input
        aria-label={`Name, ${label}`}
        value={link.name}
        onChange={(e) => update({ ...link, name: e.target.value })}
      />
      <Input
        aria-label={`URL, ${label}`}
        value={link.url}
        onChange={(e) => update({ ...link, url: e.target.value })}
      />
    </div>
  )}
</Repeater>;
```

- A `rowLabel` that returns an empty string falls back to `labels.row(n)`.
- Rows keep their React key through adds and removes. Rows you bring in yourself take one from
  their position: a host that reorders rows of uncontrolled fields should hold their state in the
  item.

## Permission grid

Storybook: [Permission Grid](https://sckyzo.github.io/cosmos/?path=/docs/forms-permission-grid--docs).

`PermissionGrid` is the editor of a role, or the matrix of roles against permissions, the same grid
read in the other direction. Build the keys of its value with `cellKey`: it escapes a colon or a
backslash in a column id, and a backslash in a row id, so `('a:b', 'c')` and `('a', 'b:c')` are two
cells. For any other id, a row id with colons such as `invoices:edit` included, the key is plain
`row:column`. Props: [`PermissionGrid`](../api/forms.md#permissiongrid).

```tsx
import { cellKey, PermissionGrid } from '@sckyzo/cosmos-react';

const columns = [
  { id: 'admin', label: 'Admin', readOnly: true }, // built in: shown, not editable
  { id: 'editor', label: 'Editor' },
  { id: 'viewer', label: 'Viewer' },
];
const groups = [
  {
    id: 'invoices',
    label: 'Invoices',
    rows: [
      { id: 'invoices.view', label: 'View invoices' },
      { id: 'invoices.edit', label: 'Edit invoices', columns: ['admin', 'editor'] }, // not for viewers
    ],
  },
];

<PermissionGrid
  ariaLabel="Permissions by role"
  groups={groups}
  columns={columns}
  defaultValue={[cellKey('invoices.view', 'admin'), cellKey('invoices.edit', 'admin')]}
  onChange={(granted) => setRole({ ...role, granted })}
  error={granted.length === 0 ? 'Grant at least one permission' : undefined}
/>;
```

- A box with nothing left to change is not drawn.
- **Keyboard.** Left and Right follow the reading direction. A group's header row has one cell, so
  moving down onto it lands on its box, and moving on takes the focus back to the column it came
  along. Nothing wraps. The focus goes to the box itself, so a screen reader announces its name and
  state; a read-only or empty cell takes the focus itself. The whole cell is the click target, not
  only the 18px box.
- **Narrow screens.** The keyboard scrolls the focused cell clear of the header row and the first
  column. There is no list layout.
- `error` also outlines the grid.

Groups are always open: they do not collapse.

## Password strength

Storybook: [Password Strength Meter](https://sckyzo.github.io/cosmos/?path=/docs/forms-password-strength-meter--docs), [Password Policy Checker](https://sckyzo.github.io/cosmos/?path=/docs/forms-password-policy-checker--docs).

`PasswordPolicyChecker` lists the rules a password must meet. `defaultPasswordRules(password,
labels)` words its five rules from the same `labels`, in English when it is called with the password
alone; `SignUpForm` and `NewPasswordForm` pass it their provider's. `PasswordStrengthMeter` is the
other half: how strong the password is, not whether it follows the rules. Its `labels` takes the
words to translate. Props: [`PasswordPolicyChecker`](../api/forms.md#passwordpolicychecker),
[`PasswordStrengthMeter`](../api/forms.md#passwordstrengthmeter).

```tsx
import { PasswordStrengthMeter } from '@sckyzo/cosmos-react';

<PasswordStrengthMeter
  score={2}
  labels={{ name: 'Robustesse', levels: ['Très faible', 'Faible', 'Moyen', 'Bon', 'Fort'] }}
/>;
```

Give the meter an `id` and pass it as the field's `aria-describedby`, so the level is read when the
field takes focus; `Input` adds it to its own description.

```tsx
import { useId } from 'react';
import { PasswordInput, PasswordStrengthMeter } from '@sckyzo/cosmos-react';

const meterId = useId();

<PasswordInput
  label="New password"
  autoComplete="new-password"
  aria-describedby={meterId}
  value={password}
  onChange={(e) => setPassword(e.target.value)}
/>
<PasswordStrengthMeter id={meterId} score={estimate(password)} />
```

Cosmos bundles no estimator, so it adds no weight to a page that does not need one.
`NewPasswordForm` and `SignUpForm` take one as `strength` (see [Auth forms](layout.md#auth-forms)).
This one has no dependency and suits a page that wants a first version: it counts at most two characters for each
distinct one, steps up at 8, 12, 16 and 20 of them, and moves one step for the kinds of character
used.

```ts
const estimate = (password: string): number => {
  const useful = Math.min(password.length, 2 * new Set(password).size);
  const base = useful < 8 ? 0 : Math.min(4, 1 + Math.floor((useful - 8) / 4));
  if (base === 0) return 0;
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((c) => c.test(password)).length;
  return Math.max(0, Math.min(4, base + (classes >= 3 ? 1 : classes === 1 ? -1 : 0)));
};
```

For a real app, use [zxcvbn-ts](https://zxcvbn-ts.github.io/zxcvbn/): it knows common passwords,
keyboard patterns and dates. Its dictionaries are large, so load them with `import()` when the
password field appears, and keep a score of 0 until they are in:

```tsx
import { useEffect, useState } from 'react';

const [zxcvbn, setZxcvbn] = useState<ZxcvbnFactory | null>(null);
useEffect(() => {
  void (async () => {
    const [{ ZxcvbnFactory }, common, en] = await Promise.all([
      import('@zxcvbn-ts/core'),
      import('@zxcvbn-ts/language-common'),
      import('@zxcvbn-ts/language-en'),
    ]);
    setZxcvbn(
      new ZxcvbnFactory({
        translations: en.translations,
        graphs: common.adjacencyGraphs,
        dictionary: { ...common.dictionary, ...en.dictionary },
      })
    );
  })();
}, []);

const score = zxcvbn ? zxcvbn.check(password).score : 0;
```

## Card fields

> **Security.** Cosmos never handles real card data. A real checkout takes the card through its
> payment provider's hosted fields (iframes the provider serves), which keep the number off your
> app and out of its PCI scope. These fields are for demos, prototypes and providers that hand the
> values to your own code: the value sits in your page's state, so the page is in scope. They set no
> `name` attribute, so a plain form post never sends a card by accident, and they log and keep
> nothing.

Storybook: [Card Fields](https://sckyzo.github.io/cosmos/?path=/docs/forms-card-fields--docs).

`CardNumberInput`, `CardExpiryInput` and `CardCvcInput` are three fields that work alone (an "add a
card" page may only ask for a date). `CardFields` is an optional group around the three. Props:
[`CardNumberInput`](../api/forms.md#cardnumberinput),
[`CardExpiryInput`](../api/forms.md#cardexpiryinput),
[`CardCvcInput`](../api/forms.md#cardcvcinput), [`CardFields`](../api/forms.md#cardfields).

```tsx
import { CardCvcInput, CardExpiryInput, CardFields, CardNumberInput } from '@sckyzo/cosmos-react';

<CardFields
  legend="Card details"
  value={card}
  onChange={setCard}
  errors={{ number: errors.number, expiry: errors.expiry, cvc: errors.cvc }}
  error="Your card was declined."
/>

<CardNumberInput label="Card number" value={number} onChange={setNumber} onBrandChange={setBrand} />
<CardExpiryInput label="Expiry date" value={expiry} onChange={setExpiry} />
<CardCvcInput label="Security code" brand={brand} value={cvc} onChange={setCvc} />
```

**Typing.** In the number, Backspace on the space between two groups removes the digit before it,
and anything that is not a digit is dropped. The `<input>`s carry `inputmode="numeric"` and
`autocomplete="cc-number"`, `cc-exp` and `cc-csc`, so browsers and password managers fill them.
Numbers, dates and codes read left to right in any page: each field is a `dir="ltr"` island, as
`PhoneInput` is, and its label and message keep the page's side.

**Brand.** The pill at the end of the number field is text, with no logos to keep up to date. A
lone leading digit that several brands share gives `null` until the next ones tell them apart.

**Validation belongs to the page.** Unlike `PhoneInput`, the fields write no error message of their
own and never turn red by themselves. The checks come as pure helpers you can call anywhere:

- `cardBrand(number)` returns the brand or `null`.
- `cardNumberLengths(brand)` lists the lengths the brand issues (12 to 19 for `null`).
- `luhnValid(number)` is the checksum, which catches a mistyped digit and not a card that does not
  exist (some UnionPay numbers are issued without it).
- `expiryValid(expiry, today?)` is a real month that is not over, a card holding through the end of
  its month; pass `today` to test it.
- `cardCvcLength(brand)` is 4 for `'amex'` and 3 otherwise.

```tsx
import { cardBrand, CardNumberInput, cardNumberLengths, luhnValid } from '@sckyzo/cosmos-react';

const numberError = () => {
  const brand = cardBrand(number);
  if (!cardNumberLengths(brand).includes(number.length)) return 'The card number is incomplete.';
  if (!luhnValid(number)) return 'Check the card number.';
};

<CardNumberInput
  label="Card number"
  value={number}
  onChange={setNumber}
  onBlur={() => setErrors((e) => ({ ...e, number: number ? numberError() : undefined }))}
  error={errors.number}
/>;
```

**Hosted fields.** A payment provider mounts its own field into a container you give it, so no
Cosmos component stands in for it. Keep the same layout: a `<fieldset>` and a `<legend>` as
`CardFields` draws, a label and a container per field styled like a Cosmos field (the height,
border and radius tokens, `h-ctrl-36` and `rounded-lg`), and the provider's SDK mounting into the
containers.

```tsx
<fieldset className="grid min-w-0 grid-cols-2 gap-4">
  <legend className="mb-3 text-sm font-medium text-gray-900 dark:text-white">Card details</legend>
  <div className="col-span-2">
    <label htmlFor="card-number" className="mb-1.5 block text-sm font-medium">
      Card number
    </label>
    <div
      id="card-number"
      className="h-ctrl-36 rounded-lg border border-gray-200 px-3 dark:border-gray-700"
    />
  </div>
  {/* the expiry and the code, one column each */}
</fieldset>
```

## Calendar month

Storybook: [Calendar](https://sckyzo.github.io/cosmos/?path=/docs/forms-calendar--docs), [Date Picker](https://sckyzo.github.io/cosmos/?path=/docs/forms-date-picker--docs).

The month slides when it changes, in `Calendar` and so in `DatePicker`, over `--cosmos-motion-base`
(200ms), and the next month comes in from the end of the line. The duration and easing are set
inline on the root from the theme's tokens (`--rdp-animation_duration`,
`--rdp-animation_timing`), so `data-motion="reduced"` and the device's `prefers-reduced-motion`
take the length to 0. The month that leaves is a copy the library keeps until the slide has played;
it is inert, and with `captionLayout="dropdown"` its dropdowns are hidden, so two sets never
overlap. `<Calendar animate={false} />` turns the slide off.

## Segmented control, checkbox and radio

Storybook: [Segmented Control](https://sckyzo.github.io/cosmos/?path=/docs/forms-segmented-control--docs), [Checkbox](https://sckyzo.github.io/cosmos/?path=/docs/forms-checkbox--docs), [Radio](https://sckyzo.github.io/cosmos/?path=/docs/forms-radio--docs).

The accent fill of a `SegmentedControl` is one element that slides to the option you pick, in
200ms, easing in and out, along the line (so it follows the reading direction). It is measured
again when an option changes size, with the text size or a web font, and it is placed with no
transition the first time. Until it is measured (a server render) the selected option draws its own
fill. In a `Checkbox` and a `Radio` the check, the dash of the indeterminate state and the dot grow
from half their size as they fade in, in 120ms, and shrink back as they fade out.

A row of options can be too wide for a phone (a list of periods, of views): `narrow="select"` puts a
`Select` in its place below `sm`, and `ref.current.focus()` works at every width. A click on a
`disabled` option focuses it and checks nothing. A click on the `description` of a `Radio` still
picks it. Props: [`SegmentedControl`](../api/forms.md#segmentedcontrol),
[`Radio`](../api/forms.md#radio), [`RadioGroup`](../api/forms.md#radiogroup).

```tsx
import { SegmentedControl } from '@sckyzo/cosmos-react';

<SegmentedControl
  aria-label="Period"
  narrow="select"
  options={periods}
  value={period}
  onChange={setPeriod}
/>;
```

`Checkbox` and `Toggle` call `onChange` with the new state, not with the event. Props:
[`Checkbox`](../api/forms.md#checkbox), [`Toggle`](../api/forms.md#toggle).

```tsx
import { useState } from 'react';
import { Checkbox, Toggle } from '@sckyzo/cosmos-react';

export function AlertSettings() {
  const [email, setEmail] = useState(true);
  const [muted, setMuted] = useState(false);
  return (
    <>
      <Checkbox
        label="Send an email"
        description="One message per alert."
        checked={email}
        onChange={setEmail}
      />
      <Toggle label="Mute everything" checked={muted} onChange={setMuted} />
    </>
  );
}
```

## Mark style picker

Storybook: [Mark Style Picker](https://sckyzo.github.io/cosmos/?path=/docs/forms-mark-style-picker--docs).

`MarkStylePicker` is a field for how a mark of a `NodeGrid` looks (a color, a fill, a shape), made
for a settings page with one picker per state of a map. Props:
[`MarkStylePicker`](../api/forms.md#markstylepicker).

```tsx
import { useState } from 'react';
import {
  FormRow,
  MarkStylePicker,
  NodeGrid,
  type MarkStyle,
  type NodeGridState,
} from '@sckyzo/cosmos-react';

const [styles, setStyles] = useState<Record<string, MarkStyle>>(saved);
const states: NodeGridState[] = SLURM.map(({ id, label }) => ({ id, label, ...styles[id] }));

<>
  {SLURM.map(({ id, label }) => (
    <FormRow key={id} label={label}>
      <MarkStylePicker
        value={styles[id]}
        onChange={(style) => setStyles((current) => ({ ...current, [id]: style }))}
      />
    </FormRow>
  ))}
  <NodeGrid groups={groups} states={states} legend />
</>;
```

- The trigger keeps one width at each size (18rem at `md`, never wider than its container), so it
  stays in place in its row, and the panel under it, while the words change; words too long for it
  are cut, and its name keeps them whole.
- The panel is named by the field and lines up with the start side of the trigger (its right edge in
  right to left). Its arrow keys follow the reading direction and run through both lines of colors.
  Escape gives the focus back to the trigger. It opens with the focus on the checked color, without
  scrolling the page.
- A style read back from storage may lack a part, or carry one of a later version. The picker draws
  it all the same (an unknown color is written as its key), warns once, and the next pick gives a
  whole style.

## Icon picker

Storybook: [Icon Picker](https://sckyzo.github.io/cosmos/?path=/docs/forms-icon-picker--docs).

`IconPicker` picks one icon from a list the app gives, such as the icon of a sidebar link. It
knows no icon set of its own: the value is the name the app stores. Props:
[`IconPicker`](../api/forms.md#iconpicker).

```tsx
import { Database, House, Server } from 'lucide-react';
import { FormRow, IconPicker, type IconMap } from '@sckyzo/cosmos-react';

const SHORT_LIST: IconMap = { house: House, server: Server, database: Database /* … */ };

// lucide's whole set, in a chunk of its own, imported once; `kebab` turns ArrowDown into arrow-down.
let rest: Promise<IconMap> | undefined;
const loadAll = () =>
  (rest ??= import('lucide-react').then(({ icons }) =>
    Object.fromEntries(Object.entries(icons).map(([name, icon]) => [kebab(name), icon]))
  ));

<FormRow label="Link icon">
  <IconPicker icons={SHORT_LIST} loadMore={loadAll} value={link.icon} onChange={setIcon} />
</FormRow>;
```

- The trigger is an outline icon button. The panel opens under it, as a dialog named by the field
  alone, with eight icons to a row, the picked one marked `aria-pressed`. A full set of 1,600 icons
  never draws at once.
- `loadMore` adds the loaded icons after the short list, each name once. The picker calls it once
  per picker: cache the import in your function, as above, so the pickers of a page share it.
