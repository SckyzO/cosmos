# Status: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Status group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## HealthDot

Small colored circle indicator (10px by default, 6 to 12px with `size`).

Use for compact status displays (next to a label, in a row, in a chart legend).
Set `pulse` to draw attention (recommended for CRIT).

The state of a host as a dot. The word beside it says the same: a color alone is not enough.

```tsx
import { HealthDot } from '@sckyzo/cosmos-react';

export const HostState = () => (
  <ul className="space-y-1">
    <li className="flex items-center gap-2">
      <HealthDot status="OK" /> node-a01: healthy
    </li>
    <li className="flex items-center gap-2">
      <HealthDot status="CRIT" pulse /> node-a02: no answer
    </li>
  </ul>
);
```

[Status/Health Dot in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/status-health-dot--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `'OK'`, `'WARN'`, `'CRIT'`, `'UNKNOWN'`, `'INFO'` | **required** | Picks the color, and the word read when there is no `label`. |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'` | `'md'` | `xs` 6px, `sm` 8px, `md` 10px or `lg` 12px. Default `md`. |
| `pulse` | `boolean` | `false` | Show a pulsing animation around the dot |
| `label` | `string` | – | Accessible name. Set, the dot is an `img` with this name (say what it stands for: "Database: critical"). Omitted, the status text is read. |
| `labels` | `Partial<StatusBadgeLabels>` | – | The texts it writes (the status read out), over `LabelsProvider`'s `statusBadge` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`StatusBadgeLabels`](#statusbadgelabels-type).

### StatusBadgeLabels (type)

The status as a code, keyed by status code, for the text of a badge and the name of a dot:
`OK`, `WARN`, `CRIT`, `UNKNOWN`, `INFO`. Read by `StatusBadge`, `HealthDot` and the counts of
`NodeGrid`.

```ts
type StatusBadgeLabels = Record<HealthStatus, string>;
```

## StaleBadge

The mark of data that may have stopped coming in. Three states: "Updated 12 seconds ago"
(fresh), "Stale · 4 minutes ago" (amber) and "No data yet" (`since: null`). The words carry the
state; the color only repeats it. The components that take `stale` draw it, always stale.

```tsx
import { StaleBadge } from '@sckyzo/cosmos-react';
```

Used in the example of [`StatusBadge`](#statusbadge).

[Status/Stale Badge in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/status-stale-badge--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `since` | `DateTimeValue \| null` | **required** | When the last data came in. `null`: the source never answered. |
| `staleAfter` | `number` | – | After how long the data is stale, in ms. Set: the badge says "fresh" until `since + staleAfter`, "stale" after, on one timer. Unset: "stale", the host having decided. |
| `now` | `Date \| number` | – | Freezes the badge at this moment, with no timer. For stories and tests. |
| `timeZone` | `string` | – | IANA zone of the full time in the tooltip. Default: the browser's zone. |
| `tooltip` | `boolean` | `false`\* | Shows the full time of the data in a tooltip, as `RelativeTime`'s `tooltip`. Default `false`. |
| `appearance` | `'pill'`, `'text'` | `'pill'` | `pill` (default) is a badge: a gray fill, amber once stale. `text` writes the same words with no fill and no padding, in the line's own size and weight: the secondary text color while fresh (and with no data yet), amber once stale. For the end of a sentence or a reason ("… · Updated 20 seconds ago"), where a pill would take the room of the words before it. |
| `labels` | `Partial<StaleBadgeLabels>` | – | The text it writes, over `LabelsProvider`'s `staleBadge` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`StaleBadgeLabels`](#stalebadgelabels-type), [`DateTimeValue`](data.md#datetimevalue-type).

### StaleBadgeLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `stale` | `(since: ReactNode) => ReactNode` | `Stale · 4 minutes ago` | The mark of stale data, handed the relative time as a node. Default `Stale · 4 minutes ago`. |
| `fresh` | `(since: ReactNode) => ReactNode` | `Updated 12 seconds ago` | The mark of data still coming in, handed the relative time as a node. Default `Updated 12 seconds ago`. |
| `never` | `string` | `'No data yet'` | The mark of a source that never answered. Default `No data yet`. |

## StatusBadge

Status badge (OK / WARN / CRIT / UNKNOWN / INFO).

Three sizes: sm (inline in tables), md (default), lg (prominent display). A filled pill by
default; `appearance="outline"`, `shape="rounded"` and `icon` give the bordered badge with an
icon, for a status that is the subject of a page.

The health of a host in a word, and how old the news is: `StaleBadge` shows once it is over a minute.

```tsx
import { StaleBadge, StatusBadge } from '@sckyzo/cosmos-react';

export const HostStatus = ({ checkedAt = '2027-01-01T10:32:00Z' }: { checkedAt?: string }) => (
  <div className="flex items-center gap-2">
    <span>node-a02</span>
    <StatusBadge status="CRIT" />
    <StaleBadge since={checkedAt} staleAfter={60_000} />
  </div>
);
```

[Status/Status Badge in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/status-status-badge--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `'OK'`, `'WARN'`, `'CRIT'`, `'UNKNOWN'`, `'INFO'` | **required** | Picks the color, the `icon` and the text. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Size of the text: `sm` 10px, `md` 12px, `lg` 14px. |
| `shape` | `'pill'`, `'rounded'` | `'pill'` | Corners. `pill` (default) is fully rounded; `rounded` is a rounded rectangle, as on `Badge`. |
| `appearance` | `'light'`, `'outline'` | `'light'` | `light` (default) is the filled pill. `outline` is a lighter tint with a border of the same hue: the badge for a status that is the subject of a page or a card. |
| `icon` | `boolean` | `false` | Draws the icon of the status before the label (a check, a warning triangle, a cross, a question mark, an info mark), so the status is not carried by color alone. The icon is decorative: the label says the status. |
| `label` | `string` | – | Text of the pill, default `status`. It sits in a `<bdi>`: "12 OK" keeps its order in a right-to-left page. |
| `labels` | `Partial<StatusBadgeLabels>` | – | The texts it writes (the status codes), over `LabelsProvider`'s `statusBadge` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`StatusBadgeLabels`](#statusbadgelabels-type).
