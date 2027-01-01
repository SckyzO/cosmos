# Data: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Data group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## Accordion

Questions that open one at a time. With `type="multiple"` several stay open, and the value is a list.

```tsx
import { Accordion } from '@sckyzo/cosmos-react';

const QUESTIONS = [
  { id: 'data', question: 'Where is the data kept?', answer: 'In the region you picked.' },
  { id: 'export', question: 'Can I export it?', answer: 'Yes, as CSV or through the API.' },
];

export const Faq = () => (
  <Accordion type="single" collapsible defaultValue="data">
    {QUESTIONS.map(({ id, question, answer }) => (
      <Accordion.Item key={id} value={id}>
        <Accordion.Trigger>{question}</Accordion.Trigger>
        <Accordion.Content>{answer}</Accordion.Content>
      </Accordion.Item>
    ))}
  </Accordion>
);
```

[Data/Accordion in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-accordion--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `appearance` | `'bordered'`, `'seamless'` | `'bordered'` | Visual variant. `bordered` (default) wraps each item in a border; `seamless` strips borders for a tighter look. |
| `size` | `'sm'`, `'md'` | `'sm'` | Row size. `sm` (default) is the compact list, `md` gives larger text and more padding. |
| `accentOpen` | `boolean` | `false` | Accent the open item: its title, icon and chevron take the accent color, so the open row reads at a glance. It sits on the list, not on each item, so a list reads in one style. Default `false`. |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Accordion.Root` from `@radix-ui/react-accordion`.

### Accordion.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Accordion.Item` from `@radix-ui/react-accordion`.

### Accordion.Trigger

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The title of the item. |
| `hideChevron` | `boolean` | `false` | Hide the chevron indicator. Default `false`. |
| `icon` | `ElementType` | – | Icon drawn before the title, any component taking `className` (a lucide icon). 16px, in the muted gray. The item's content lines up under the title on its own. Default none. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |

Also takes the other props of `Accordion.Trigger` from `@radix-ui/react-accordion`.

### Accordion.Content

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Accordion.Content` from `@radix-ui/react-accordion`.

## Amount

A figure of money in running text, a cell or a row of totals. It is written by
`formatMoney`, so it follows the locale and the currency, in tabular digits that line up in a
column, on one line. It sits in a `<bdi>`, so the sign and the digits keep their order in a
right-to-left page and a minus never jumps to the other side of the figure. It takes the colour
and the weight of the text around it; tint it with `className`.

A price in the language of the reader, in units and not in cents. `signDisplay` writes a plus in front of a gain.

```tsx
import { Amount } from '@sckyzo/cosmos-react';

export const Balance = () => (
  <dl className="grid w-64 grid-cols-2 gap-y-2">
    <dt>Plan</dt>
    <dd className="text-end">
      <Amount value={99} currency="EUR" trailingZeroDisplay="stripIfInteger" />
    </dd>
    <dt>GPU hours</dt>
    <dd className="text-end">
      <Amount value={1280.5} currency="EUR" />
    </dd>
    <dt>Refund</dt>
    <dd className="text-end">
      <Amount value={340} currency="EUR" signDisplay="exceptZero" />
    </dd>
  </dl>
);
```

[Data/Amount in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-amount--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | **required** | The amount, in units (`24.5`, not 2450 cents). |
| `currency` | `string` | – | ISO 4217 code (`'EUR'`): writes the value as a price. Without it, as a plain number. |
| `locale` | `string` | – | BCP 47 locale of the figure. Default `LabelsProvider`'s `locale`, else the user's. Pass it when the text around is in one. |
| `signDisplay` | `'auto'`, `'always'`, `'exceptZero'`, `'negative'`, `'never'` | `'negative'`\* | Which amounts get a sign. Default `negative`: a minus in front of a loss, nothing in front of a gain or of zero (no `-$0.00`). See `formatMoney`. |
| `trailingZeroDisplay` | `'auto'`, `'stripIfInteger'` | `'auto'`\* | `stripIfInteger` writes a whole amount with no decimals (`$24`) and keeps them on the others (`$24.50`). Default `auto`: every decimal of the currency. See `formatMoney`. |
| `format` | `(value: number) => string` | – | Writes the value yourself, in place of `currency`, `locale`, `signDisplay` and the rest. |
| `className` | `string` | – | |

Also takes the other props of `<bdi>`, except `children`.

## AuditDiff

What an audit log entry changed: each field with its old value and its new one.
`table` is a real table (Field, Before, After) that stacks below `sm`; `inline` is one line per
field for a feed or timeline entry. The old value is struck through on a red tint and the new one
on a green tint, and every cue also has a text: the column headers say Before and After, an
absent value reads "empty", and the words that moved in a long text are wrapped in `<del>` and
`<ins>` with a visually hidden "removed:" / "added:", so colour is never the only signal.
Values are React text, so markup in one shows as written. Each field name and value is isolated
in a `<bdi>`, so a phone number or a size keeps its order in a right-to-left page.

What a change touched, field by field: the value before and the one after.

```tsx
import { AuditDiff } from '@sckyzo/cosmos-react';

export const HostChange = () => (
  <AuditDiff
    changes={[
      { field: 'name', label: 'Name', before: 'node-a1', after: 'node-a01' },
      { field: 'alerts', label: 'Alerts', before: false, after: true },
      { field: 'note', label: 'Note', before: undefined, after: 'Moved to rack A' },
    ]}
  />
);
```

[Data/Audit Diff in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-audit-diff--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `changes` | `AuditChange[]` | **required** | One entry per field that changed. |
| `variant` | `'table'`, `'inline'` | `'table'` | `table` (default): Field, Before and After columns, below `sm` each change stacked as a block. `inline`: one line per field ("Role: Viewer → Admin"), for an entry of a feed or a timeline. |
| `formatValue` | `(value: unknown, change: AuditChange, side: 'before' \| 'after') => ReactNode` | – | Writes a value in place of the default text (strings as they are, numbers and booleans with `String`, objects and arrays as compact JSON). The word diff of a long text is skipped for a value this renders. Not called for an absent value, which shows "—". |
| `labels` | `Partial<AuditDiffLabels>` | – | The texts it writes, over `LabelsProvider`'s `auditDiff` and the English defaults. |
| `className` | `string` | – | |
| `aria-label` | `string` | – | |
| `aria-labelledby` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `<div>`, except `children`.

Types: [`AuditChange`](#auditchange-type), [`AuditDiffLabels`](#auditdifflabels-type).

### AuditChange (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `field` | `string` | **required** | The field's key. Names the row when `label` is not given. |
| `label` | `ReactNode` | – | What the row is called, when it differs from `field` ("Role" for `role_id`). |
| `before` | `unknown` | – | The value before the change. `null`, `undefined` and `''` mean the field was empty. |
| `after` | `unknown` | – | The value after the change. `null`, `undefined` and `''` mean the field was removed. |

### AuditDiffLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `field` | `string` | `'Field'` | Header of the first column of the `table` variant. Default `Field`. |
| `before` | `string` | `'Before'` | Header of the old values, and the "before" a screen reader hears in `inline`. Default `Before`. |
| `after` | `string` | `'After'` | Header of the new values, and the "after" a screen reader hears in `inline`. Default `After`. |
| `empty` | `string` | `'empty'` | Read in place of the "—" shown for a value that is absent. Default `empty`. |
| `removed` | `string` | `'removed:'` | Read before a word the new text no longer has. Default `removed:`. |
| `added` | `string` | `'added:'` | Read before a word the new text adds. Default `added:`. |

## BarList

A ranked list where each row is a label, a value and a thin bar scaled to the largest
value: top pages, top products, traffic by region, leaderboards. The value is text in the row
and the bar only repeats it, so it is hidden from assistive technology. With `showRank` the list
is an `ol`; with `href` or `onItemClick` each row is one link or button.

The biggest first, each with a bar as long as its value.

```tsx
import { BarList } from '@sckyzo/cosmos-react';

export const DiskByProject = () => (
  <BarList
    sort="desc"
    showRank
    formatValue={(value) => `${value} TB`}
    items={[
      { id: 'climate', label: 'Climate', value: 42, href: '/projects/climate' },
      { id: 'genomics', label: 'Genomics', value: 87, href: '/projects/genomics' },
      { id: 'render', label: 'Render', value: 12, hint: 'Cleaned on Friday' },
    ]}
  />
);
```

[Data/Bar List in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-bar-list--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BarListItem[]` | **required** | The rows, in the order shown unless `sort` changes it. |
| `max` | `number` | – | What a full bar stands for. Default: the largest value of `items`. Give two lists the same `max` to put them on one scale. |
| `formatValue` | `(value: number) => string` | – | Writes a value. Default: grouped digits, `12,480`, in `locale`. |
| `locale` | `string` | – | BCP 47 locale of the default digits (`'fr-FR'`: `12 480`). Default `LabelsProvider`'s `locale`, else `en-US`, so the figures read the same on every machine. `formatValue` wins. |
| `showRank` | `boolean` | `false` | Numbers the rows, in the order they are shown, and makes the list an `ol`. |
| `sort` | `'none'`, `'desc'` | `'none'` | `desc` orders the rows by value, largest first. Default `none`: the host orders them. |
| `intent` | `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of the bars. Default `brand`. |
| `onItemClick` | `(item: BarListItem) => void` | – | Makes every row one button that calls this with its item (a link when the item has `href`). |
| `loading` | `boolean` | `false` | Shows skeleton rows and sets `aria-busy`. As many rows as `items`, so the list keeps its height; five when there are none yet. |
| `labels` | `Partial<BarListLabels>` | – | The texts it writes, over `LabelsProvider`'s `barList` and the English defaults. |
| `aria-label` | `string` | – | Names the list for assistive technology ("Top pages"). |
| `className` | `string` | – | Classes added to the root element. |

Types: [`BarListItem`](#barlistitem-type), [`BarListLabels`](#barlistlabels-type).

### BarListItem (type)

A row. Its `data-*` attributes go on the row's link or button (on its box when the row is
neither).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable key of the row. |
| `label` | `ReactNode` | **required** | What is ranked: a page, a product, a country. A string label also reads in full on hover. |
| `value` | `number` | **required** | The figure of the row, which its bar draws as a share of `max`. |
| `icon` | `ReactNode` | – | Before the label: an icon, or a flag. Decorative, the label names the row. |
| `href` | `string` | – | Makes the whole row one link. |
| `delta` | `ReactNode` | – | After the value: normally a `<TrendDelta size="sm" />`. |
| `hint` | `ReactNode` | – | Muted text after the label ("/pricing" next to "Pricing"). Truncates with the label. |
| `intent` | `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | – | Color of this row's bar. Default: the list's `intent`. |

Also takes `data-*` attributes.

### BarListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No data'` | Shown in place of the list when `items` is empty. Default `No data`. |

## Clock

The time in a zone, ticking on the second boundary (on the minute without seconds):
a timeout to the next boundary, not an interval that drifts. It is a `timer` that is not
announced; every `Clock` on a page shares one timer. It renders in the browser only, with
dashes of the same width until then.

```tsx
import { Clock } from '@sckyzo/cosmos-react';
```

Used in the example of [`DateTime`](#datetime).

[Data/Clock in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-clock--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'inline'`, `'card'`, `'display'` | `'inline'` | Default `inline`. |
| `timeZone` | `string` | – | IANA zone (`Asia/Tokyo`). Default: the browser's zone. |
| `locale` | `string` | – | BCP 47 tag (`fr-FR`). Default `LabelsProvider`'s `locale`, else the browser's language. |
| `hour12` | `boolean` | – | 12-hour clock when `true`, 24-hour when `false`. Default: the locale's. |
| `showSeconds` | `boolean` | `true` | Shows the seconds, and ticks every second; without, it ticks every minute. Default `true`. |
| `showDate` | `boolean` | `false` | Shows the date under the time (before it, in `inline`). Default `false`. |
| `label` | `ReactNode` | – | Names the zone ("Tokyo"), above the time (before it, in `inline`). |
| `now` | `Date \| number` | – | Freezes the clock at this moment, and sets no timer. For stories and tests; leave it unset in an app. |
| `className` | `string` | – | Classes added to the root element. |

## Countdown

Counts down to `target`, in boxes (`tiles`), in a sentence (`inline`), as a clock
(`compact`), in a card (`card`) or in digits for a wall screen (`display`). It is a `timer` that
is not announced every second, calls `onComplete` once and stops at zero. It renders in the
browser only, with dashes of the same width until then.

The time left before something, in red for the last hour. `urgentBelow` is in seconds.

```tsx
import { useState } from 'react';
import { Countdown } from '@sckyzo/cosmos-react';

export function MaintenanceCountdown() {
  const [started, setStarted] = useState(false);
  return (
    <>
      <Countdown
        variant="card"
        target="2027-06-20T08:00:00Z"
        label="Maintenance in"
        completedLabel="Maintenance has started"
        urgentBelow={3600}
        onComplete={() => setStarted(true)}
      />
      {started && <p>Save your work.</p>}
    </>
  );
}
```

[Data/Countdown in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-countdown--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | `DateTimeValue` | **required** | The moment to count down to: a `Date`, a timestamp in milliseconds or an ISO 8601 string. |
| `variant` | `'tiles'`, `'inline'`, `'compact'`, `'card'`, `'display'` | `'tiles'` | Default `tiles`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | `tiles` only: `sm`, `md` (default) or `lg`. |
| `units` | `CountdownUnit[]` | – | The units `tiles`, `card` and `display` show, default all four. A unit left out rolls into the next smaller one: without `days`, 2 days 4 hours read 52 hours. In `card` and `display` the days also stay out of the clock while there are none left ("02:04:15", then "2d 04:15:30"). |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'neutral'` | The meaning of the count, as a color: `neutral` (default), or any `Intent`. |
| `urgentBelow` | `number` | – | Seconds left under which the intent becomes `danger`, whatever `intent` says: "The sale ends" in red for the last hour (`3600`). Unset: the color never changes. |
| `onComplete` | `() => void` | – | Called once when the count reaches zero, then the countdown stops. It is also called on mount when `target` is already past. A new `target` in the future arms it again. |
| `labels` | `Partial<CountdownLabels>` | – | The texts it writes (the captions of the `tiles`, the suffixes of the one-line forms, the default `label` and `completedLabel`), over `LabelsProvider`'s `countdown` and the English defaults. |
| `label` | `ReactNode` | `labels.ends`\* | `inline`, `card` and `display`: the text before the count (above it, in `card` and `display`). Default `labels.ends`, `Ends in`; `null` for none. |
| `completedLabel` | `ReactNode` | `labels.completed`\* | `inline`, `card` and `display`: the text once the count has reached zero, in place of `label`. Default `labels.completed`, `Ended`. |
| `aria-label` | `string` | – | Names the timer. `compact`, `card` and `display` default to the full count ("2 days 4 hours…"), read from `labels`. |
| `now` | `Date \| number` | – | Freezes the countdown at this moment, and sets no timer. For stories and tests; leave it unset in an app. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`DateTimeValue`](#datetimevalue-type), [`CountdownUnit`](#countdownunit-type), [`CountdownLabels`](#countdownlabels-type).

### DateTimeValue (type)

A moment: a `Date`, milliseconds since the epoch, or a string `Date.parse` reads (ISO 8601).

```ts
type DateTimeValue = Date | number | string;
```

### CountdownUnit (type)

```ts
type CountdownUnit = 'days' | 'hours' | 'minutes' | 'seconds';
```

### CountdownLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `days` | `string` | `'Days'` | Caption of the days tile, and the unit a screen reader hears. Default `Days`. |
| `hours` | `string` | `'Hours'` | … of the hours. Default `Hours`. |
| `minutes` | `string` | `'Minutes'` | … of the minutes. Default `Minutes`. |
| `seconds` | `string` | `'Seconds'` | … of the seconds. Default `Seconds`. |
| `shortDays` | `string` | `'d'` | Suffix of the days in the one-line forms (`2d 4h`). Default `d`. |
| `shortHours` | `string` | `'h'` | … of the hours. Default `h`. |
| `shortMinutes` | `string` | `'m'` | … of the minutes. Default `m`. |
| `shortSeconds` | `string` | `'s'` | … of the seconds. Default `s`. |
| `ends` | `string` | `'Ends in'` | The text before the count when the host passes no `label`. Default `Ends in`. |
| `completed` | `string` | `'Ended'` | The text once the count has reached zero, when the host passes no `completedLabel`. Default `Ended`. |

## DateTime

A date and time written by `Intl.DateTimeFormat`, in a `<time dateTime>` element.
It renders in the browser only (the server knows neither the user's locale nor zone), and
keeps the room of a typical date until then.

A date in the language and the time zone of the reader, or the ones you give.

```tsx
import { Clock, DateTime } from '@sckyzo/cosmos-react';

export const BackupDates = () => (
  <dl>
    <dt>Last backup</dt>
    <dd>
      <DateTime value="2027-01-01T02:30:00Z" format="datetime" timeZone="Europe/Paris" showZone />
    </dd>
    <dt>Next one</dt>
    <dd>
      <DateTime value="2027-01-02T02:30:00Z" format={{ weekday: 'long', hour: 'numeric' }} />
    </dd>
    <dt>Now in Tokyo</dt>
    <dd>
      <Clock timeZone="Asia/Tokyo" />
    </dd>
  </dl>
);
```

[Data/Date Time in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-date-time--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `DateTimeValue` | **required** | A `Date`, a timestamp in milliseconds or a date string (ISO 8601: other forms depend on the browser). |
| `format` | `DateTimeFormat \| Intl.DateTimeFormatOptions` | `'datetime'` | A preset: `date` ("Jan 15, 2026"), `time` ("12:00 PM"), `datetime` (both), `long` (month in full, with seconds), `full` (weekday and zone name), `short` (the numeric date, "01/15/2026"), `monthDay` ("Jan 15"), `weekday` ("Thursday") and `iso` ("2026-01-15", in any locale); or `Intl.DateTimeFormat` options. Default `datetime`. |
| `locale` | `string` | – | BCP 47 tag (`fr-FR`). Default `LabelsProvider`'s `locale`, else the browser's language. |
| `timeZone` | `string` | – | IANA zone (`Asia/Tokyo`). Default: the browser's zone. |
| `hour12` | `boolean` | – | 12-hour clock when `true`, 24-hour when `false`. Default: the locale's. Needs a format with a time. |
| `showZone` | `boolean` | `false` | Adds the zone's short name ("UTC", "GMT+9") after the time. Needs a format with a time. Default `false`. |
| `variant` | `'inline'`, `'stacked'`, `'badge'` | `'inline'` | `inline` (default) is plain text in the line. `stacked` writes the date, and the time under it in a smaller muted line (a format with only one of them stays one line); for a table cell or a list row. `badge` is a neutral pill, a `Badge`. |
| `icon` | `ElementType` | – | Lucide icon before the text (a calendar, a clock). |
| `tooltip` | `boolean` | `false` | Shows the full date and zone in a tooltip. The `<time>` then takes a tab stop, so a keyboard reaches the tooltip: leave it off in a long list. Default `false`. |
| `className` | `string` | – | Classes added to the `<time>`, or to the box around it with an `icon` or another `variant` than `inline`. |

Types: [`DateTimeFormat`](#datetimeformat-type), [`DateTimeValue`](#datetimevalue-type).

### DateTimeFormat (type)

Presets of `DateTime`'s `format`, each a set of `Intl.DateTimeFormat` options.

```ts
type DateTimeFormat = 'date' | 'time' | 'datetime' | 'long' | 'full' | 'short' | 'monthDay' | 'weekday' | 'iso';
```

## EventCalendar

Events in a month grid, a week of hours or a day of hours, with ISO weeks
(Monday first).

The month shows up to three event chips a day (a color dot, the time and the title) and a
"+N more" button that lists the whole day. An all-day event has no time; a timed one writes its
start time before the title. An event with an `end` shows its title on its first day and a bare
chip on each following day. Below `sm` the weekday names shrink to a letter, the chips to their
dots, and picking a day lists its events under the grid.

The week and day views draw a scrolling grid of 24 hours, 48px each, opened at 7 AM (or an hour
before the first event, also when the events arrive after the grid is drawn, unless the person
has scrolled it). All-day events sit in a row above it; timed ones are placed at their
time, side by side when they overlap, as many as the width allows (72px each, two at least),
the rest behind a "+N" button. A line marks the current time. Below `sm` a week is a strip of
its seven days and the grid of the picked day.

Uncontrolled by default; pass `date` with `onDateChange`, and `view` with `onViewChange`, to
drive it from outside (a side MiniCalendar, or loading events per period).

A calendar of events by month, week or day. A click on a free slot gives its start.

```tsx
import { useState } from 'react';
import { EventCalendar, type CalendarEvent } from '@sckyzo/cosmos-react';

export function MaintenanceCalendar({ open }: { open?: (event: CalendarEvent) => void }) {
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Rack B off',
      start: new Date(2027, 0, 17, 8),
      end: new Date(2027, 0, 17, 10),
      intent: 'warning',
    },
  ]);
  return (
    <EventCalendar
      events={events}
      defaultDate={new Date(2027, 0, 17)}
      defaultView="week"
      onEventClick={open}
      onSlotClick={(start) =>
        setEvents([...events, { id: crypto.randomUUID(), title: 'New event', start }])
      }
    />
  );
}
```

[Data/Event Calendar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-event-calendar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `CalendarEvent[]` | **required** | The events, in any order: the calendar sorts them by start. |
| `view` | `'month'`, `'week'`, `'day'` | `'month'`\* | What is shown: `month` (default), `week` or `day`. Set it with `onViewChange` to control it. |
| `defaultView` | `'month'`, `'week'`, `'day'` | `'month'`\* | The view shown first when `view` is not set. Defaults to `month`, or to the first of `views` when they leave the month out. |
| `views` | `CalendarView[]` | – | The views the switch offers, always in the order month, week, day. With one view there is no switch: `['week']` shows the week only. Defaults to the three; an empty list counts as the three. It limits the switch only: a `view` or a `defaultView` outside it is still shown. |
| `onViewChange` | `(view: CalendarView) => void` | – | Fires with the view picked in the toolbar. |
| `date` | `Date` | – | Day that sets the period shown (any day in it). Set it with `onDateChange` to control the calendar. |
| `defaultDate` | `Date` | `today`\* | Day that sets the first period shown when `date` is not set. Defaults to `today`. |
| `onDateChange` | `(date: Date) => void` | – | Fires with the first day of the period reached by previous / next / Today (the 1st of a month, the Monday of a week, the day itself), and by a change of view that lands on another period. |
| `today` | `Date` | – | The current moment. Its day is highlighted, Today goes to it, and the line of the week and day views sits at its time. Defaults to now, and the line moves every minute; set it to freeze it (stories, screenshots and tests). |
| `onEventClick` | `(event: CalendarEvent) => void` | – | Makes each event chip a button. |
| `onDayClick` | `(date: Date) => void` | – | Makes each day number a button. |
| `onSlotClick` | `(start: Date, info: { allDay: boolean; }) => void` | – | Makes the empty time slots of the week and day views interactive: a click on one, or Enter on the keyboard cursor, calls it with the start of the 30-minute slot. `info.allDay` is `true` for a click on the all-day row, whose start is 00:00. With it set, the hour grid is a single tab stop for a cursor on the slots: the arrow keys move it a day or 30 minutes, Page Up and Page Down a week (a day, in the day view), Home and End to the first and the last slot of the day. Up from the first slot goes to the all-day row of that day, where Enter calls it with `allDay: true` and Down comes back. |
| `gridRef` | `Ref<HTMLDivElement>` | – | Ref to the hour grid of the week and day views: the area that scrolls the hours, which is the one tab stop of the slots when `onSlotClick` is set. A dialog that a slot opens can hand it back the focus with it (`returnFocus`). `null` in the month view, which has no hour grid. |
| `locale` | `string` | – | BCP 47 language tag (`'fr-FR'`) for the weekday names, the titles, the times and the date in the accessible name of each day and of its "+N more" list. Defaults to `LabelsProvider`'s `locale`, else the browser's. The grid itself stays Gregorian, weeks starting on Monday, whatever the locale. The button names (Today, Previous month, Next month, "+N more") are `labels`. An invalid tag throws a `RangeError`. |
| `timeZone` | `string` | – | The time zone it draws in, an IANA name (`'UTC'`, `'Europe/Paris'`). Each date it is given (`events`, `today`, `date`, `defaultDate`) is drawn at the date and time a clock in that zone shows then, and each date it gives back (`onDateChange`, `onDayClick`, `onSlotClick`) is the moment that zone shows the day or the slot: an all-day event starts at 00:00 there. Defaults to the browser's zone. Every hour of the zone's days has its place, even one the browser's own clocks skip. An unknown zone throws a `RangeError`. |
| `labels` | `Partial<EventCalendarLabels>` | – | The texts it writes (the view switch, the buttons, the names of the days and lists, the empty lines…), over `LabelsProvider`'s `eventCalendar` and the English defaults. |
| `className` | `string` | – | Classes of the card. The week and day views are as tall as the card is: give it a height (`h-[640px]`) and the hour grid scrolls inside it; without one the grid is 36rem tall. |

Types: [`CalendarEvent`](#calendarevent-type), [`CalendarView`](#calendarview-type), [`EventCalendarLabels`](#eventcalendarlabels-type).

### CalendarEvent (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the events. |
| `title` | `string` | **required** | The text of the event, in full in its tooltip. |
| `start` | `Date` | **required** | When the event starts. The month view uses its date and writes its time on the chip, unless the event is all-day; the week and day views put it at its time in the hour grid. |
| `end` | `Date` | – | An all-day event: the last day, inclusive. A timed one: the moment it ends. Omit for an event that lasts no longer than its day (in the hour grid, one with no end is drawn at the minimum height). |
| `allDay` | `boolean` | – | An all-day event has a date and no time: it goes in the row above the hour grid and shows no time. Left unset, it is true when `start` is at 00:00 and `end` is missing or at 00:00, so an event made of dates alone stays all-day. Set it to force the answer either way (a timed event that starts at midnight is `allDay: false`). |
| `intent` | `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'`, `'violet'` | `'brand'` | Dot and chip colour. Defaults to `brand`. |

### CalendarView (type)

What the calendar shows: a month grid, a week of hours, or one day of hours.

```ts
type CalendarView = 'month' | 'week' | 'day';
```

### EventCalendarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `viewSwitch` | `string` | `'Calendar view'` | Name of the switch between the three views. Default `Calendar view`. |
| `month` | `string` | `'Month'` | The month view's segment. Default `Month`. |
| `week` | `string` | `'Week'` | The week view's segment. Default `Week`. |
| `day` | `string` | `'Day'` | The day view's segment. Default `Day`. |
| `today` | `string` | `'Today'` | The button that goes back to the period that holds today. Default `Today`. |
| `alreadyShowing` | `(view: CalendarView) => string` | `Already showing the current month` | Tooltip of Today while the period shown holds today, given the view. Default `Already showing the current month`. |
| `backToCurrent` | `(view: CalendarView) => string` | `Back to the current month` | Tooltip of Today otherwise. Default `Back to the current month`. |
| `previous` | `(view: CalendarView) => string` | `Previous month` | Name of the button to the period before. Default `Previous month`. |
| `next` | `(view: CalendarView) => string` | `Next month` | Name of the button to the period after. Default `Next month`. |
| `empty` | `(view: CalendarView) => string` | `No events this month` | Shown under the grid when no event falls in the period shown. Default `No events this month`. |
| `more` | `string` | `'more'` | The word after "+3" on the button of a busy day; only a screen reader hears it on a phone. Default `more`. |
| `hiddenEvents` | `(hidden: number, day: string) => string` | `+3 more on Thursday, May 7, 2026` | Name of that button, given the hidden count and the day. Default `+3 more on Thursday, May 7, 2026`. |
| `eventsOn` | `(day: string) => string` | `Events on Thursday, May 7, 2026` | Name of the list of a day's events, given the day. Default `Events on Thursday, May 7, 2026`. |
| `noEventsOnDay` | `string` | `'No events'` | The line under the grid of a phone when the picked day has no event. Default `No events`. |
| `schedule` | `(period: string) => string` | `Schedule for May 2026` | Name of the hour grid, given the period's title. Default `Schedule for May 2026`. |
| `weekDays` | `string` | `'Days of the week'` | Name of the strip of days of a phone's week. Default `Days of the week`. |
| `allDayEvents` | `string` | `'All-day events'` | Name of the row of all-day events. Default `All-day events`. |
| `allDay` | `string` | `'all-day'` | The row's caption. Default `all-day`. |
| `continuedFrom` | `string` | `', continued from the previous day'` | Read after an event that began the day before. Default `, continued from the previous day`. |
| `continuesOn` | `string` | `', continues on the next day'` | Read after an event that goes on the day after. Default `, continues on the next day`. |
| `cursorOnDay` | `(day: string) => string` | `Thursday, May 7, 2026, all-day. Press Enter to choose this day.` | Read when the keyboard cursor is on the all-day row of a day. Default `Thursday, May 7, 2026, all-day. Press Enter to choose this day.` |
| `cursorOnSlot` | `(day: string, time: string) => string` | `Thursday, May 7, 2026, 9:30 AM. Press Enter to choose this time.` | Read when the cursor is on a time slot. Default `Thursday, May 7, 2026, 9:30 AM. Press Enter to choose this time.` |

## IntegrationCard

A service the app can connect to, with its state and its buttons.

```tsx
import { useState } from 'react';
import { Webhook } from 'lucide-react';
import { IntegrationCard } from '@sckyzo/cosmos-react';

export function WebhookIntegration() {
  const [connected, setConnected] = useState(false);
  return (
    <IntegrationCard
      logo={<Webhook className="h-6 w-6" aria-hidden />}
      name="Webhook"
      description="Sends each alert to an address of yours."
      category="Alerts"
      status={connected ? 'connected' : 'available'}
      actionLabel={connected ? 'Disconnect' : 'Connect'}
      actionVariant={connected ? 'secondary' : 'primary'}
      onAction={() => setConnected(!connected)}
    />
  );
}
```

[Data/Integration Card in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-integration-card--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `logo` | `ReactNode` | **required** | SVG element or `<img>` for the provider logo. Rendered inside a 48 px square. |
| `name` | `string` | **required** | The name of the service, as the heading of the card. Cut on one line. |
| `description` | `string` | – | What the service does, cut after two lines. None when omitted. |
| `status` | `'connected'`, `'available'`, `'error'`, `'pending'` | – | The badge at the end of the top row, worded by `labels`. None when omitted. |
| `category` | `string` | – | Optional small label rendered above the name (e.g. "Communication"). |
| `meta` | `ReactNode` | – | Extra line under the description (e.g. "Last synced 2 min ago", a version, a count). |
| `actionLabel` | `string` | – | Primary action button label. |
| `actionVariant` | `'primary'`, `'secondary'`, `'ghost'`, `'soft'`, `'link'` | `'primary'` | Emphasis of the primary action button. Default `primary`. |
| `actionIntent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Meaning of the primary action button: `danger` for a disconnect. Default `brand`. |
| `onAction` | `() => void` | – | Called by the primary button, which `actionLabel` adds. |
| `secondaryLabel` | `string` | – | Secondary action button label. |
| `onSecondary` | `() => void` | – | Called by the secondary button, which `secondaryLabel` adds. |
| `loading` | `boolean` | `false` | Shows a spinner in the primary button and disables both buttons. |
| `labels` | `Partial<IntegrationCardLabels>` | – | The texts it writes (the status badge), over `LabelsProvider`'s `integrationCard` and English. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`IntegrationCardLabels`](#integrationcardlabels-type).

### IntegrationCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `connected` | `string` | `'Connected'` | The badge of a connected integration. Default `Connected`. |
| `available` | `string` | `'Available'` | … of one that can be connected. Default `Available`. |
| `error` | `string` | `'Error'` | … of one in error. Default `Error`. |
| `pending` | `string` | `'Pending'` | … of one waiting. Default `Pending`. |

## KanbanBoard

Columns of cards that move between columns: a sprint board, a pipeline, a task
list by status. Drag a card by its grip with a pointer or a finger; or, from the keyboard,
focus the grip, press Space or Enter to pick the card up, the arrow keys to move it, Space or
Enter to drop it and Escape to put it back. Every card also has an actions menu with
"Move to" the other columns and "Move up / Move down", so the board works without dragging.
`movable={false}` takes both away, for a board whose columns your app's workflow sets.

The board owns no data: `onChange` carries the board to move to and `onCardMove` the move, and
the host saves it. Below `sm` the columns scroll sideways, one column wide with the next one
peeking.

Cards in columns, moved by drag and drop or with the keyboard. `onChange` gives the whole board, `onCardMove` the one move to save.

```tsx
import { useState } from 'react';
import { KanbanBoard, type KanbanColumn, type KanbanMove } from '@sckyzo/cosmos-react';

export function Incidents({ save }: { save?: (move: KanbanMove) => void }) {
  const [columns, setColumns] = useState<KanbanColumn[]>([
    {
      id: 'open',
      title: 'Open',
      intent: 'danger',
      cards: [
        { id: '1', title: 'node-a02 is down' },
        { id: '2', title: 'Fan alert on rack A', description: 'Since 10:32' },
      ],
    },
    { id: 'doing', title: 'In progress', cards: [{ id: '3', title: 'Disk of node-b01' }] },
    { id: 'done', title: 'Done', intent: 'success', cards: [] },
  ]);
  return (
    <KanbanBoard
      ariaLabel="Incidents"
      value={columns}
      onChange={setColumns}
      onCardMove={(move) => save?.(move)}
    />
  );
}
```

[Data/Kanban Board in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-kanban-board--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `KanbanColumn[]` | – | The board, controlled. Only `undefined` means uncontrolled. |
| `defaultValue` | `KanbanColumn[]` | `[]` | The board to start from while uncontrolled. |
| `movable` | `boolean` | `true` | Lets the cards move, by their grip and from their actions menu. Pass `false` when your app's workflow sets the column of each card: the grip and the menu are gone, while `onCardOpen`, `onAddCard` and `renderCard` still work. |
| `onChange` | `(columns: KanbanColumn[]) => void` | – | Called with the board to move to, once a card is dropped or moved from its menu. A controlled board shows the move once the host passes the new `value` back; until then the card goes back to its place. |
| `onCardMove` | `(move: KanbanMove) => void` | – | Called after `onChange`, in both modes, with what changed: a server needs the move and not the whole board. Not called when a card is dropped where it was. |
| `onCardOpen` | `(card: KanbanCard, columnId: string) => void` | – | Makes the card's title a button that covers the whole card (not the grip and the actions menu), calling this. Without it the card is not interactive. Ignored with `renderCard`, whose content is yours. |
| `onAddCard` | `(columnId: string) => void` | – | Adds an "Add card" button at the foot of each column. The host owns the form. |
| `renderCard` | `(card: KanbanCard, columnId: string) => ReactNode` | – | Replaces what is inside the card: the title, description, `badges` and `footer`. The board keeps the card's frame, its grip and its actions menu, so a custom card still moves (unless `movable` is `false`). |
| `loading` | `boolean` | `false` | Shows skeleton columns, as many as `value` has (three when it has none), and sets `aria-busy`. |
| `ariaLabel` | `string` | `labels.board`\* | Names the board for assistive technology. Default `labels.board`, `Kanban board`. |
| `labels` | `Partial<KanbanBoardLabels>` | – | The texts it writes (the names of the grip and the menu of a card, what a screen reader is told while a card moves, the empty column and the add button), over `LabelsProvider`'s `kanbanBoard` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLDivElement>` | – | Ref of the board's root element. |

Types: [`KanbanColumn`](#kanbancolumn-type), [`KanbanMove`](#kanbanmove-type), [`KanbanCard`](#kanbancard-type), [`KanbanBoardLabels`](#kanbanboardlabels-type).

### KanbanColumn (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable key of the column, unique across the whole board. |
| `title` | `string` | **required** | The heading of the column, read out as a card moves into it. |
| `cards` | `KanbanCard[]` | **required** | The cards, from the top. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'neutral'` | Color of the dot before the title. Default `neutral`. |
| `empty` | `ReactNode` | `labels.empty` | Shown in place of the cards when there are none. Default `labels.empty`, `No cards`. |

### KanbanMove (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cardId` | `string` | **required** | The `id` of the card that moved. |
| `fromColumnId` | `string` | **required** | The `id` of the column it left. |
| `toColumnId` | `string` | **required** | The `id` of the column it is in now: the same as `fromColumnId` for a card moved within its column. |
| `index` | `number` | **required** | Position in the column the card lands in, from 0. |

### KanbanCard (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable key of the card, unique across the whole board. |
| `title` | `string` | **required** | What the card is, read out as it moves. A button with `onCardOpen`. |
| `description` | `ReactNode` | – | A few words under the title. None when omitted. |
| `badges` | `ReactNode` | – | Under the description: normally a few `<Tag>`s. |
| `footer` | `ReactNode` | – | At the foot of the card: normally an `<AvatarGroup>` and a due date. |

### KanbanBoardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `board` | `string` | `'Kanban board'` | Name of the board when the host passes no `ariaLabel`. Default `Kanban board`. |
| `dragInstructions` | `string` | `'Press Space or Enter to pick up the card. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.'` | What a screen reader hears on a card's grip. Default `Press Space or Enter to pick up the card. Use the arrow keys to move it, Space or Enter to drop it, Escape to cancel.` |
| `pickedUp` | `(title: string, column: string, position: number, size: number) => string` | `Picked up Fix login. Column Doing, position 2 of 5.` | Announced when a card is picked up, given its title, its column and its place. Default `Picked up Fix login. Column Doing, position 2 of 5.` |
| `moved` | `(column: string, position: number, size: number) => string` | `Column Doing, position 2 of 5.` | Announced as the card moves, given the column and the place. Default `Column Doing, position 2 of 5.` |
| `dropped` | `(title: string, column: string, position: number, size: number) => string` | `Fix login dropped in Doing, position 2 of 5.` | Announced when it is dropped, or moved from its menu. Default `Fix login dropped in Doing, position 2 of 5.` |
| `cancelled` | `(title: string, column: string, position: number, size: number) => string` | `Move cancelled. Fix login is back in Doing, position 2 of 5.` | Announced when the move is cancelled. Default `Move cancelled. Fix login is back in Doing, position 2 of 5.` |
| `moveCard` | `(title: string) => string` | `Move card: Fix login` | Name of a card's grip, given its title. Default `Move card: Fix login`. |
| `cardActions` | `(title: string) => string` | `Card actions: Fix login` | Name of a card's menu button. Default `Card actions: Fix login`. |
| `actionsFor` | `(title: string) => string` | `Actions for Fix login` | Name of a card's menu. Default `Actions for Fix login`. |
| `moveTo` | `string` | `'Move to'` | The group of columns a card can move to. Default `Move to`. |
| `moveUp` | `string` | `'Move up'` | The menu item that moves a card up. Default `Move up`. |
| `moveDown` | `string` | `'Move down'` | The menu item that moves a card down. Default `Move down`. |
| `cards` | `(count: number) => string` | `cards` | The unit a screen reader hears after a column's count, given the count. Default `cards`. |
| `empty` | `string` | `'No cards'` | Shown in a column with no card, when the column gives no `empty`. Default `No cards`. |
| `addCard` | `string` | `'Add card'` | The button that adds a card to a column. Default `Add card`. |
| `addCardTo` | `(column: string) => string` | `to Backlog` | Read after it, given the column's title. Default `to Backlog`. |

## KpiCard

Single key metric card : label, large value and, optionally, an icon, a delta
against a previous period and a chart. Use in dashboards as the top-row at-a-glance panel.
With `href` or `onClick` the whole card is one link or button.

A figure with its unit, how it changed and a small line of its last values.

```tsx
import { Cpu } from 'lucide-react';
import { KpiCard, TrendDelta } from '@sckyzo/cosmos-react';
import { Sparkline } from '@sckyzo/cosmos-charts';

export const CpuCard = () => (
  <KpiCard
    label="CPU"
    value="62%"
    sub="Mean of 128 hosts"
    icon={Cpu}
    iconIntent="brand"
    delta={<TrendDelta value={8.2} goodDirection="down" label="since yesterday" />}
    chart={<Sparkline data={[48, 52, 51, 57, 55, 60, 62]} ariaLabel="CPU over the last hour" />}
  />
);
```

[Data/Kpi Card in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-kpi-card--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The card's name, a string: it is what a screen reader reads, and the card sets it in capitals and hyphenates it. For a help or a badge after it, use `labelTrailing`. |
| `labelTrailing` | `ReactNode` | – | A node right after the label, on its line and outside its capitals: a `TooltipHelp` (its `icon="info"`), a `Badge`. It wraps with the label in a narrow card. On a card with `href` or `onClick`, which is one link or button, it must hold nothing that takes the focus: in development the card warns once when it does. |
| `labelTrailingPosition` | `'inline'`, `'end'`, `'end-wrap'` | `'inline'` | Where `labelTrailing` goes. `inline` (default) is right after the label, on its line. `end` sets it at the end of the label's row, before the `icon`: the age of the data against the card's edge. The label takes the room left and wraps before it does. `end-wrap` sets it there too, and under the label in a card too narrow for both: the label then breaks only when it does not fit on a line of its own. |
| `value` | `ReactNode` | **required** | The figure, already formatted with its unit (`€12.4M`, `98.2%`): the card formats nothing. |
| `exactValue` | `string` | – | The exact figure behind an abbreviated `value` (`€12,418,906.40` for `€12.4M`). A tooltip shows it on hover and focus, and it is part of the card's accessible name, which would otherwise read only "12.4M". On a plain card the value becomes a tab stop to reach the tooltip; a link or button card shows it when the card takes keyboard focus. Ignored while `loading`. |
| `sub` | `ReactNode` | – | Smaller text under the value — e.g. "across 3 sites". |
| `icon` | `ElementType` | – | Lucide icon (or any component taking `className`), in a tinted chip next to the label. |
| `iconIntent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | – | Color of the icon chip. Default: the card's `intent` when it is `warning` or `danger`, the accent otherwise. |
| `delta` | `ReactNode` | – | Under the value: normally a `<TrendDelta label="vs last month" />`. |
| `chart` | `ReactNode` | – | A `Sparkline`, mini bars, a ring: by default under the delta, the full width of the card (see `chartPosition`). You size it. Cosmos does not couple `react` to `charts`, so the chart is yours to pass. |
| `chartPosition` | `'bottom'`, `'end'` | `'bottom'` | Where the `chart` goes. `bottom` (default) is under the delta, the full width of the card. `end` sets it at the end of the line beside the value, delta and sub line, at its own size and centered on them: a `ProgressRing` next to a percentage. When the card is too narrow for both it drops under them, at the start of the line. Needs a `chart`. |
| `variant` | `'outline'`, `'tinted'`, `'solid'` | `'outline'` | The surface. `outline` (default) is the plain card. `tinted` is for the one figure a dashboard leads with: the tinted surface of its meaning (the accent for `neutral`). `solid` fills the card with the intent's color and writes in white on it (in dark ink on the warning orange; a neutral card is the dark ink of the theme, light in a dark one): a status that has to stand out from across the room. The label, the value and the sub line keep 4.5:1 on every surface, in every theme. A `solid` card is for a figure and its words: a colored `delta` or `chart` would not hold on its fill. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'neutral'` | Meaning of the metric. On an `outline` card a non-neutral intent takes the border, the icon chip and the value to its color, the background staying the card's; `tinted` and `solid` take their surface from it. Default `neutral`. |
| `loading` | `boolean` | `false` | Shows the value, the delta and the chart as skeletons and sets `aria-busy`. The slots keep their layout: pass them as for the loaded card (a placeholder value, a `delta`, a `chart`), their content is hidden and the card keeps its height. |
| `href` | `string` | – | Makes the whole card one link. |
| `onClick` | `MouseEventHandler<HTMLElement>` | – | Makes the whole card one button (a link when `href` is set too). |
| `ref` | `Ref<HTMLAnchorElement \| HTMLButtonElement \| HTMLDivElement>` | – | Ref to the card's root: an `<a>` with `href`, a `<button>` with `onClick`, a `<div>` otherwise. |
| `labels` | `Partial<KpiCardLabels>` | – | The texts it writes, over `LabelsProvider`'s `kpiCard` and the English defaults. |
| `className` | `string` | – | Classes added to the card. |

Also takes `data-*` attributes.

Types: [`KpiCardLabels`](#kpicardlabels-type).

### KpiCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `exactValue` | `string` | `'Exact value'` | The caption under the exact value in the tooltip of a shortened figure. Default `Exact value`. |
| `exactValueHint` | `string` | `', exact value'` | Read before the exact value, after the figure, for a screen reader. Default `, exact value`. |

## KpiGrid

A row of `KpiCard`s that never leaves a hole. A card needs 14rem by default
(`minCardWidth`), so by the grid's own width (a container query, not the screen's) it fits one
column, then two from 30rem, three from 45rem, four from 60rem, five from 75rem and six from
90rem, the most a row holds (`maxColumns` lowers it). The cards
spread over as few rows as fit, as evenly as possible with the fuller rows first (seven cards
make a row of four and a row of three), and each card of a row takes an equal share of it: the
cards of a shorter last row stretch.

Each card sits in a cell of its own, which it fills to the row's height. What counts is what
`Children.toArray` keeps: a `false`, `null` or `undefined` child takes no cell, and the rows are
laid out for the cards that remain. `0` and `''` are kept, so `{count > 0 && <KpiCard … />}` is
the safe form. A child component that returns `null` is still a child and still takes a cell:
leave such a card out with a condition instead.

The grid is a container with inline-size containment, so it needs a definite width: in a
shrink-to-fit parent (a flex item without `flex-1`, `w-fit`, an inline block) it collapses.

A dashboard page: the key figures in a grid that wraps, then two charts side by side from 1024px.

```tsx
import { PageHeader, KpiCard, KpiGrid, SectionCard } from '@sckyzo/cosmos-react';
import { BarChart, LineAreaChart } from '@sckyzo/cosmos-charts';

const HOURS = ['00h', '04h', '08h', '12h', '16h', '20h'];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Cluster" description="The last 24 hours." />
      <KpiGrid>
        <KpiCard label="Hosts up" value="126" sub="of 128" intent="success" />
        <KpiCard label="Alerts" value="3" sub="1 critical" intent="danger" href="/alerts" />
        <KpiCard label="Jobs running" value="412" />
        <KpiCard label="Queue" value="57" sub="12 min on average" />
      </KpiGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="CPU">
          <LineAreaChart
            ariaLabel="CPU of the two racks"
            height={240}
            categories={HOURS}
            series={[
              { name: 'Rack A', data: [32, 41, 68, 74, 61, 45] },
              { name: 'Rack B', data: [28, 30, 52, 66, 58, 39] },
            ]}
            formatValue={(value) => `${value}%`}
          />
        </SectionCard>
        <SectionCard title="Jobs by partition">
          <BarChart
            ariaLabel="Jobs by partition"
            height={240}
            categories={['cpu', 'gpu', 'bigmem']}
            series={[{ name: 'Jobs', data: [284, 96, 32] }]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
```

[Data/Kpi Grid in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-kpi-grid--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The cards: one cell each. See the component's note on what counts as a card. |
| `minCardWidth` | `'10rem'`, `'11rem'`, `'12rem'`, `'13rem'`, `'14rem'`, `'8rem'`, `'9rem'` | `'14rem'` | The narrowest a card gets, in whole rem from `8rem` to `14rem` (default). The grid takes one column more each time its width holds one more card and its 1rem gap: with `10rem`, two columns from 22rem, three from 33rem, four from 44rem. For small cards (a state, a short figure) that should stay on one row in a narrow column; the card's own content has to fit. |
| `maxColumns` | `1`, `2`, `3`, `4`, `5`, `6` | `6` | The most cards a row holds, from 1 to 6 (default). The width still decides under it, and the rows stay full: five cards with `maxColumns={3}` make a row of three and a row of two. |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<div>`.

## MiniCalendar

Compact ISO-week month picker with optional event dots.
Click the month title to jump back to today's month.

A month with a dot on the days that have something planned. `eventDays` holds them as `2027-01-17`.

```tsx
import { useState } from 'react';
import { MiniCalendar } from '@sckyzo/cosmos-react';

const PLANNED = new Set(['2027-01-12', '2027-01-17']);

export function Maintenance() {
  const [day, setDay] = useState(new Date(2027, 0, 12));
  return (
    <>
      <MiniCalendar selected={day} onSelect={setDay} eventDays={PLANNED} />
      <p>{day.toLocaleDateString('en-GB', { dateStyle: 'long' })}</p>
    </>
  );
}
```

[Data/Mini Calendar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-mini-calendar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `today` | `Date` | – | The day marked as today, whose month a click on the title goes back to. Defaults to now. |
| `selected` | `Date` | – | Selected day, when controlled. |
| `defaultSelected` | `Date` | – | First selected day, when uncontrolled. None when omitted. |
| `onSelect` | `(date: Date) => void` | – | Called with the day the user picks. |
| `eventDays` | `Set<string>` | – | Set of ISO date strings (YYYY-MM-DD) marking days with events. |
| `locale` | `string` | – | BCP 47 language tag (`'fr-FR'`) for the weekday names, the month title and the accessible name of each day. Defaults to `LabelsProvider`'s `locale`, else the browser's. The grid itself stays Gregorian, weeks starting on Monday, whatever the locale. The button names (Previous month, Next month) are `labels`. An invalid tag throws a `RangeError`. |
| `labels` | `Partial<MiniCalendarLabels>` | – | The texts it writes, over `LabelsProvider`'s `miniCalendar` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`MiniCalendarLabels`](#minicalendarlabels-type).

### MiniCalendarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `previousMonth` | `string` | `'Previous month'` | Name of the button to the month before. Default `Previous month`. |
| `nextMonth` | `string` | `'Next month'` | Name of the button to the month after. Default `Next month`. |

## PipelineStages

A deal or hiring pipeline as a row of stages: one card per stage with its
count and amount, and between two cards an arrow with the share of the previous stage that
made it there. Below `sm` the stages stack, one row each, the label on as many lines as it needs
and the amount under it. Without selection props it is an `ol`; with `selectedId`,
`defaultSelectedId` or `onSelectedChange` it is a `radiogroup` where one stage stays picked once
the user has picked one. With `clearable`, picking the picked stage again clears the pick.

The stages of a process with their counts, and the share that goes on to the next. A click picks one, a second click on it clears the choice.

```tsx
import { useState } from 'react';
import { PipelineStages } from '@sckyzo/cosmos-react';

export function JobStages() {
  const [stage, setStage] = useState<string | null>(null);
  return (
    <PipelineStages
      stages={[
        { id: 'queued', label: 'Queued', count: 420 },
        { id: 'running', label: 'Running', count: 312 },
        { id: 'done', label: 'Done', count: 287, intent: 'success' },
      ]}
      showConversion
      clearable
      selectedId={stage}
      onSelectedChange={setStage}
    />
  );
}
```

[Data/Pipeline Stages in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-pipeline-stages--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `stages` | `PipelineStage[]` | **required** | The stages in pipeline order, first to last. |
| `showConversion` | `boolean` | `true` | Shows, between two stages, the share of the previous stage that made it to the next one (`54.8%`). A stage that follows a stage at 0 has none. Default `true`. |
| `formatCount` | `(count: number) => string` | – | Writes a count. Default: grouped digits, `1,240`, in `locale`. |
| `locale` | `string` | – | BCP 47 locale of the default digits and of the conversion rates (`'fr-FR'`: `1 240`, `54,8 %`). Default `LabelsProvider`'s `locale`; with none, counts are `en-US` and rates have a `.`, the same on every machine. `formatCount` wins for the counts. |
| `defaultSelectedId` | `string` | – | The picked stage, when uncontrolled. None is picked when omitted. |
| `aria-label` | `string` | – | Names the list, or the group of stages when they can be picked. |
| `labels` | `Partial<PipelineStagesLabels>` | – | The texts it writes, over `LabelsProvider`'s `pipelineStages` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLElement>` | – | Ref to the root: an `ol`, or a `div` when the stages can be picked. |

These sets of props exclude each other.

With `clearable` left out or set to `false`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `clearable` | `false` | `false` | Leave it out, and picking the picked stage again changes nothing. |
| `selectedId` | `string` | – | The picked stage, when controlled. |
| `onSelectedChange` | `(id: string) => void` | – | Called with the id of the stage the user picks. |

With `clearable` set to `true`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `clearable` | `true` | **required** | Picking the picked stage again clears the pick, so the strip can go back to "every stage" without a control of the host's. The stages are then toggle buttons (`aria-pressed`) in a group, at most one pressed, each a tab stop, instead of radios. Makes the stages pickable. |
| `selectedId` | `string \| null` | – | The picked stage, when controlled; `null` when none is. |
| `onSelectedChange` | `(id: string \| null) => void` | – | Called with the id of the stage the user picks, or `null` when the pick is cleared. |

Types: [`PipelineStage`](#pipelinestage-type), [`PipelineStagesLabels`](#pipelinestageslabels-type).

### PipelineStage (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable key of the stage. |
| `label` | `ReactNode` | **required** | Name of the stage ("Qualified"). A string also names it in the conversion read aloud. |
| `count` | `number` | **required** | How many are in the stage. The conversion rates are worked out from the counts. |
| `amount` | `ReactNode` | – | Value of the stage, written by the host ("$842k"). |
| `intent` | `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | – | A colored dot before the label. None by default. |

### PipelineStagesLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `conversion` | `(rate: string, from: string) => string` | `54.8% from Qualified` | What a screen reader hears after a stage's figures, given the rate and the stage it comes from. Default `54.8% from Qualified`. |
| `previousStage` | `string` | `'the previous stage'` | The stage it comes from when its label is not text. Default `the previous stage`. |

## PlanCard

One plan of a pricing page or a billing page: its name, a short description, the
price and what it covers, the action under it and the list of what it includes. Cards in a row
keep their actions level (the description and the price note keep their room) and stack in a
column on a narrow screen: put them in a grid, `grid gap-6 md:grid-cols-3`, and place the
monthly and yearly switch above it, a `SegmentedControl` of your own. The card computes
nothing: a yearly price, "Save 20%" and the billed total are yours to pass.

`highlighted` draws the plan to look at first, with a label from `highlightLabel`, and
`current` the plan in use, whose button reads "Current plan" and is disabled. A feature the plan
lacks is a muted dash with muted text, never struck through; a screen reader hears "Included:"
or "Not included:" before each.

Two plans side by side, the second put forward.

```tsx
import { Button, PlanCard } from '@sckyzo/cosmos-react';

export const Plans = ({ choose }: { choose?: (plan: string) => void }) => (
  <div className="grid gap-6 md:grid-cols-2">
    <PlanCard
      name="Team"
      description="For one cluster."
      price={29}
      currency="EUR"
      period="/month"
      features={[{ label: '128 hosts' }, { label: 'Single sign-on', included: false }]}
      current
    />
    <PlanCard
      name="Company"
      description="For all of them."
      price={99}
      currency="EUR"
      period="/month"
      highlighted
      highlightLabel="Most popular"
      features={[{ label: 'Any number of hosts' }, { label: 'Single sign-on' }]}
      action={<Button onClick={() => choose?.('company')}>Upgrade</Button>}
    />
  </div>
);
```

[Data/Plan Card in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-plan-card--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | The plan's name: "Starter", "Pro". It is the heading of the card. |
| `description` | `ReactNode` | – | One or two lines under the name. The card keeps room for two, so the actions of cards side by side line up; a third line pushes this card's action down. |
| `price` | `ReactNode` | **required** | A number is written as money by `formatMoney` (`24` gives `$24`, `24.5` gives `$24.50`), in units and in tabular digits. Anything else is shown as it is, for a price that is not a figure ("Free", "Custom"). |
| `currency` | `string` | – | ISO 4217 code (`'USD'`) of a numeric `price`. Without it, a plain number. |
| `locale` | `string` | – | BCP 47 locale of a numeric `price`. Default: the user's. Pass it when the page is in one. |
| `period` | `ReactNode` | – | What the price covers, after it: "/ month", "per seat per year". |
| `priceNote` | `ReactNode` | – | A line of small text under the price: "Billed $228 yearly", "Save 20%". The card keeps room for one line, so cards with and without a note keep their actions level. |
| `highlighted` | `boolean` | `false` | The plan to look at first: an accent outline and a shadow. Pair it with `highlightLabel` ("Most popular"). |
| `highlightLabel` | `ReactNode` | – | The text of the label set in the corner of a `highlighted` card, a `Ribbon` pill. Keep it short: the name wraps under it, but a long label runs over the name. |
| `current` | `boolean` | `false` | The plan the customer is on. The card draws its own disabled button, a `secondary` one, in place of `action`. |
| `action` | `ReactNode` | – | The action: a `Button` of `size="lg"`, set right under the price and as wide as the card. The page decides what it does (a link to the sign-up, a button that opens a confirmation). |
| `features` | `PlanFeature[]` | `[]` | The list under the action, in order: each is a mark and a label. |
| `children` | `ReactNode` | – | Under the feature list, or in its place when there is none: a link, a note. |
| `headingLevel` | `2`, `3`, `4`, `5`, `6` | `3` | Level of the name's heading. Default `3`. |
| `labels` | `Partial<PlanCardLabels>` | – | The texts it writes, over `LabelsProvider`'s `planCard` and the English defaults. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLElement>` | – | |

Also takes the other props of `<article>`.

Types: [`PlanFeature`](#planfeature-type), [`PlanCardLabels`](#plancardlabels-type).

### PlanFeature (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | **required** | What the plan gives, or does not give. |
| `included` | `boolean` | `true` | `false` for a feature the plan lacks: a muted dash and muted text. Default `true`. |

### PlanCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `current` | `string` | `'Current plan'` | The disabled button of the plan in use. Default `Current plan`. |
| `included` | `string` | `'Included:'` | Read before a feature the plan has. Default `Included:`. |
| `notIncluded` | `string` | `'Not included:'` | Read before a feature the plan lacks. Default `Not included:`. |

## RelativeTime

"5 minutes ago", "in 2 days", "yesterday", by `Intl.RelativeTimeFormat`. It
refreshes itself on one timer shared by every instance, and only when its text would change:
every second in the first minute, every minute in the first hour, and ever less often after.

How long ago something happened, kept up to date by itself. `tooltip` gives the full date.

```tsx
import { RelativeTime } from '@sckyzo/cosmos-react';

export const LastSeen = ({ at = '2027-01-01T14:20:00Z' }: { at?: string }) => (
  <p>
    Last answer <RelativeTime value={at} tooltip />
  </p>
);
```

[Data/Relative Time in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-relative-time--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `DateTimeValue` | **required** | The moment to describe: a `Date`, a timestamp in milliseconds or an ISO 8601 string. |
| `unitDisplay` | `'long'`, `'short'`, `'narrow'` | `'long'` | How the units are written, as `Intl.RelativeTimeFormat`'s `style`: `long` (default) "15 minutes ago", `short` "15 min. ago", `narrow` "15m ago". The language decides the abbreviations and their dots ("15 min ago" in `en-GB`, "il y a 15 min" in French), and `now` and `yesterday` stay whole. |
| `locale` | `string` | – | BCP 47 tag (`fr-FR`). Default `LabelsProvider`'s `locale`, else the browser's language. |
| `timeZone` | `string` | – | IANA zone of the tooltip's full date. Default: the browser's zone. |
| `tooltip` | `boolean` | `false` | Shows the full date and zone in a tooltip. Takes a tab stop, see `DateTime`. Default `false`. |
| `now` | `Date \| number` | – | Freezes the component at this moment: it reads "5 minutes ago" against it and sets no timer. For stories and tests; leave it unset in an app. |
| `className` | `string` | – | Classes added to the `<time>`. |

Types: [`DateTimeValue`](#datetimevalue-type).

## Timeline

The history of an incident, grouped by day.

```tsx
import { CircleAlert, CircleCheck, Wrench } from 'lucide-react';
import { Timeline } from '@sckyzo/cosmos-react';

export const IncidentHistory = () => (
  <Timeline
    variant="stepper"
    items={[
      {
        id: 'down',
        group: 'Friday',
        time: '10:32',
        title: 'node-a02 stopped answering',
        icon: CircleAlert,
        intent: 'danger',
      },
      {
        id: 'fix',
        group: 'Friday',
        time: '11:05',
        title: 'Memory module replaced',
        description: 'Slot 4, under warranty.',
        icon: Wrench,
      },
      {
        id: 'up',
        group: 'Friday',
        time: '11:20',
        title: 'Back in service',
        icon: CircleCheck,
        intent: 'success',
      },
    ]}
  />
);
```

[Data/Timeline in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-timeline--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `TimelineItem[]` | **required** | The entries, in the order shown. |
| `variant` | `'dot'`, `'avatar'`, `'stepper'`, `'card'`, `'alternating'` | `'dot'` | How an entry is drawn: `dot`, `avatar`, `stepper` (a 40px icon circle), `card` (no line) or `alternating` (cards on both sides of a centered line). |
| `className` | `string` | – | Classes added to the root element. |

Types: [`TimelineItem`](#timelineitem-type).

### TimelineItem (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique in the timeline. |
| `title` | `ReactNode` | **required** | Label or rendered title for the entry. |
| `description` | `ReactNode` | – | Optional secondary line under the title. |
| `time` | `ReactNode` | – | Time label — e.g. "5m ago", "2026-05-07 14:32". |
| `icon` | `ElementType` | – | Lucide icon — used by `dot`, `stepper` and `alternating` variants. |
| `avatarName` | `string` | – | Initials/name for `avatar` variant. |
| `avatarSrc` | `string` | – | Optional image URL for `avatar` variant. |
| `intent` | `'neutral'`, `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | The state of the event, as a color on its marker: the icon circle of `stepper` and `alternating` (tinted), the dot of `dot`, a ring around the avatar of `avatar`, the start edge of the card of `card`. Defaults to `brand` in `dot`, `stepper` and `alternating`; `avatar` and `card` draw nothing without it, so an item with no `intent` keeps its look there. |
| `meta` | `ReactNode` | – | Extra line under the description, e.g. "by Sarah Chen". |
| `group` | `string` | – | Section label, e.g. "Today". Consecutive items with the same `group` get one header above them. |

## Totals

The summary rows that end a cart, an order or an invoice: subtotal, discount,
shipping, tax, then a total that stands out and an optional note. It adds nothing up: every
amount is yours, and each is written by `formatMoney` with the block's `currency` and `locale`,
in tabular digits at the end of the line, so the figures line up and mirror in right to left.
A discount is a negative amount: it shows with a minus, in the colour of the text around it.
The block takes the width of its container; give it a `max-w-*` and `ms-auto` to sit at the end.

The foot of an invoice: the lines, the total, and how each amount is written. `Amount` writes one amount anywhere.

```tsx
import { Amount, Totals } from '@sckyzo/cosmos-react';

export const InvoiceTotals = () => (
  <>
    <Totals currency="EUR">
      <Totals.Row label="Subtotal" value={1620.5} />
      <Totals.Row label="VAT (20%)" value={324.1} />
      <Totals.Total label="Total" value={1944.6} />
      <Totals.Note>Due on 31 January 2027.</Totals.Note>
    </Totals>
    <p>
      Already paid: <Amount value={500} currency="EUR" />
    </p>
  </>
);
```

[Data/Totals in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-totals--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `currency` | `string` | – | ISO 4217 code (`'EUR'`) of every amount. Without it, they are plain numbers. |
| `locale` | `string` | – | BCP 47 locale of every amount. Default `LabelsProvider`'s `locale`, else the user's. Pass it when the page is in one. |
| `signDisplay` | `'auto'`, `'always'`, `'exceptZero'`, `'negative'`, `'never'` | `'negative'`\* | Which amounts get a sign. Default `negative`: a minus in front of a discount, nothing in front of a subtotal or of zero. See `formatMoney`. |
| `children` | `ReactNode` | **required** | `Totals.Row`, `Totals.Total` and `Totals.Note`, in the order they show. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLUListElement>` | – | |

Also takes the other props of `<ul>`.

### Totals.Row

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | – | The amount, in units (`24.5`, not 2450 cents), written with the block's currency and locale. |
| `label` | `ReactNode` | **required** | What the figure is: "Subtotal", "Shipping", "VAT (20%)". Wraps when the row is narrow. |
| `children` | `ReactNode` | – | The value as text or a node ("Free", "Calculated at the next step"), in place of `value`. A text sits in a `<bdi>`, so it keeps its order in a right-to-left page. A row with neither shows no value. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLLIElement>` | – | |

Also takes the other props of `<li>`.

### Totals.Total

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | – | The amount, in units (`24.5`, not 2450 cents), written with the block's currency and locale. |
| `label` | `ReactNode` | **required** | What the figure is: "Subtotal", "Shipping", "VAT (20%)". Wraps when the row is narrow. |
| `children` | `ReactNode` | – | The value as text or a node ("Free", "Calculated at the next step"), in place of `value`. A text sits in a `<bdi>`, so it keeps its order in a right-to-left page. A row with neither shows no value. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLLIElement>` | – | |

Also takes the other props of `<li>`.

### Totals.Note

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The text under the rows: "Tax included", "Shipping calculated at checkout". |
| `ref` | `Ref<HTMLLIElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<li>`.

## TrendDelta

A signed change as a tinted pill: trend arrow and value, then the period it is
measured against. The arrow follows the sign of `value`; the color follows whether that
direction is the good one (`goodDirection`), and zero is neutral. The arrow is decorative and a
visually hidden "increase" / "decrease" / "no change" is read before the value, so the color is
never the only cue. Standalone in a list or a table, or in the `delta` slot of a `KpiCard`.

A change since the last period. `goodDirection` says which way is good news: fewer errors is.

```tsx
import { TrendDelta } from '@sckyzo/cosmos-react';

export const WeekChanges = () => (
  <ul>
    <li>
      Visits <TrendDelta value={12.4} label="since last week" />
    </li>
    <li>
      Errors <TrendDelta value={-8} goodDirection="down" />
    </li>
  </ul>
);
```

[Data/Trend Delta in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/data-trend-delta--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | **required** | The signed change. Its sign picks the arrow; `goodDirection` picks the color. |
| `format` | `(value: number) => string` | – | Writes the value. Default: signed, one decimal, as a percent (`+12.4%`, `-3.1%`, `0.0%`). |
| `locale` | `string` | – | BCP 47 locale of the default digits (`'fr-FR'`: `+12,4%`). Default `LabelsProvider`'s `locale`, else `en-US`, so the figures read the same on every machine. `format` wins. |
| `goodDirection` | `'up'`, `'down'` | `'up'` | Which way is good news. `up` (default) turns a rise green and a drop red; `down` is for a metric that should shrink (churn, latency, cost): a drop is green, with a downward arrow. |
| `label` | `ReactNode` | – | What the change is measured against, as muted text after the pill: "vs last month". |
| `size` | `'sm'`, `'md'` | `'md'` | `sm` is 11px text, for a table or a list, `md` 12px. |
| `labels` | `Partial<TrendDeltaLabels>` | – | The texts it writes, over `LabelsProvider`'s `trendDelta` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`TrendDeltaLabels`](#trenddeltalabels-type).

### TrendDeltaLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `increase` | `string` | `'increase'` | Read before a rise, hidden. Default `increase`. |
| `decrease` | `string` | `'decrease'` | … a drop. Default `decrease`. |
| `noChange` | `string` | `'no change'` | … a change of zero. Default `no change`. |
