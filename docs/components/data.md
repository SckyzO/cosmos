# Data

Storybook group: Data. Audit entries, kanban boards, KPI cards, totals and amounts, plan cards, dates and clocks.

Every word these components write (an empty line, the name of a button, what a screen reader is told
while a card moves) is a key of their `labels`: `<BarList labels={{ empty: 'Aucune donnée' }} />` for one
instance, or the component's key of `LabelsProvider` (`barList`, `eventCalendar`, `kanbanBoard`,
`planCard`…) for every one; see [Translating](../guides/translating.md). The dates, times, amounts and
figures take the provider's `locale` when the component's own is not set.

## Audit diff

Storybook: [Audit Diff](https://sckyzo.github.io/cosmos/?path=/docs/data-audit-diff--docs).

`AuditDiff` shows what an audit log entry changed, as a table or, for an entry of a feed or a
timeline, one line per field. Props: [`AuditDiff`](../api/data.md#auditdiff).

```tsx
import { AuditDiff } from '@sckyzo/cosmos-react';

<AuditDiff
  variant="inline"
  changes={[
    { field: 'role', label: 'Role', before: 'Viewer', after: 'Admin' },
    { field: 'phone', label: 'Phone', after: '+33 1 23 45 67 89' },
  ]}
/>;
```

Objects and arrays have no nested diff. In a table, the words that moved in a long string are
marked, up to about 500 tokens on each side; past that the whole values are shown.

## Kanban board

Storybook: [Kanban Board](https://sckyzo.github.io/cosmos/?path=/docs/data-kanban-board--docs).

`KanbanBoard` shows columns of cards that move between columns. It owns no data: the host saves
each move. Props: [`KanbanBoard`](../api/data.md#kanbanboard).

```tsx
import { KanbanBoard } from '@sckyzo/cosmos-react';

<KanbanBoard
  ariaLabel="Sprint board"
  defaultValue={columns}
  onChange={setColumns}
  onCardMove={({ cardId, fromColumnId, toColumnId, index }) => save(cardId, toColumnId, index)}
  onCardOpen={(card) => setOpen(card)}
  onAddCard={(columnId) => openForm(columnId)}
/>;
```

Cards move by drag and drop, from the keyboard or from a menu on each card. With `loading`, the
board fades in when the cards arrive. With `movable={false}`, since the board may hold nothing to
press, it takes the keyboard focus while it scrolls, so the arrow keys reach the last column.

Drag and drop is built on [`@dnd-kit/react`](https://dndkit.com), pinned to an exact version since it
is pre-1.0. It is a regular dependency of the package, not a peer.

## Event calendar

Storybook: [Event Calendar](https://sckyzo.github.io/cosmos/?path=/docs/data-event-calendar--docs).

`EventCalendar` shows events in a month grid, or in a week or a day of hours. In `intent`, `violet`
is a category colour that carries no meaning. Props, and a calendar with its events, its clicks and
its imports: [`EventCalendar`](../api/data.md#eventcalendar).

- **Views.** The view switch is a segmented control. Switching view from the period that holds today
  lands on today's period in the new view; from any other, on the period that starts with the one
  shown (a week gives its Thursday's month).
- **Time.** Every view writes a time in the locale's short form, the one its ranges take: `09:00` on
  a chip and `09:00–10:30` on a block of the week in en-GB, `9:00 AM` and `9:00 – 10:30 AM` in
  en-US. In a day cell narrower than 9rem (about a tablet, 640 to 1000px) the title goes under the
  time, so it still reads. The later days of a multi-day event have a coloured dot in a pill, whose
  title is there for screen readers. A long title wraps: the chip grows to hold it, its dot on the
  first line, and so do the chips of a day's list and of the all-day row.
- **Time zone.** With `timeZone`, pass the moments themselves (an ISO string in UTC, parsed);
  without it, build a date with `new Date(2026, 4, 7, 9, 30)`. A day on which the clocks change is
  still one day, and the grid counts its hours on the wall clock.

### Week and day

Moving on to another period keeps the scroll. Events that arrive after the grid is drawn, for a host
that loads them per period, bring the first of them into view, unless the person has scrolled. The day names stay in view at the top, with the
all-day events under them as bars over the days they cover.

- **Overlaps.** The "+N" button sits at its first hidden event and opens the list of the whole day,
  the same one the month's "+N more" opens. It is at least 24px by 24px, and follows the page's
  density.
- **Short and long events.** An event shorter than 20px (about 25 minutes) is drawn at 20px, on one
  line with its start time. In a taller block the title wraps over the lines the block's height
  gives, and the time keeps the last one. One that runs past midnight is cut at 24:00, square where
  it is cut, and carries on at 00:00 the next day; a screen reader hears that it continues.
- **The current time.** The line is in the accent colour (red means danger in Cosmos), with a dot at
  its start and the time in the gutter, on today's column. It is not read out.
- **`onSlotClick(start, { allDay })`.** On the keyboard cursor, Space works like Enter, and the
  arrows toward the start and the end of the line swap in right to left. In the all-day row the
  arrows move along the row. A move past the period shown goes to the next or the previous one. A
  status line under the grid says where the cursor is, and it is how a screen reader hears it: the
  grid is a plain group, not an `application`, so a screen reader keeps its own reading keys over
  it, and its focus mode is the one that passes the arrows to the grid. A click on a slot does not
  show the cursor, nor the line (the grid is focused by the pointer, not the keyboard): the first
  key pressed after it does. Without `onSlotClick` the grid is an area you can scroll, and nothing
  more.
- **Keyboard and screen readers.** The hour grid is not an ARIA `grid`: events that overlap and run
  over several rows are not cells. Each day is a group named by its date and holds a list of its
  timed events in time order, each a button when `onEventClick` is set; the all-day events are one
  group before them. The month keeps its own model, one tab stop per day number and chip.
- **On a phone.** Below `sm` the view picker goes under the title and spans the card. The strip of a
  week shows a one-letter weekday, the number and a dot for each event of each day, since seven
  columns would be 48px wide. Tapping a day of the strip picks it and calls `onDayClick`; Previous
  and Next still move by a week. The `view` stays `week`: this is how the week fits, as the dots of
  the month do. The day is one column already and does not change.
- **Dates and times** come from `Intl` in the `locale`: the title of a week is `May 4 – 10, 2026`
  and `Apr 27 – May 3, 2026` across two months.

**Changed since 0.5.0.** `month`, `defaultMonth` and `onMonthChange` are now `date`, `defaultDate`
and `onDateChange`, with no alias: rename them, and the month view behaves as before (any day of
the month shows that month, and the callback gets its first day). And a timed event now ends at its
exact `end`, where 0.5.0 counted the whole day of `end`: one that ends at exactly 00:00 stops on the
day before, so 22:00 to 00:00 the next day is one day, not two. An event made of dates alone is
still all-day and still includes the day of its `end`.

## Totals and amounts

Storybook: [Totals](https://sckyzo.github.io/cosmos/?path=/docs/data-totals--docs), [Amount](https://sckyzo.github.io/cosmos/?path=/docs/data-amount--docs).

`Totals` is the block that ends a cart, an order or an invoice. Props:
[`Totals`](../api/data.md#totals), [`Amount`](../api/data.md#amount).

```tsx
import { Totals } from '@sckyzo/cosmos-react';

<Totals currency="USD" locale="en-US" className="ms-auto max-w-sm">
  <Totals.Row label="Subtotal" value={120} />
  <Totals.Row label="Discount (SPRING10)" value={-12} />
  <Totals.Row label="Shipping">Free</Totals.Row>
  <Totals.Row label="Tax (20%)" value={21.6} />
  <Totals.Total label="Total" value={129.6} />
  <Totals.Note>Tax included</Totals.Note>
</Totals>;
```

On a narrow screen the amount stays on one line. A `Totals.Total` has a rule above it and larger
type, and a `Totals.Note` is small muted text at the end of the line. The block is a list
(`<ul role="list">`) with no live region: if the total changes as the shopper edits the cart,
announce it where the edit happens.

`Amount` writes one figure outside a block. `formatMoney` gives the same text as a string, for a
toast, an `aria-label` or an export. Both go through `Intl.NumberFormat`, so the separators, the
digits, the decimals of the currency (none for `JPY`) and the place of the sign follow `locale`.

```tsx
import { Amount, formatMoney } from '@sckyzo/cosmos-react';

<Amount value={order.total} currency="EUR" locale="fr-FR" />;

formatMoney(1234.5, { currency: 'USD', locale: 'en-US' }); // "$1,234.50"
formatMoney(-12.5, { currency: 'EUR', locale: 'fr-FR' }); // "-12,50 €"
formatMoney(-0.001, { currency: 'USD', locale: 'en-US' }); // "$0.00"
formatMoney(1234, { currency: 'JPY', locale: 'en-US' }); // "¥1,234"
```

Without `currency`, a plain number has up to three decimals. Pass `locale` in tests and stories.
`formatMoney` takes `trailingZeroDisplay` too. An unknown locale or a malformed currency code throws
a `RangeError`, from `Intl`: a wrong amount on a page is worse than an error. The formatters are
built once per combination of options.

In a table, [`TableAmountCell`](../api/tables.md#tableamountcell) tints the amount by its sign.

## Plan cards

Storybook: [Plan Card](https://sckyzo.github.io/cosmos/?path=/docs/data-plan-card--docs).

`PlanCard` is one plan of a pricing page or of the plan picker in billing. Props:
[`PlanCard`](../api/data.md#plancard).

```tsx
import { Button, PlanCard } from '@sckyzo/cosmos-react';

<div className="grid gap-6 md:grid-cols-3">
  <PlanCard
    name="Pro"
    description="For a team that ships every week."
    price={19}
    currency="USD"
    locale="en-US"
    period="/ month"
    priceNote="Billed $228 yearly"
    highlighted
    highlightLabel="Most popular"
    action={<Button size="lg">Start free trial</Button>}
    features={[
      { label: 'Unlimited projects' },
      { label: 'Priority support' },
      { label: 'Single sign-on', included: false },
    ]}
  />
  {/* … */}
</div>;
```

- A `price` node is drawn at the size of a figure. Keep a description to two lines and the
  `highlightLabel` short: the name wraps before it.
- `size="lg"` is the height the card keeps for its `action`; the card draws its own `current` button
  at that size.
- The card is an `<article>` named by its heading.

The monthly and yearly switch is a `SegmentedControl` above the grid that you place and read: swap
the prices and the notes you pass. For the billing page, give each card one button and open a
`ConfirmationModal` from it; there is no radio group and no `selected` prop, because the page
changes the plan only after the customer confirms. Both pages are stories of `Data/Plan Card`.

## Dates, clocks and countdowns

Storybook: [Date Time](https://sckyzo.github.io/cosmos/?path=/docs/data-date-time--docs), [Relative Time](https://sckyzo.github.io/cosmos/?path=/docs/data-relative-time--docs), [Clock](https://sckyzo.github.io/cosmos/?path=/docs/data-clock--docs), [Countdown](https://sckyzo.github.io/cosmos/?path=/docs/data-countdown--docs).

`DateTime`, `RelativeTime`, `Clock` and `Countdown` write a moment the same way everywhere, with
`Intl` and in the user's language. They render in the browser only, since the server knows neither
the locale nor the zone, and keep the room of their text until then.

```tsx
import { Clock, Countdown, DateTime, RelativeTime } from '@sckyzo/cosmos-react';

<DateTime value={order.createdAt} format="datetime" timeZone="Europe/Paris" />
<RelativeTime value={event.at} tooltip />
<Clock variant="card" timeZone="Asia/Tokyo" label="Tokyo" showDate />
<Countdown target="2026-03-01T09:00:00Z" onComplete={() => reload()} />
```

A long list of `RelativeTime` costs nothing, and a world clock is a grid of `Clock`s. The `card`
variant of `Countdown` is one bordered card with a caption over the clock, like `Clock`'s. Props:
[`DateTime`](../api/data.md#datetime), [`RelativeTime`](../api/data.md#relativetime),
[`Clock`](../api/data.md#clock), [`Countdown`](../api/data.md#countdown).

`Clock` and `Countdown` are `role="timer"`, which a screen reader does not announce as it changes.
`RelativeTime`, `Clock` and `Countdown` take `now`, which freezes them at that moment and sets no timer: use it for
stories, screenshots and tests.

## KPI cards

Storybook: [Kpi Card](https://sckyzo.github.io/cosmos/?path=/docs/data-kpi-card--docs).

`KpiCard` is one key figure. Props: [`KpiCard`](../api/data.md#kpicard).

With `chartPosition="end"` the figure keeps at least 9rem, so in a card too narrow for both the
chart drops under it and nothing widens the page.

With `href` or `onClick`, the border turns to the accent and the card rises 2px with a soft shadow
under the pointer, and rises 2px on keyboard focus, over 200ms (on focus the ring stands where the
shadow would). After `loading`, the figures fade in over 200ms, unless the card had them from the
first render.

On a `variant="tinted"` card, the muted gray text (a `TrendDelta`'s comparison) takes a darker shade
in the light themes. `lg:col-span-2` in `className` gives it a wider column in a grid of your own.
Its text stays readable on every accent:

```tsx
import { CreditCard } from 'lucide-react';
import { KpiCard, ProgressRing, TrendDelta } from '@sckyzo/cosmos-react';

<KpiCard
  variant="tinted"
  label="Monthly goal"
  value="77%"
  sub="of $50 000"
  icon={CreditCard}
  delta={<TrendDelta value={9.6} label="vs last month" />}
  chart={<ProgressRing aria-label="Monthly goal reached" value={77} size="lg" />}
  chartPosition="end"
/>;
```

`variant="solid"` writes in white on the 600 or 700 shade of the intent that keeps 4.5:1 in every
theme; warning is the theme's own orange (`--color-warning-500`, the one of the statuses and the
gauges), in dark ink. Under the pointer a solid link or button card keeps the edge of its fill and
only rises. A colored `delta` or `chart` does not hold on the fill.

```tsx
import { KpiCard } from '@sckyzo/cosmos-react';

<KpiCard variant="solid" intent="danger" label="Critical" value="4" sub="+1 in the last hour" />;
```

`featured` became `variant="tinted"` in 0.9.0.

`labelTrailing` puts a help or a badge after the label:

```tsx
import { Badge, KpiCard, TooltipHelp } from '@sckyzo/cosmos-react';

<KpiCard
  label="Cluster load"
  value="72%"
  labelTrailing={
    <>
      <TooltipHelp icon="info" text="Mean CPU load of the compute nodes, over 5 minutes." />
      <Badge intent="warning" size="sm">
        Simulated
      </Badge>
    </>
  }
/>;
```

### KPI grid

Storybook: [Kpi Grid](https://sckyzo.github.io/cosmos/?path=/docs/data-kpi-grid--docs).

`KpiGrid` lays out a row of `KpiCard`s and never leaves a hole. Props:
[`KpiGrid`](../api/data.md#kpigrid). How the cards fill the rows:

| Cards | 2 fit         | 3 fit     | 4 fit | 5 fit | 6 fit |
| ----- | ------------- | --------- | ----- | ----- | ----- |
| 3     | 2 + 1         | 3         | 3     | 3     | 3     |
| 4     | 2 + 2         | 2 + 2     | 4     | 4     | 4     |
| 5     | 2 + 2 + 1     | 3 + 2     | 3 + 2 | 5     | 5     |
| 6     | 2 + 2 + 2     | 3 + 3     | 3 + 3 | 3 + 3 | 6     |
| 7     | 2 + 2 + 2 + 1 | 3 + 2 + 2 | 4 + 3 | 4 + 3 | 4 + 3 |

Inside a `KpiGrid`, a `className` such as `lg:col-span-2` on a card has no effect.

Small cards that stay on one row in a narrow column:

```tsx
import { KpiCard, KpiGrid } from '@sckyzo/cosmos-react';

<KpiGrid minCardWidth="10rem">
  <KpiCard label="Supervision" value="OK" />
  <KpiCard label="Slurm" value="Idle" />
  <KpiCard label="Power" value="On" />
  <KpiCard label="Alerts" value="0" />
</KpiGrid>;
```

A card left out by a condition:

```tsx
import { KpiCard, KpiGrid } from '@sckyzo/cosmos-react';

<KpiGrid>
  <KpiCard label="Nodes up" value="468" />
  <KpiCard label="CPU load" value="72%" />
  <KpiCard label="Disk used" value="61%" />
  {hasGpu && <KpiCard label="GPU load" value="38%" />}
</KpiGrid>;
```
