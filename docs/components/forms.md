# Forms

Storybook group: Forms. The text fields, selects and pickers are documented in Storybook; this page holds the ones that need more than their props. The rich text editor is in [Optional entries](../guides/optional-entries.md#editor).

The words the form components write themselves (the names of their buttons, their placeholders and
error lines, what their live regions announce) are `labels`: translate them once with
`LabelsProvider` ([Translating](../guides/translating.md)), or for one field with its own `labels`
prop, which wins. A text that holds a value is a function of it: `tagInput.added: (tags, count) =>
…`. The keys are the component's name, `datePicker`, `fileInput`, `formFooter`…, and `englishLabels`
lists them all.

`Calendar` hands the names it writes (the month buttons, the dropdowns, a day, a week number) to
react-day-picker as its `labels`, from its `calendar` key. The month and weekday names are not
there: they come from react-day-picker's `locale`, a date-fns `Locale` that `Calendar` takes as a
prop (`react-day-picker/locale` has translated ones, with names of their own for the buttons, which
the dictionary overrides when the app sets them). `DatePicker` takes no `locale`, so its calendar
writes the months and weekdays in English whatever the dictionary says. Its weeks start on the day
its `calendarLocale` starts them, Sunday in English; `weekStartsOn` (0 for Sunday to 6 for Saturday)
sets that day and wins over the locale's: `weekStartsOn={1}` matches `EventCalendar`, which starts
on Monday.

## Slider

Storybook: [Slider](https://sckyzo.github.io/cosmos/?path=/docs/forms-slider--docs).

`Slider` is a position on a scale, or a range of it. One `value` (with `defaultValue` and
`onChange(value)`): a number draws one handle, a pair `[minimum, maximum]` draws two, which can meet
but never cross. `min`, `max` and `step` default to 0, 100 and 1. `label` sits on the left of the
header, the current value on the right, and `min` and `max` under the track; `formatValue(n)` writes
all of them and the value a screen reader announces. `label` also names the handles ("Price minimum"
and "Price maximum" for a range): without a visible label, give `aria-label`. `marks` draws a tick at
every `step`, `intent` colors the fill (`brand`, `success`, `warning` or `danger`). `tooltip` adds a
`?` after the label whose tooltip holds the text, as on `FormRow`. `reference` points out one value
under the track, such as the default a reset returns to: its tick, drawn with or without `marks`,
and its label (`formatValue`) take the color of the header's value, between the two end labels (at
an end, the end label takes it). A value off the scale is not drawn.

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

`ColorInput` picks a color from named swatches (a radio group, arrows move between them) or a hex
field with a preview square. The value is the lowercase `#rrggbb`: the field accepts `#abc`, `abc`
and `#aabbcc`, and only a valid hex reaches `onChange(hex)`. Leaving the field with an invalid draft
shows an error and keeps the value. `presets` replaces the eight default swatches (`[]` for the hex
field alone); each is a `{ value, label }`, and the label is what a screen reader announces.

`PhoneInput` joins a country list and the number field in one border. The value is the E.164 number
(`+33612345678`) or `''`: `onChange(value)` gets `''` until the number is valid, which the light
check decides (digits only, 4 or more, 15 at most with the country code). The list searches by
name, ISO code or calling code; names come from `Intl.DisplayNames` in the page language.
`defaultCountry` (an ISO 3166-1 code, `US` by default) sets the country until a number says
otherwise, and `countries` limits the list. Typing `+` and a known calling code switches the
country, picking a country keeps the digits. A calling code shared by several countries keeps the
current one if it has it, else takes the code's main country. The package carries no phone metadata:
`format(country, national)` shapes the digits as they are typed and `validate(value)` returns the
message for a number it rejects, so a host can plug `libphonenumber-js` in.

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

`ErrorSummary` is the banner a form shows above its fields when it could not be submitted: how many
fields need attention, and a link to each. Each link moves the focus to its field and brings it
to the middle of the view, so a keyboard or screen reader user lands on the field to fix without
scrolling for it. Draw each field's own message under the field (`error` on `Input`, `Select`…):
the summary names the fields, it does not repeat the messages.

`errors` is one `{ field, label }` per field in error, in the order of the page. `field` is the
`id` of the field or of any box around it: the link focuses the field if that is the `id` of the
input, else the first enabled input, select, textarea or button inside the box. A `field` that is
not on the page leaves the link to the browser, which follows `#field`. Entries that name the same
field each keep their link. An empty list draws nothing, so the summary can stay in the markup. `title` defaults to "There is a problem". It is an
`AlertBanner` in `danger`, so it is announced as it appears.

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

The sentence around the links ("Fix 3 fields and try again: … need attention.") is English by
default. `labels.message` writes it for another language or another wording: a function of the
number of fields and the array of links, one per entry, in order, that returns the sentence. It owns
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

The line under a field (its `description`, `error` or `success` message) is the same piece in
`Input`, `Select`, `Combobox`, `MultiSelect`, `PhoneInput`, `ColorInput`, `DatePicker`,
`FileInput`, `TimePicker`, the card fields and the `CheckboxGroup` and `RadioGroup`. A message that
shows after the first render, such as an error after a submit, unfolds under the field in 200ms
instead of pushing the rest of the form down at once, and folds back and is removed when it clears.
A field that has its message from the first render simply has it. How it is read does not change:
it is the same element with the same `id` and `aria-live`, in the accessibility tree and named by the
field from the render that shows it, and out of both from the render that hides it. `Textarea` keeps
a line for its message and counter, so its error shows in place and nothing moves. `DatePicker` and
`TimePicker` are described by those lines too, and marked `aria-invalid` while there is an error; the
range picker describes both its triggers, and an `aria-describedby` of the host is read after them.

A `description` stays when the field is in error or shows a success message: the hint it gives
still holds while the value is refused ("Slurm shows it as the drain reason"). The message is a line
of its own under it, and the field is described by both, the description first (`<id>-desc`, then
`<id>-msg`). Every field with a `description` does so: `Input`, `Textarea`, `Select`, `FileInput`,
the card fields, `ColorInput`, `PhoneInput`, `DatePicker`, `TimePicker` and `RichTextEditor`.

## Time picker

Storybook: [Time Picker](https://sckyzo.github.io/cosmos/?path=/docs/forms-time-picker--docs).

`TimePicker` writes its own text, on the clock of `hourCycle`: `h23` writes `08:30` and `20:30`,
`h12` writes `8:30 AM` and `8:30 PM`, in every browser. It defaults to the clock of the app's
`locale` (`LabelsProvider`), else the browser's. What is typed is read as a time: `830`, `0830`,
`8:30`, `20h30`, `9.45`, `8:30 pm`, or the locale's own day periods. While the person types,
`onChange` waits for the minutes (or a day period): `8` becomes 08:00 once the field is left. A
text that is no time goes back to the value when the field is left. The value is always `HH:MM` on
24 hours (`''` for no time), and `onChange(time, event)` gets the input's change event, whether the
time was typed or picked.

A click, or Up or Down, opens the list of the times of the day: every `step` minutes from 15 up,
every 30 minutes below (the default `step` is 1), from `min` (or midnight) to `max` (or the end of
the day). A `max` before `min` runs over midnight. The focus stays in the field: the arrows move in
the list, Enter picks, Escape closes it, as in `Combobox`. With `name`, a form gets the `HH:MM`
value from a hidden input, whatever the field writes.

A time that sits next to its date with no label of its own takes `labelSpace`: it keeps the room of
a label above the field, so the two fields line up. Name it with `aria-label`:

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
one click ("Last 7 days", "This month"). Each is a `label` and a `range`, which is either a fixed
`{ from, to }` or a function of today that makes the range when the picker draws:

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

Picking a range by hand takes two clicks. The first day starts it: `onChange` gets
`{ from, to: undefined }` and the calendar stays open. The second ends it, in order whichever day
comes first, and the calendar closes; the same day twice is a range of one day. Opened on a finished
range, a click starts another. Picking a preset does what picking its two days does: the range is
set, `onChange` is called with it and the calendar closes. The preset whose days are the current range is marked `aria-current` and
tinted, so reopening the calendar shows which one is on. A preset that falls outside `fromDate` or
`toDate` is disabled. The group of presets is named "Date range presets" for a screen reader;
`labels.presets` replaces it, for a page in another language.

`today` is the date the presets count from, and the one the calendar marks as today; it defaults to
now. A preset gets it at the start of its day, as a day picked in the calendar is, so `to: today`
covers that whole day for a host that filters on `<= to`. Pass a fixed date in a test, so the days a
preset makes do not depend on the day it runs. The presets are a column at the end of the calendar
from `sm` up, and wrap under it below `sm`; they come after the calendar in the tab order at both
widths.

## Combobox with typed text

Storybook: [Combobox](https://sckyzo.github.io/cosmos/?path=/docs/forms-combobox--docs).

`Combobox` picks one of its `options`: the text typed only filters the list, and when focus leaves
the field goes back to the option selected. `allowCustomValue` makes the text the value instead, for
a field that suggests (a catalogue, a list of tags) and lets the user write their own entry.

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

- `value` is an option's `value` or the text itself, and `onChange(value)` fires on every keystroke,
  as an `Input`'s does. A text equal to the `value` of an option names that option: keep the values
  of the options (SKUs, ids) out of what people type, or use the labels as values.
- `onSelect(option)` fires when the user picks an option (a click, or Enter on the active one) and
  never for typed text. It is how a host fills what depends on the pick, such as a price.
- Nothing is active until an arrow key moves there, so Enter keeps the text instead of taking the
  first match. With no option active, Enter closes the list and goes on to submit the form around
  the field; with one active, it picks it and the form stays put.
- When no option matches, the list stays closed: the text is accepted. `labels.emptyCustom` opens it
  with that message ("Press Enter to use this text"). Without `allowCustomValue` the list opens on
  "No matches found." (`labels.empty` changes it). The message is a status line under the list, not
  an option, so the input points at nothing and a screen reader reads it when the list turns empty.
  `MultiSelect` says it the same way.
- Without a visible `label`, `aria-label` names the input, as for a field in a row of lines. A
  `label` wins: the name is the one on screen.

## Select

Storybook: [Select](https://sckyzo.github.io/cosmos/?path=/docs/forms-select--docs).

`Select` is a native `<select>`: `onChange` gets the native event, `ref` is the `<select>`, and a
form, a label and the platform's keyboard and phone picker work as they do for any select. The
closed field is drawn by Cosmos in every browser. The open list is the browser's:

- Where the browser can draw it from CSS (`appearance: base-select`, Chromium for now), the list
  takes the look of the `Combobox` list: the same panel, rows of `py-row-8 px-3` (36px at the
  default density), a check mark on the picked option, the accent under the pointer or the
  keyboard focus. Nothing changes for the closed field.
- Elsewhere, and in a phone's picker, the list is the system's own, native and unstyled by us: its
  rows are as tall as the platform makes them.
- For a list that looks the same in every browser, with typing to filter, descriptions or an icon on
  each option, use [`Combobox`](#combobox-with-typed-text).

`icon` draws an icon at the start of the closed field, as on `Input`. An option's own `icon` takes
its place while that option is picked, in every browser: the field follows the value, each change
and the reset of its form. In the open list the option's icon is drawn before its label only where
the browser draws that list from CSS; the system's list shows the label alone. An option holding an
icon has it in its markup: in a test, `userEvent.selectOptions` picks it by its value, since it
matches a text against the option's `innerHTML`.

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
want one, a Pause button for the data behind it.

- `ranges` defaults to `TIME_RANGES` (5, 15 and 30 minutes, 1, 6 and 24 hours, 7 days). Each is
  `{ value: '15m', ms: 900000, label? }`. `TIME_RANGES` is exported, so a page that got `'6h'` from
  its URL finds the `ms` behind it.
- A range with no `label` reads `labels.last(count, unit)`, from its `ms`: the largest unit that
  divides it, except that a single day is 24 hours. So the defaults read "Last 5 minutes", "Last
  hour", "Last 24 hours", "Last 7 days", and the French dictionary writes them with the right
  article and agreement.
- `value`, `defaultValue` and `onChange(value)` are the usual pair, and the first range is the
  default. A `value` or `defaultValue` must be one of `ranges`: otherwise the select shows the first
  range while the state holds the unknown value, and development builds warn once. The Pause button shows when `paused`, `defaultPaused` or `onPausedChange` is given, with
  the same pair. It reads "Pause" with a pause icon, "Resume" with a play icon once paused, so it
  takes no `aria-pressed`. The range can change while paused.
- The select and the button wrap on a narrow screen. Pausing is the host's job: the component only
  reports it.

## Number input

Storybook: [Number Input](https://sckyzo.github.io/cosmos/?path=/docs/forms-number-input--docs).

`NumberInput` writes a number between `min` and `max` with step buttons, `−` / `+` on the edges or
stacked arrows (`controls="stacked"`). `unit` follows the value, inside the border, and `prefix`
comes before it: a currency sign, a protocol.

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

- `prefix` takes text or a node. It sits on the start edge of the value (the right one in right to
  left, in a `<bdi>` of its own), small and dimmed like `unit`. It is part of neither the value nor
  the accessible name: name the field with `aria-label` or a `FormRow`.
- A field made wider than its content, by a width in `className` or by `fullWidth`, gives the room
  to the value: the arrows stay on the end edge (with `controls="sides"`, the buttons stay on both
  edges and the value is centred between them).
- `width` sizes the input alone (`w-20` by default), and the buttons, the prefix and the unit come
  on top of it: two fields with the same `width` and different units are not as wide. To line
  fields up in a column, give the whole control one width with `controlWidth` (`controlWidth="w-48"`):
  the input takes what the buttons and the unit leave. `fullWidth` wins over it.
- `error` marks the field invalid: a red border and `aria-invalid`. It carries no message, a
  `NumberInput` having no text of its own: write it under the field and point `aria-describedby` at
  it (a `FormRow` does the same with its description).
- `controls="none"` draws the field alone, start-aligned like the stacked layout, for a price or an
  amount where a step of one means nothing. The arrow keys of the field still step by `step`.
- Typing passes through an empty field or a value outside `min`…`max`: only a valid number reaches
  `onChange`. Leaving the field or pressing Enter commits it: an out-of-range number is clamped, an
  empty field gets its value back and the text is rewritten as the value. Enter is not prevented, so
  in a form the submit that follows reads the committed value.
- `integer` makes a whole-number field: "1.5" does not reach `onChange` while typed, a decimal is
  rounded to the nearest whole number when the field is committed (then clamped to `min`…`max`), and
  the input takes `inputMode="numeric"`. `step` stays yours: give a whole one, and whole bounds.

## Form footer

Storybook: [Form Footer](https://sckyzo.github.io/cosmos/?path=/docs/forms-form-footer--docs).

`FormFooter` is the Cancel and Save row of a form. With `sticky` it is a bar stuck to the bottom of
its scroll container, 16px above the edge: a raised surface with a border and a shadow of its own
(`bordered` does not apply), the buttons wrapping under `extra` on a narrow screen. The container is
the footer's nearest scrollable ancestor, or the page when it scrolls on the window.

While a sticky footer is mounted it sets `scroll-padding-bottom` on that container to its own height
plus its distance from the edge (16px, or the `bottom` you give it), kept current as it resizes,
and puts back the value the container had when it goes (a `style` of your own, or none). The
container is found once, when the footer mounts. A field that takes the focus is then scrolled clear of the bar
(WCAG 2.4.11), with nothing for the page to add. With two sticky footers in one container the last
one mounted sets the padding, and the container gets its own value back once both are gone.

`submitDescribedBy` is the id of the element that says why the submit button is disabled; it goes in
the button's `aria-describedby`. It applies to the built-in submit button only, not to buttons you
pass as `children`.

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
control goes under the label below `sm`, and wherever the row is too narrow for the two; a switch
stays at the end. The Cosmos controls inside read the row: it names them and describes them. That
now includes `Input` and `Textarea` (and so `PasswordInput`), after `Toggle`, `NumberInput`,
`SearchInput`, `Select` and `SegmentedControl`. A control with a name of its own keeps it: an
`aria-label`, or a `label` for `Input` and `Textarea`. The row's description comes last among the
ids a field is described by, after its own message and the `aria-describedby` you pass.

For any other control, `children` may be a function. It gets `{ labelId, descriptionId }`, and the
control puts them where they belong. There is no `cloneElement`: a wrapper component between the row
and the control would swallow what it clones.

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

`descriptionId` is `undefined` when the row has no description. `FormRowIds` is the type of the
argument.

The `label` of a `FormRow`, like the `label` of an `Input`, takes a node as well as a string: a word
set apart ("Type **17** to confirm"), a sign beside the name. Its text is the control's accessible
name, so a decorative icon in it takes `aria-hidden`, and the spaces between its parts stay in the
text.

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

A `Toggle` is named like an `Input`, first match wins: the `aria-label` or `aria-labelledby` you
pass, then its own `label`, then the label of the `FormRow` it sits in (which applies only when the
`Toggle` has no label of its own). Its `description` is always its accessible description, joined
to the one of the `FormRow` and to any `aria-describedby` you pass, and never part of its name.
Label and description stay inside the `<label>`, so a click on either flips the switch.

This changes a name: a switch with the label "Sound" and a description used to be named "Sound Two
short tones…", and is now named "Sound". A test that finds it by its label and description together
must use the label, and can check the description with `toHaveAccessibleDescription`.

## Line items editor

Storybook: [Line Items Editor](https://sckyzo.github.io/cosmos/?path=/docs/forms-line-items-editor--docs).

`LineItemsEditor` is the list of lines of a new invoice or order: an item, a quantity, a rate and the
amount worked out from them, with lines added and removed and the subtotal under them. It adds up
what the user types and nothing else: tax, discounts and shipping are the page's.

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

- **Value.** A line is `{ id, item, quantity, rate }`, the rate in units of the currency (`24.5`, not
  2450 cents). `value`, `defaultValue` and `onChange(lines, { subtotal })` follow the usual
  controlled and uncontrolled pair; only `undefined` means uncontrolled. The editor starts with no
  line (`defaultValue` to change that) and gives an `id` to every line it adds: use it as the key of
  your own data. `onChange` fires on every keystroke, a pick, a line added or a line removed. A pick
  from the catalogue is one call, with the label and the rate together.
- **Layout.** From 42rem of its own width (a container query, so a card beside a summary switches on
  its own width, not the window's) the lines are a grid with the amounts aligned in a column, and
  the titles are drawn once above it. Narrower, each line is a card with the titles of its fields in
  view, the item on the full width, the quantity and the rate side by side, and "Add line" as wide
  as the editor. Every field has a name of its own, "Quantity, line 2".
- **Item.** A plain text field, or, with a `catalogue` of `{ label, rate }`, a `Combobox` that also
  takes what the user types (`allowCustomValue`). Picking an entry copies its rate to the line;
  typing, even the whole label of an entry, never does. The list shows each rate written for the
  currency. With a catalogue, the combobox toggle is one more Tab stop per line.
- **Quantity and rate.** The quantity is a `NumberInput` with its arrows, at least 1 and in steps of
  1; `quantity={{ min: 0.5, step: 0.5 }}` for hours. The rate is a `NumberInput` with no buttons and
  the sign of the currency in front, from 0 and in steps of the smallest unit of the currency (a
  browser checking the form around it refuses a rate with more decimals than the currency has).
- **Amounts and rounding.** Each line is quantity times rate, rounded to the smallest unit of the
  currency as `Intl.NumberFormat` knows it (2 decimals for USD, none for JPY, a half rounds up as it
  reads in decimal), then the amounts shown are added: the subtotal is always the sum of the rows.
  Without a `currency` the figures are plain numbers, up to three decimals.
  `summarizeLineItems(lines, { currency, locale })` gives the same `{ subtotal }` for lines you hold
  from elsewhere, such as a draft loaded from a server.
- **Totals.** Under the lines the editor draws a `Totals` block with the subtotal, hidden while there
  are no lines. `footer` receives `{ subtotal }` and returns the rows that follow it (`Totals.Row`,
  `Totals.Total`, `Totals.Note`), written with the editor's currency and locale. `footer={false}`
  draws no block, for a page that shows the summary in a card of its own and reads the subtotal from
  `onChange`.
- **Errors.** `errors` is keyed by line `id`, each with an `item`, `quantity` or `rate` message under
  its cell; the cell is marked `aria-invalid` and described by it. `error` is a message for the
  editor as a whole ("Add at least one line."), described by the editor and by "Add line", the one
  button that can fix it. With no line, an empty state offers that button.
- **Keyboard.** Tab goes through the item, the quantity, the rate and the remove button of each
  line, then "Add line". Enter in a field does what it does without the editor: it submits the form
  around it, or picks the option of the list; it never adds a line. A removed line hands the focus
  to the remove button of the line that took its place, the one of the new last line when the last
  line is removed, or "Add line" when none is left (never into a field, which would open the list of
  a catalogue), so the same key removes the next line. A new line takes the focus in its item field.
- **Announcements.** A polite status says "Line 3 added. 3 lines." and "Line 2 removed. 2 lines
  left. Subtotal $1,900.00." and, when a cell is committed (focus leaves it, or Enter) and the
  subtotal changed, "Subtotal $1,900.00". Nothing is said on a keystroke.
- **Read only.** `readOnly` shows the lines as text, with no field, no "Add line" and no remove
  button, in the same grid and cards, for a sent invoice.
- **Words.** `labels` replaces the texts of the editor itself, for another language: the column
  titles, the item placeholder, "Add line", the subtotal row, the empty state, and the functions
  that write the names of the fields, the title of a line, the remove buttons and the announcements.
  The two controls it borrows keep their English names: the toggle of the catalogue's combobox
  ("Toggle options") and the arrows of the quantity ("Increase", "Decrease").

There is no reordering of lines and no limit on their number.

## Repeater

Storybook: [Repeater](https://sckyzo.github.io/cosmos/?path=/docs/forms-repeater--docs).

`Repeater` is a list of rows of your own fields, each with a remove button, and an "Add" button
under them: the links of a menu, the headers of a request, environment variables. Where
`LineItemsEditor` knows its fields (an item, a quantity, a rate), this one draws whatever the
function you give it returns, for an item of any type.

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

- `value` and `onChange`, or `defaultValue`, as on every field. `create()` makes the item of a new
  row.
- The function gets the item and the row: its `index`, its `label`, `update(next)` (an item, or a
  function of the current one) and `remove()`. Put the row's `label` in the names of its fields,
  so two rows don't read the same.
- `rowLabel(item, index)` names a row ("Wiki"), for its group and its remove button
  ("Remove Wiki"). Without it, or when it returns an empty string, `labels.row(n)` ("Row 2").
- "Add" moves the focus to the first field of the new row. A removed row hands it to the remove
  button of the row that took its place, or of the new last row, or to "Add" when none is left.
  Both are said in a live region (`labels.added`, `labels.removed`).
- `max` disables "Add" once that many rows are there, with `labels.maxReached(max)` next to it.
  `disabled` disables "Add" and the remove buttons; your fields are yours to disable.
- With no row, `labels.empty` stands in their place.
- Rows keep their React key through adds and removes. Rows you bring in yourself take one from
  their position: a host that reorders rows of uncontrolled fields should hold their state in the
  item.

## Permission grid

Storybook: [Permission Grid](https://sckyzo.github.io/cosmos/?path=/docs/forms-permission-grid--docs).

`PermissionGrid` is the editor of a role, or the matrix of roles against permissions: permissions
grouped by area down the side (`groups`), actions or roles across the top (`columns`), a checkbox in
each cell. It is the same grid either way, read in the other direction. The value is the list of
granted cells, each written `cellKey(rowId, columnId)` (the row id, a colon, the column id), with
`defaultValue` and `onChange(value)` as for every control.

Ids are how the grid tells things apart, so each must be unique: a row id across the whole grid
(not only inside its group), a group id among the groups, a column id among the columns. Two rows
with one id share their cells, and two groups with one id merge their box and their count. Build
the keys with `cellKey` rather than by hand: it escapes a colon or a backslash in a column id (and
a backslash in a row id) with a backslash, so `('a:b', 'c')` and `('a', 'b:c')` are two cells.
For any other id, a row id with colons such as `invoices:edit` included, the key is plain
`row:column`.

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

- **Select all.** Each row has a box in the first column, each column one in its header, each
  group one in its header row, and the corner holds one for the whole grid. A box shows the dash
  (`indeterminate`) when it covers some granted cells and not all. A click on a mixed box grants
  everything it covers, and the next click clears it.
- **Not applicable and read-only.** A row's `columns` lists the columns it applies to; the others
  are empty cells that no one can grant. A column with `readOnly` (a built-in role), or the whole
  grid with `readOnly`, shows what is granted as an icon, with a text for the screen reader
  ("Edit invoices, Admin: granted, read-only") instead of a disabled checkbox. Both are left out of
  every box and of every count, and the keys they hold in `value` are kept as they are. A box with
  nothing left to change is not drawn.
- **Names.** Each cell's checkbox is named by its row and its column ("Edit invoices, Admin"), the
  boxes of a row, a column or a group "Select all for <name>". `labels` replaces these, the header
  of the first column (`rowHeader`, "Permission" by default), the read-only texts and the message
  below, for another language.
- **Keyboard.** The grid is a `role="grid"`, an ARIA grid, not a table of checkboxes: it takes one
  Tab stop, and the arrow keys move between cells (Left and Right follow the reading direction),
  Home and End go to the ends of the row, Ctrl+Home and Ctrl+End to the ends of the grid, and Space
  toggles the box in focus. A group's header row has one cell, so moving down onto it lands on its
  box, and moving on takes the focus back to the column it came along. Nothing wraps. The focus goes to the box itself, so a screen reader announces its name and
  state; a read-only or empty cell takes the focus itself. The whole cell is the click target, not
  only the 18px box.
- **Announcements.** After a box that grants or clears several cells, a polite status says how many
  permissions are granted ("8 of 26 permissions granted"), out of the cells a user can change. A
  single cell says nothing: the screen reader already announces the box that changed.
- **Narrow screens.** The grid scrolls sideways inside its own frame and the page does not. The
  header row and the first column stay in view, and the keyboard scrolls the focused cell clear of
  them. `maxHeight` makes the grid scroll vertically too, keeping the header row visible; there is
  no list layout.
- **Error.** `error` is written under the grid, outlines it, and is the grid's description
  (`aria-describedby`), so a screen reader reads it with the grid.

Groups are always open: they do not collapse.

## Password strength

Storybook: [Password Strength Meter](https://sckyzo.github.io/cosmos/?path=/docs/forms-password-strength-meter--docs), [Password Policy Checker](https://sckyzo.github.io/cosmos/?path=/docs/forms-password-policy-checker--docs).

`PasswordPolicyChecker` lists the rules a password must meet, each with a tick or a cross; a screen
reader also hears "met" or "not met" after each label (`labels` translates both words, and the
title). `defaultPasswordRules(password, labels)` words its five rules with the `minLength`,
`uppercase`, `lowercase`, `number` and `symbol` keys of the same `labels`, in English when it is
called with the password alone; `SignUpForm` and `NewPasswordForm` pass it their provider's.
`PasswordStrengthMeter` is the other half: how strong the password is, not whether it follows the
rules. `score` is 0 to 4 (zxcvbn's scale): that many of the four slots of the bar fill, and the
level reads above them ("Password strength: Fair"). A slot grows in from the start edge when the
score reaches it, and the colour fades from one level to the next, over 300 ms; with reduced motion
each level shows at once. `labels` takes the words to translate:

```tsx
import { PasswordStrengthMeter } from '@sckyzo/cosmos-react';

<PasswordStrengthMeter
  score={2}
  labels={{ name: 'Robustesse', levels: ['Très faible', 'Faible', 'Moyen', 'Bon', 'Fort'] }}
/>;
```

The bar is decoration (`aria-hidden`). The visible text is what a screen reader reads when the field
takes focus, if you point the field at it: give the meter an `id` and pass it as the field's
`aria-describedby`, which `Input` adds to its own description. A hidden polite status announces a
new level once the score has held for 800 ms, so nobody is read to on every key, and says nothing
when the meter first shows.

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
card" page may only ask for a date) and take the usual field props: `label`, `description`,
`error`, `required`, `size`, `disabled`, `labelTrailing`, and the attributes of the `<input>` such as
`onBlur`. `className` goes on the wrapper. `CardFields` is an optional group around the three: a
`<fieldset>` with a shared `legend` and `error`, the number on its own line, the expiry and the code
in two equal columns (still two at 375px), and the brand handed from the number to the code through
context.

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

**Typing.** The number is grouped as it is typed, 4-4-4-4 and 4-6-5 for an Amex, and the caret stays
where it was after a digit typed or a number pasted in the middle; Backspace on the space between
two groups removes the digit before it. A pasted number with spaces or dashes is accepted, and
anything that is not a digit is dropped. The expiry shows `MM / YY`: a first digit from 2 to 9
becomes the month 02 to 09, and a pasted `12/2028` becomes `12 / 28`. The security code takes digits
only, 4 of them for an Amex and 3 for every other brand and while there is no brand; a code longer
than its brand allows is cut when the brand turns up. The `<input>`s carry `inputmode="numeric"` and
`autocomplete="cc-number"`, `cc-exp` and `cc-csc`, so browsers and password managers fill them.
Numbers, dates and codes read left to right in any page: each field is a `dir="ltr"` island, as
`PhoneInput` is, and its label and message keep the page's side.

**Brand.** The leading digits pick the brand: Visa, Mastercard, Amex, Discover, Diners Club, JCB or
UnionPay. Its name shows as text in a pill at the end of the number field (no logos, nothing to keep
up to date). `onBrandChange(brand)` reports it, with `null` once the digits no longer point to one.
A lone leading digit that several brands share gives `null` until the next ones tell them apart.

**Values.** `value`, `defaultValue` and `onChange(value)` carry digits only: the number as
`4111111111111111`, the expiry as `MMYY` (`'1228'`), the code as `123`. `CardFields` carries the
three as one `{ number, expiry, cvc }` (`CardValue`).

**Validation belongs to the page.** Unlike `PhoneInput`, the fields write no error message of their
own and never turn red by themselves: the page chooses when to check (on blur, on submit) and which
words to use, and passes the text as `error`. The checks come as pure helpers you can call anywhere:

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

`CardFields` takes `errors` (one message per field) and `error` for the whole card, under the three
fields and announced when it appears ("Your card was declined", a failed 3-D Secure check).
`labels` renames the three labels (`Card number`, `Expiry date`, `Security code`), and
`inputRefs` hands the three `<input>`s to the page, to focus the one a validation error names.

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

The month slides when it changes, in `Calendar` and so in `DatePicker`: react-day-picker's own
`animate` option is on, over `--cosmos-motion-base` (200ms) with the in-out easing, and the next
month comes in from the end of the line. Both are set inline on the root from the theme's tokens
(`--rdp-animation_duration`, `--rdp-animation_timing`), so `data-motion="reduced"` and the device's
`prefers-reduced-motion` take the length to 0. The month that leaves is a copy the library keeps
until the slide has played; it is inert, and with `captionLayout="dropdown"` its dropdowns are
hidden, so two sets never overlap. `<Calendar animate={false} />` turns the slide off.

## Segmented control, checkbox and radio

Storybook: [Segmented Control](https://sckyzo.github.io/cosmos/?path=/docs/forms-segmented-control--docs), [Checkbox](https://sckyzo.github.io/cosmos/?path=/docs/forms-checkbox--docs), [Radio](https://sckyzo.github.io/cosmos/?path=/docs/forms-radio--docs).

The accent fill of a `SegmentedControl` is one element that slides to the option you pick, in
200ms, easing in and out, along the line (so it follows the reading direction). It is measured
again when an option changes size, with the text size or a web font, and it is placed with no
transition the first time. Until it is measured (a server render) the selected option draws its own
fill. In a `Checkbox` and a `Radio` the check, the dash of the indeterminate state and the dot grow
from half their size as they fade in, in 120ms, and shrink back as they fade out.

A row of options can be too wide for a phone (a list of periods, of views). With
`narrow="select"`, below `sm` a `SegmentedControl` puts a `Select` in its place, with the same
options, value and `onChange`. The `Select` lists each option's `label`, without its icon or badge,
and shows an empty field while no option is selected. When a badge says something a phone needs too,
give the option a `narrowLabel`, the text it has in the `Select` ("Terrain (warning)"). The switch is
CSS only, so a server render and the first frame agree. `ref` is the control that shows, the
`<select>` below `sm` and the row's tab stop from there up, so `ref.current.focus()` works at every
width. The default, `narrow="row"`, keeps the row at every width.

An option can be offered and refused: `disabled` on a `SegmentOption` greys it out (`aria-disabled`),
and `disabledReason` says why, in a tooltip on hover and keyboard focus and as the radio's
description. The option stays focusable, so the keyboard reaches its reason: an arrow key lands on
it without checking it, and the next one moves on; a click focuses it and checks nothing. Under
`narrow="select"` the option is disabled in the `Select`, which cannot show the reason: say it
elsewhere if a phone needs it.

A `Radio`'s `description` (and the `description` of a `RadioGroup` option) is the radio's
description, linked with `aria-describedby`, and not part of its name: a disabled choice reads as
"Until the maintenance ends, dimmed", then its reason. A click on it still picks the radio.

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

`Checkbox` and `Toggle` call `onChange` with the new state, not with the event (a `Checkbox` passes
the event second). Uncontrolled, they take `defaultChecked`.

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

`MarkStylePicker` is a field that shows how a mark of a `NodeGrid` looks (a color, a fill, a shape)
and opens a panel to change it. It is made for a settings page with one picker per state of a map,
so the people who read the map pick how each state looks. Its value is a `MarkStyle`,
`{ intent, fill, shape }`: the part of a `NodeGridState` that is not its id or its label, so a
picked style spreads into a state as it is.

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

- The trigger is drawn with the field recipe at `size`, so it lines up with the other fields of a
  `FormRow`. It holds the mark as the grid draws it and the style in words ("Teal, half, square"),
  so the field reads without the color. Its name is the field's label (the `FormRow`'s, or your
  `aria-label` or `aria-labelledby`), then those words; with no label at all, "Mark style". It
  keeps one width at each size (18rem at `md`, never wider than its container), so it stays in
  place in its row, and the panel under it, while the words change; words too long for it are
  cut, and its name keeps them whole.
- The panel is a dialog named by the field, under the trigger and lined up with its start side
  (its right edge in right to left). It holds three radio groups, each one tab stop with the arrow
  keys inside, which follow the reading direction. The colors: the meaning colors on a first line,
  the category colors on a second, and the arrows run through both. The fills, each drawn in the
  current color and shape. The shapes, each drawn in the current color and fill.
- A pick sets the value at once and calls `onChange` with the whole style. The panel stays open, so
  the three parts can be picked in a row. Escape closes it and gives the focus back to the trigger;
  a click outside, or the focus leaving it, closes it too. It opens with the focus on the checked
  color, without scrolling the page.
- `value`, `defaultValue` and `onChange`, and `open`, `defaultOpen` and `onOpenChange`, are each a
  controlled or uncontrolled pair. The default style is a gray, solid square.
- `intents`, `fills` and `shapes` restrict the options: a layer whose states should only take
  meaning colors passes `intents={['success', 'warning', 'danger', 'neutral']}`. `fills` and
  `shapes` set the order of their options. The colors keep their two lines, the meaning colors
  first, then the category colors, each line in the order of `intents`. A value outside the lists
  is still shown on the trigger, no option of that part is checked, and the picker warns once in
  the console, in development builds.
- A style read back from storage may lack a part, or carry one of a later version. A missing or
  unknown fill reads as solid and a shape as square, as the grid draws them, and a missing color
  as gray; an unknown color is drawn gray and written as its key. The picker warns once, and the
  next pick gives a whole style.
- Its words are the `markStylePicker` labels: the headings of the panel, a name for each color,
  fill and shape, and `value(color, fill, shape)`, which writes the style from the three words, so
  another language orders and inflects them its own way. A color is named by its hue, not its
  meaning ("Green", not "Success"): a state such as Idle can take the green of `success`.

## Icon picker

Storybook: [Icon Picker](https://sckyzo.github.io/cosmos/?path=/docs/forms-icon-picker--docs).

`IconPicker` picks one icon from a list the app gives, such as the icon of a sidebar link. It
knows no icon set of its own: `icons` is the short list, 20 to 50 icons keyed by the name the app
stores, in the order shown, and `loadMore`, if given, loads the rest when it is asked for. The
value is the icon's name.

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

- The trigger is an outline icon button that shows the picked icon, and a dashed circle when none
  is picked or the name is in no list. Its name is the field's label (a `FormRow`'s, or your
  `aria-label` or `aria-labelledby`, else `labels.label`, "Icon"), then the picked icon's name
  (`labels.value(name)`, "none" with none): "Icon house". The panel is a dialog named by the field
  alone.
- It opens a panel under it: a search field, which takes the focus, then a grid of eight icons to
  a row, each a button named by its icon's name, the picked one pressed (`aria-pressed`). The
  search ignores case and reads a space as a hyphen: "arrow down" finds `arrow-down`. The grid
  draws 240 icons at most; past that it says how many match and asks for a longer search, so a
  full set of 1,600 icons never draws at once.
- With `loadMore`, an "All icons" button ends the grid. It loads the rest once, shows "Loading
  icons…" while it waits, then adds the loaded icons after the short list, each name once, and
  keeps the search. A failed load says so and offers a retry. When the value is in no icon of the
  short list, the picker loads the rest on mount, so an icon picked from it last time shows. The
  picker calls `loadMore` once per picker: cache the import in your function, as above, so the
  pickers of a page share it.
- The grid is one tab stop. The arrow keys move by an icon and by a row, left and right following
  the reading direction; Home and End go to the first and the last icon; Enter or Space picks,
  calls `onChange`, closes the panel and gives the focus back to the trigger. Down from the search
  field enters the grid. Escape, a click outside or the focus leaving the panel closes it.
- `value`, `defaultValue` and `onChange`, and `open`, `defaultOpen` and `onOpenChange`, are each a
  controlled or uncontrolled pair. An empty value is `''`.
- Its words are the `iconPicker` labels: `label`, `value(name)`, `search`, `noResults`,
  `moreMatches(count)`, `allIcons`, `loading`, `loadError` and `retry`.
