# Monitoring

Storybook group: Monitoring. Health checks, the node grid, uptime and logs. The host brings the data: these components draw what they are given.

## Health checks

Storybook: [Stale Badge](https://sckyzo.github.io/cosmos/?path=/docs/status-stale-badge--docs), [Health Summary](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-summary--docs), [Health Check List](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-check-list--docs), [Health Matrix](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-matrix--docs).

`HealthSummary`, `HealthCheckList` and `HealthMatrix` show whether a system and its parts are
healthy, and why not. They build on `HealthStatus` (`OK`, `WARN`, `CRIT`, `UNKNOWN`, `INFO`) and on
the dots and badges of the same folder: `HealthDot` for a dot next to a name, and `StatusBadge` for
the status in words, a filled pill by default. `StatusBadge` takes the options of `Badge`
(`shape="rounded"`, `appearance="outline"`) and `icon`, which leads the label with the icon of the
status; `<StatusBadge status="OK" shape="rounded" appearance="outline" icon size="lg" />` is the badge
for a status that is the subject of a page or a card.

The marks of a status (the `HealthDot`, the dots and squares of `HealthMatrix` and its legend, the
marks of `NodeGrid`) reach 3:1 against the surface behind them in every theme, as a graphic needs
(WCAG 1.4.11): OK and warning take the 600 step of green and amber in the light themes, and the 500
step in the dark ones.

A check is plain data. A group holds checks and, below them, other groups: one level per dependency
reads as a tree. A group has no status of its own, it is the worst status under it.

```tsx
import {
  flattenChecks,
  HealthCheckList,
  HealthMatrix,
  HealthSummary,
  type HealthCheck,
  type HealthCheckGroup,
} from '@sckyzo/cosmos-react';

const checks: HealthCheck[] = [
  {
    id: 'queue',
    name: 'Job queue',
    status: 'WARN',
    target: 'redis://queue:6379/0',
    message: '312 jobs waiting (limit 200)',
    latency: 4, // milliseconds
    checkedAt: '2026-01-15T09:59:30Z', // a Date, a timestamp or an ISO string
    output: 'queue=default depth=312 oldest=94s', // shown in a code block, on demand
  },
];
const groups: HealthCheckGroup[] = [{ id: 'queue', name: 'Queue', checks, groups: [] }];

<HealthSummary checks={flattenChecks(groups)} refresh={{ onRefresh, autoRefreshMs, onIntervalChange }} />
<HealthCheckList groups={groups} sort="severity" />
<HealthMatrix ariaLabel="Services by node" columns={nodes} rows={services} />
```

Everything that sorts or rolls up uses one **severity order**, worst first: `CRIT`, `WARN`,
`UNKNOWN`, `INFO`, `OK`. A check nobody could run weighs more than one that passes. `SEVERITY_ORDER`,
`compareSeverity` and `worstStatus` are exported, as are `flattenChecks` and `groupWorst`. A set with
nothing in it is `UNKNOWN`.

- `HealthSummary` takes the worst status of its `checks`, and `status` overrides it when you weigh the
  checks differently (the counts still come from `checks`). The headlines are "All systems
  operational", "Degraded performance", "Major outage", "Status unknown" and "Operational, with
  notices"; `labels` replaces any of them. It also shows the count per status, the last check
  (`RelativeTime`, from the latest `checkedAt`, or `checkedAt`) and, with `refresh` (the props of
  `RefreshButton`), a refresh action. `variant="banner"` is full width and tinted by the status,
  `variant="compact"` is one line for a card or a topbar.
- `HealthCheckList` draws rows with the status in words, the name, target, message, latency and last
  check. A check with an `output` has a toggle on its name. Pass `checks`, `groups` or both. A group
  header shows the worst status and the counts under it and collapses (`collapsedGroups` /
  `defaultCollapsedGroups` / `onCollapsedGroupsChange`, by group id). `sort="severity"` puts the
  failing checks, and the groups holding them, first. `variant="list"` is rows, `variant="grid"` one
  small card per check, for a wall screen. From 48rem the name column takes up to 10rem; `nameWidth`
  (a CSS length, `nameWidth="14rem"`) raises that for long identifiers such as
  `ssh_check_ram_ecc_errors`. Each row is its own grid, so the column grows to that width whenever
  the row has room, sharing the free space with the target, and the message gets what is left: set
  it only when the names need it. A name wider than its column wraps after `_`, `-` and `.`, and
  breaks inside a word only as a last resort; its text and accessible name do not change. From 48rem
  the target keeps one line: one that is cut becomes a tab stop, and a tooltip shows the whole of it
  on hover and on focus. `highlightedChecks` marks checks by id, whatever the `sort`: those of a group
  the reader points at beside the list. A row takes a bar at its start and a tint, a card a frame and
  the tint, and a screen reader hears "Highlighted" (`labels.highlighted`). The layout
  follows the list's own width: under 30rem (a phone) each check's fields stack; from 30rem to 48rem
  (a card, a two-thirds column) a check takes two lines, the status, the name, the latency and the
  last check on the first, then the target and the message under the name, and its output lines up
  with the name; from 48rem the columns above. `card={false}` drops the list's own border, corners
  and background, for a list placed in a card of the host's, as on `NodeGrid` and `DataTable`: the
  group headers keep their tint, so the host's card brings a `--color-bg-panel` background and
  corners that clip. `variant="grid"` ignores it. A check's output and a group's checks unfold and
  fold back in 200 ms: the height runs from 0 to its size while the content fades in and slides 4px,
  and the chevron turns with it. A closed one is out of the tab order and of the accessibility tree
  from the moment it starts to close. A group keeps its checks mounted; an output is mounted the
  first time it opens, and stays.
- `HealthMatrix` is one cell per service (`rows`) and per environment, node or region (`columns`),
  with sticky headers, in a `role="grid"` that takes one tab stop: arrow keys move between cells,
  Home and End go to the ends of the row. A cell opens its detail in a popover (`message`, `latency`,
  `checkedAt`, and a `detail` node of your own) with Enter, Space or a click; Escape closes it and the
  focus returns to the cell. Each cell is named like "API on par-2b: Warning", and a column with no
  entry is an empty cell. `variant="dots"` is dense, and every dot has a shape as well as a color: OK a
  filled circle, warning a diamond, critical a square, unknown a hollow ring, info a triangle. The
  legend above the grid shows the same shapes. `marks="squares"` draws every status as a 14px square
  instead: OK plain, warning, critical, unknown and info with a sign in it (–, !, ?, i, 3:1 or more
  on the fill), so a status still reads without its color. `variant="pills"` writes the status in
  each cell. The
  grid scrolls in its own box when it is wider than the screen, and fades its end edge where there
  is more to see (the first column stays pinned, so the start edge never fades); `maxHeight` also
  scrolls it vertically. `rowHeader` names the first header cell ("Service" by default; a cluster says "Rack").
  `attentionStrip` adds a "Needs attention" strip above the grid: one chip per row that holds a
  warning or a critical cell, with its counts in words ("2 Critical, 1 Warning"), the worst rows
  first. Picking a chip scrolls its row into view, in the grid's own box when `maxHeight` is set,
  and moves the focus to its worst cell; on a phone the strip scrolls sideways.

In forced colors (a Windows contrast theme), `HealthDot` and the dots and squares of `HealthMatrix`,
its legend included, keep the colors of their status, as a color swatch does: the system palette
has no color to tell a critical service from a healthy one, and would paint every mark in the color
of the page.

`HealthSummary`, `HealthMatrix` and `MonitorRow` (see [Uptime monitoring](#uptime-monitoring)) take `stale`, the time of the
last data, for a source that has stopped answering. The status colors turn gray, the component says
"Stale · 4 minutes ago" and the stale state is in the accessible text (the headline, each matrix
cell, the monitor's state chip). The statuses shown stay those of the last data.

`StaleBadge` is that mark on its own, for a host that draws its own rows. `since` is when the last
data came in, and `null` means the source never answered. It has three states, and the words carry
them: "Updated 12 seconds ago" (fresh), "Stale · 4 minutes ago" (amber) and "No data yet". Fresh and
never answered are neutral; only stale is amber.

```tsx
import { StaleBadge } from '@sckyzo/cosmos-react';

<StaleBadge since={lastSeen} staleAfter={3 * refreshMs} tooltip />
<StaleBadge since={null} /> {/* "No data yet" */}
```

- With `staleAfter` (in ms), the badge is fresh until `since + staleAfter` and stale after, on one
  timer and no polling. With `now`, it sets no timer. Without `staleAfter` it says stale, the host
  having decided: that is what `HealthSummary`, `HealthMatrix` and `MonitorRow` pass.
- Only `since: null` means "never answered", and it wins over `staleAfter`: no "stale since 1970".
  `0` and an empty string are dates, so they read as stale.
- `tooltip` and `timeZone` give the full time of the data, as `RelativeTime` does; the time then
  takes a tab stop. The badge says whether data still comes in, never how the system is.
- `appearance="text"` writes the same words with no fill and no padding, in the size and weight of
  the line around it: the secondary text color while fresh or never answered, amber once stale. For
  the end of a reason or a sentence ("Drained for maintenance · Updated 20 seconds ago"), where a pill
  would take the room of the words before it.

Every one takes `now`, which freezes the relative times, for stories and tests. One check shown as a
card, and a dependency tree, need no component of their own: see the stories of the Monitoring group.

## Node grid

Storybook: [Node Grid](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-node-grid--docs).

`NodeGrid` is the "Node health" card of a fleet: one small mark per node, a grid for each group (a
room, a rack, a cluster), and the counts above ("40 CRIT 19 WARN 77 OK"). Where `HealthMatrix` crosses
services with nodes, this one answers "how many of my machines are in trouble, and which" at a
glance, for a few hundred nodes. The host brings the data, in the order it wants the marks drawn: the
grid does not sort, since the position can mean a place in a room.

```tsx
import { NodeGrid, type NodeGridGroup } from '@sckyzo/cosmos-react';

const groups: NodeGridGroup[] = [
  {
    id: 'a',
    label: 'Room A',
    nodes: [
      { id: 'a-01', status: 'CRIT', label: 'node-a-01', detail: 'Disk 98% full' },
      { id: 'a-02', status: 'OK', label: 'node-a-02' },
    ],
  },
];

<NodeGrid
  title="Node health"
  groups={groups}
  marks={{ CRIT: 'square', WARN: 'diamond', OK: 'circle' }}
  legend
/>;
```

- `show` is `all` (default) or `alerting`. `alerting` draws the nodes that are not OK (warning,
  critical, unknown and info) and leaves out a group with none; the header still counts every node,
  the OK ones included. When nothing is drawn the card says "All nodes healthy" (`emptyMessage`
  changes it, or `labels.allHealthy`; a grid with no node at all says "No nodes", `labels.noNodes`).
- `marks` is the shape of each status: `square`, `diamond` or `circle`. Every status is a **square**
  until you list it, so a grid is read by colors and names alone unless you pick shapes that tell
  the statuses apart. Each node sits in a 16px box with 4px between two; the marks take the colors of
  the status palette, which the themes and accents repaint. In forced colors (a Windows contrast
  theme) they keep those colors, as a color swatch does: the system palette has no color to tell a
  critical node from a healthy one, and would paint every mark in the color of the card.
- The header holds `title` and, at the end edge, the counts (`showCounts`, on by default). Critical,
  warning, unknown and info appear only above 0, OK always, worst first. The words are labels, for
  another language: the one that follows each count is the `statusBadge` label of the status
  (`CRIT`, `WARN`, `OK`, `UNKNOWN`, `INFO`), the status in full the `healthStatus` one
  (`Critical`, `Warning`, `OK`, `Unknown`, `Info`), used in a node's name, its tooltip and the
  legend. `labels` of the grid holds its own texts (`grid`, `legend`, `allHealthy`, `noNodes`,
  `node`, the name of a node, and `groupSize`, the size of a group).
- `legend` adds one entry per status that is drawn, each with its mark, under the groups. With
  states of your own it counts them too (see [Custom states](#custom-states)).
- Hovering or focusing a node shows a tooltip with its label (its `id` when it has none), its
  status and its `detail`, which is plain text since the tooltip is not interactive. Escape hides it.
- A `detail` that lists the reasons, each with its [`StateMark`](#state-mark), often starts with the
  status the tooltip has just written. `detailReplacesStatus` on the node leaves out that status
  line, so `detail` stands in for it and has to say the status itself. The line stays when `detail`
  draws nothing (`''`, `null`, `false`, `[]`). The node's name says the status all the same.
- `nameDetail` on a node adds words at the end of its name, after the status and the marker:
  "web-01, Critical, last reading 2 h ago". It is **not drawn**: only a screen reader gets it, so
  put it in `detail` too, for the people who read the tooltip.
- `onNodeSelect(node, group)` makes every node a button, reached with Enter, Space or a click.
  Without it a node is not interactive besides the tooltip.
- `maxHeight` scrolls the groups in the card, the header and the legend staying in view.
- `showGroupCounts` writes on the line of each group's label how many nodes it holds ("384 nodes",
  `labels.groupSize`), then how many of its nodes that are not OK are in each status, worst first,
  in the words of the header ("2 CRIT"), each with its mark; with states, by state in the legend's
  order ("3 Maintenance"). The OK nodes are left out, as `show="alerting"` leaves them out, and the
  counts cover the group as you gave it, whatever `show` hides. The list keeps the group's label as
  its name.
- `groupLayout="wrap"` puts groups side by side, for a fleet of a few big groups and many small ones.
  A group marked `wide` (`{ id, label, nodes, wide: true }`) takes a line of its own, across the
  whole width. The others share lines at equal widths, as many to a line as fit at 9rem or more
  each, and wrap their marks inside their share. The default, `stack`, draws one group under the
  other and ignores `wide`. The arrow keys move as the marks are drawn, into the group beside or
  below.
- `card={false}` drops the grid's own card (its border, background, corners and outer padding) for a
  grid placed in a card of yours, under a header with a title and a switch of your own. The header,
  the groups, the legend and the tooltip stay, and the marks keep 4px around them for the focus ring.
  Your card is expected in the panel color (`--color-bg-panel`): the ring that sets a marker off
  from its mark has that color.
- `groupLabelCase` is `upper` (default) or `asWritten`. The group labels are in capitals, with a
  wide letter spacing, as `SectionLabel` draws them; `asWritten` keeps them as you wrote them, for
  identifiers such as `fn_compute`. Only the group labels change: the status words of the header and
  of the group lines ("40 CRIT") are the `statusBadge` labels, already in capitals in their English
  strings, so an app that wants "40 Critical" passes those labels. The legend writes its words as
  given.

**Keyboard and screen readers.** The grid is one tab stop. The arrow keys move across it: left and
right in reading order (the other way round in right to left, and on to the next group at the end
of one), up and down by the visual column, which is read from where the marks are drawn since the
wrapping depends on the width; Home and End go to the first and the last node. Each group is a list
named by its label, and each node is named like "node-a-01, Critical", so no status rests on its
color: with the default squares, the name and the tooltip still say it. It is a list and not a
`role="grid"` because the marks wrap with the width: there are no stable rows or columns to announce.

### Custom states

The five statuses say how healthy a node is. An app often knows more: a host in maintenance, a
drained Slurm node, a machine powered off on purpose, three kinds of busy. `states` declares those
once on the grid, each with a label, an `intent`, a `fill` and a `shape`, and a node names one with
`state`:

```tsx
import { NodeGrid, type NodeGridMarker, type NodeGridState } from '@sckyzo/cosmos-react';

const states: NodeGridState[] = [
  { id: 'idle', label: 'Idle', intent: 'success', fill: 'hollow' },
  { id: 'mixed', label: 'Mixed', intent: 'teal', fill: 'half' },
  { id: 'allocated', label: 'Allocated', intent: 'violet' },
  { id: 'drained', label: 'Drained', intent: 'warning', fill: 'hatched' },
  { id: 'down', label: 'Down', intent: 'danger' },
  { id: 'none', label: 'Not a Slurm node', intent: 'neutral', fill: 'dashed' },
];
const markers: NodeGridMarker[] = [
  { id: 'hidden', label: 'error under maintenance', intent: 'danger' },
];

// A node: { id: 'c017', status: 'WARN', state: 'drained' }
<NodeGrid groups={groups} states={states} markers={markers} legend />;
```

- A node with a state takes its look, and its label in place of the status word: "c017, Drained"
  in its name and its tooltip. Its `status` stays required and still decides the header counts,
  what `show="alerting"` draws and the status legend, so give each state the status it means for
  the fleet (drained is `WARN`, down `CRIT`, powered off `INFO`, idle and allocated `OK`): the
  counts and the alerting view keep their meaning. The nodes of one state should share a status;
  the grid does not check it. `marks` does not apply to a node with a state: the state is its whole
  look.
- `fill` is one of five. `shape` is `square` (default), `diamond` or `circle`. Every mark keeps
  its 16px box.
  - `solid` (default): the color.
  - `hatched`: stripes of the color at 135°, the card showing between them.
  - `half`: the lower half in the color, inside a 2px border of it. The line stays horizontal on
    a diamond and does not mirror in right to left. It reads between `hollow` and `solid`.
  - `hollow`: a 2px border of the color around nothing, the quiet one.
  - `dashed`: a 1.5px dashed border around nothing, on a smaller mark (12px square and circle,
    10px diamond without its corners) in its 16px box: the quietest look, for a node that is
    not part of the layer.
- `intent` is a color from a closed list of ten. `success`, `warning`, `danger`, `info` and `neutral`
  mean what they mean on every component. `teal`, `violet`, `orange`, `pink` and `indigo` are
  category colors that carry no meaning, for states that must be told apart without one, such as
  mixed and allocated next to idle. `brand` is not offered: the accent can be red, green or amber,
  and a state in it would pass for a status. Each meaning color takes the step that reaches 3:1 on
  the card in the four themes, the same as the status it matches: `success` is the green of `OK`,
  `warning` the amber of `WARN`. The category colors come from the theme's
  `--color-category-teal` to `--color-category-indigo`, at steps chosen away from the meaning
  colors and that reach 3:1 as well.
- `markers` declares the dots a node can carry on top of its state with `marker`, such as an error
  that a maintenance would hide: a 6px dot at the centre of the mark, set off from it by a ring of
  the card's color, said after the state in the name ("c017, Maintenance, error under maintenance")
  and on a line of its own in the tooltip. A node carries one marker at most.
- With states or markers, `legend` lists every state in the order declared, then the status of the
  nodes that have none, worst first, then every marker, each with how many nodes are in it
  ("Maintenance 12"). The counts cover every node of `groups`, as the header does, whatever `show`
  leaves out, and a state with no node reads 0: on a live screen the legend stays in place.
- A node that names a state or a marker the grid does not declare is drawn and named by its status,
  and the grid warns once in the console, in development builds.
- `labels.node(name, status, marker, nameDetail)` writes the name of a node, so another language
  orders its parts its own way. The last two are `undefined` when the node has none. A `node` of your
  own that does not take `nameDetail` leaves it unsaid.
- `nodeGridStateClass(state)` returns the classes of a state's look: the fill of its intent for
  each theme, the stripes of `hatched`, the lower half of `half`, the border of `hollow`, the
  dashes of `dashed`. The grid draws its marks, its legend and its markers with them, so a bar or a
  swatch of yours that shows the same states takes the same colors from one place:
  `<span className={clsx('h-2', nodeGridStateClass(drained))} />`. They paint the color only: the
  size and the shape are yours, and a dashed square is drawn smaller by the app, as the grid does.
  Where the color is the data, add `forced-color-adjust-none`, as the grid does. A swatch you turn
  into a diamond takes `[--node-grid-hatch-angle:90deg]` and `[--node-grid-half-angle:135deg]`, so
  the stripes and the half line land as on the other shapes. The grid cuts the dashes of a circle
  and of a diamond itself, the same in every browser, which these classes do not. For a mark, with
  its size and its shape, use [`StateMark`](#state-mark).
- To let the people who read the map choose how each state looks, a settings page puts a
  [`MarkStylePicker`](forms.md#mark-style-picker) next to each state: its value,
  `{ intent, fill, shape }`, spreads into the state as it is (`{ id, label, ...style }`).

Color is never the only cue. Under a color deficiency some intents look alike (`violet` and
`info`, and `teal` and `neutral` in the dark themes, and `indigo` with `info` and `violet`, `pink`
with `neutral` and `danger`, `orange` with `danger`): the name always says the state, and two states
of one layer that must be told apart at a glance should differ by fill or by shape as well.

### Node state bar

Storybook: [Node State Bar](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-node-state-bar--docs).

`NodeStateBar` says how a set of nodes splits between states in one horizontal bar: a partition's
line in a table, a rack's footer, the head of a card. It takes the same `states` as the grid and a
count per state id, and draws a segment per state that has nodes, as long as its share, in the look
of the state's marks.

```tsx
import { NodeStateBar } from '@sckyzo/cosmos-react';

<NodeStateBar
  states={states}
  counts={{ idle: 6, mixed: 4, allocated: 18, drained: 2 }}
  className="max-w-72"
/>;
```

- The segments follow the order of `states`. A state with no count, zero or less is left out; a
  state with one node among thousands keeps a 4px segment.
- The bar is 12px high and as wide as its parent; a `max-w-*` class caps it.
- It is one image for assistive technology, named by its states and counts in order
  ("Idle 6, Mixed 4, Allocated 18, Drained 2"): `labels.count(label, count)` writes one state and
  `labels.summary(parts)` joins them. With no node at all it is an empty track named
  `labels.empty` ("No nodes"). A segment has no tooltip: write the counts next to the bar when the
  reader needs the numbers.

### State mark

Storybook: [State Mark](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-state-mark--docs).

`StateMark` draws one state of the grid as a small mark, with its color, its fill and its shape, for a
list, a table or a legend of your own that names the states of a map.

```tsx
import { StateMark } from '@sckyzo/cosmos-react';

<li className="inline-flex items-center gap-1.5">
  <StateMark state={drained} />
  Drained <b>2</b>
</li>;
```

- `state` is a state you declare on the grid, as it is, or its look alone (`{ intent, fill, shape }`,
  the value of a [`MarkStylePicker`](forms.md#mark-style-picker)). As on the grid, it is `solid` and
  `square` when it names no fill or no shape.
- `size` is the box the mark is drawn in: `sm` 10px, `md` 12px (default), `lg` 14px or `xl` 16px, the
  size of the grid's own marks. The box is the same for every shape, so the texts beside the marks line
  up. The first three are the icon sizes of a `Badge` of the same name: for a mark in a badge, pass a
  component of yours as its `icon`, declared once outside the render,
  `const DrainedIcon = () => <StateMark state={drained} />`.
- A small box leaves few pixels to a diamond. Use `md` or more when two diamonds differ by their fill
  alone, and `lg` or more when a dashed diamond stands next to a dashed circle: below it, their
  dashes are too short to tell one from the other at a glance.
- In a dark `Tooltip`, or in the `detail` of a node, which shows in the grid's own tooltip, the colors
  that would be too dark there take a lighter step on their own: a mark drawn on the tooltip itself
  keeps 3:1.
- The mark is hidden from assistive technology, so write the state's label beside it. It keeps its
  colors in forced colors, as the grid's marks do.

## Uptime monitoring

Storybook: [Heartbeat Bar](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-heartbeat-bar--docs), [Uptime Bars](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-bars--docs), [Uptime Stat](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-stat--docs), [Monitor Row](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-monitor-row--docs), [Uptime Recipes](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-recipes--docs).

`HeartbeatBar`, `UptimeBars`, `UptimeStat` and `MonitorRow` draw what a monitor found: its recent
checks, its uptime over days and periods, and one monitor as a line or a tile. A monitor checks a
target every N seconds; these show the result, and the host brings the data.

A **beat** is one check, and a **day** is one day of history. `time` and `date` take a `Date`, a
timestamp in milliseconds or an ISO 8601 string (a bare `YYYY-MM-DD` names that calendar day for every
reader, whatever their time zone).

```tsx
import {
  HeartbeatBar,
  MonitorRow,
  UptimeBars,
  UptimeStat,
  type Beat,
  type UptimeDay,
} from '@sckyzo/cosmos-react';

const beats: Beat[] = [
  { time: '2026-01-15T06:41:10Z', status: 'up', latency: 182 },
  { time: '2026-01-15T06:42:10Z', status: 'down', latency: 5003, message: 'Timeout after 5 s' },
]; // oldest first; status: 'up' | 'down' | 'degraded' | 'maintenance' | 'pending'
const days: UptimeDay[] = [
  { date: '2026-01-14', uptime: 0.9995, incidents: 1 }, // 0 to 1; null is a day with no data
  { date: '2026-01-15', uptime: null },
];

<HeartbeatBar beats={beats} />
<UptimeBars days={days} title="API" legend />
<UptimeStat periods={[{ label: '30 days', uptime: 0.9991 }]} responseTime={182} certificate={{ daysLeft: 12 }} />
<MonitorRow name="API" type="HTTP" beats={beats} uptime={0.9992} />
```

**Thresholds.** An uptime is colored by one shared rule: 99.9 % and up is green, 99 % up to 99.9 %
is amber, below 99 % is red, and `null` is gray ("No data"). Every component that colors by uptime
(`UptimeBars`, `UptimeStat`, `MonitorRow`) takes `thresholds`, a partial `{ good, warning }` in shares
from 0 to 1 (`{ good: 0.9999, warning: 0.999 }`), and the legend of `UptimeBars` follows it. A
`warning` limit above `good` is lowered to it. `DEFAULT_THRESHOLDS`, `resolveThresholds` and
`uptimeLevel` are exported, to color your own figures the same way. The status colors are the
theme's (`--color-status-ok`, `-warn`, `-crit`), so a theme repaints them, and each reaches 3:1
against the panel and the page in every theme, as a graphic needs.

- `HeartbeatBar` draws one mark per beat, the newest at the end. `variant` is `bars` (default),
  `blocks` or `dots`; `size` is `md` (32px, default) or `sm` (24px, the height inside a `MonitorRow`).
  It holds as many beats as its width allows and drops the oldest, so a 375px screen still shows the
  latest history: give it the width of its container. A `down` beat differs by shape as well as
  color (a taller bar, a block crossed by a diagonal, a square dot) and every beat is named in words
  (status, time, latency, message). The bar is one tab stop on the newest beat; the arrow keys, Home
  and End move between beats, and hovering or focusing one shows its tooltip (Escape hides it).
  `legend` writes the key of the statuses under the bar.
- `UptimeBars` draws one bar per day over `period` 30, 60 or 90 days (default 90), colored by the
  thresholds. The header gives `title` and the uptime of the period (the mean of the days with data,
  or `uptime` when you have the exact figure), the captions read "90 days ago" and "Today". When the
  width cannot hold every day, the oldest are dropped and the caption and the figure describe what is
  drawn. Days are named ("Jan 15, 2026: 99.95% uptime, 1 incident"), reached with the same keyboard
  model as `HeartbeatBar`, and `legend` writes the thresholds. `compact` is the form for a card: lower
  bars, no header, captions or legend.
- `UptimeStat` has two variants. `row` (default) puts the uptime of each of your `periods` side by
  side (`{ label: '24 hours', uptime }`: you name the periods), then `responseTime` and the
  `certificate`: days left, a warning (an icon, and the amber color) under `warnBelow` days, 14 by
  default. `card` is one figure for a dashboard tile: the first period, and the downtime it stands for
  ("39 min down") when the period has a `duration` in milliseconds, with `days` drawn as compact bars.
  It is a variant of its own, not a `KpiCard` preset.
- `MonitorRow` shows the state (the status of the last beat, `status` to force it, `paused` to
  pause it), the name (a link with `href`) and `type` (any string: `HTTP`, `TCP`, `DNS`, `ping`,
  `keyword`), a 24px `HeartbeatBar`, the uptime over 24 hours, and the current latency (default: the
  last beat's). `variant="row"` is a line of a list, which the host draws: it stacks on a narrow
  screen. `variant="card"` is a tile for a grid. `stale` (with `now` to freeze its text) grays the
  chip, the beats and the uptime and adds a "Stale · 4 minutes ago" tag under the name.

The response time (a `LineAreaChart` from `@sckyzo/cosmos-charts`, its `referenceBands` shading the
down periods; the stories draw a plain SVG, since this package has no chart dependency), the timeline
of an incident (`Timeline`) and a maintenance notice (`AlertBanner`) need no component of their own:
see the Monitoring group of the Storybook ([Uptime Recipes](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-recipes--docs)),
and the [Examples/Monitoring](https://sckyzo.github.io/cosmos/?path=/story/examples-monitoring--content) screen.

## Log views

Storybook: [Log Viewer](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-viewer--docs), [Log Toolbar](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-toolbar--docs), [Log Level Badge](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-level-badge--docs), [Log Entry Detail](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-entry-detail--docs).

`LogViewer`, `LogToolbar`, `LogLevelBadge` and `LogEntryDetail` read a log: the live tail, its
controls, a level label and one record in full. The host owns the data: it fetches the snapshot,
streams the new lines (SSE, WebSocket), trims the buffer and decides what "clear" and "download"
do. The components draw what they are given.

```tsx
import { useState } from 'react';
import {
  countLogLevels,
  LogToolbar,
  LogViewer,
  type LogLevelKey,
  type LogLine,
} from '@sckyzo/cosmos-react';

const [lines, setLines] = useState<LogLine[]>([]); // oldest first, ids unique and stable
const [follow, setFollow] = useState(true);
const [levels, setLevels] = useState<readonly LogLevelKey[]>(['debug', 'info', 'warn', 'error']);
const [search, setSearch] = useState('');
const [active, setActive] = useState(0);
const [matches, setMatches] = useState(0);

<LogToolbar
  live={follow}
  onLiveChange={setFollow}
  levels={['debug', 'info', 'warn', 'error']}
  levelCounts={countLogLevels(lines)}
  activeLevels={levels}
  onActiveLevelsChange={setLevels}
  search={search}
  onSearchChange={(text) => {
    setSearch(text);
    setActive(0); // a new search starts at its first match
  }}
  matchCount={matches}
  activeMatch={active}
  onActiveMatchChange={setActive}
  onClear={() => setLines([])}
/>
<LogViewer
  aria-label="Backend logs"
  lines={lines}
  follow={follow}
  onFollowChange={setFollow}
  activeLevels={levels}
  search={search}
  activeMatch={active}
  onMatchCountChange={setMatches}
/>
```

**Data model.** A `LogLine` is `{ id, time, level?, source?, message, fields?, stack? }`. `time` is
a `Date`, a timestamp in milliseconds or an ISO string, shown with milliseconds. `level` is
`trace`, `debug`, `info`, `warn`, `error` or `fatal` in any case; anything else (`warning`,
`notice`, nothing) is `unknown`. `lines` is always oldest first, whatever the `order` it is drawn
in, and each `id` must stay the same from one render to the next: the viewer uses it to key rows
and to count the lines that arrived while it was paused.

**`LogViewer`**

- `tone`: `terminal` (default) is a dark panel in every theme, as a console is; `surface` follows
  the theme, for a card on a dashboard. `density`: `compact` (default) is one line per record,
  `comfortable` puts the message under its time, level and source. `columns` hides parts of the
  row (`['time']`), `lineNumbers` numbers the lines in the order of `lines`.
- `follow` / `defaultFollow` / `onFollowChange`: it stays at the newest line while lines arrive.
  Scrolling away from the end pauses it and shows "Jump to latest (12 new)" in a strip of its
  own under the lines (above them with `newest-first`), so it covers none; the button, or
  scrolling back to the end, resumes it; a filter that shortens the list or a new `height` does
  not, and the viewer stays on the lines it shows. Opening a row's details pauses it too, so the
  row stays where it is and its details open under it. `order` puts the newest line last
  (`newest-last`, the default, a tail) or first.
- The row follows the width of the viewer, not the screen's: the viewer is a container. Under
  28rem the source column is hidden; without `wrap` the row stays on one line and the viewer
  scrolls sideways inside itself, with `wrap` the message goes on a line of its own under the
  time and the level. `truncate` cuts each message at the end of its row with `…` instead: an
  excerpt of a few lines in a card, with `height="auto"`. The whole message stays in the page and in
  a `title`; `onLineClick` gives a keyboard a way to it. `wrap` wins over `truncate`. Give the viewer
  a width (it fills a block parent; in a flex row, a `flex-1`
  or a width class), since a container takes none from its content.
- `showZone` adds the zone's short name after each time ("06:12:00.041 UTC"), the zone of `timeZone`
  or the browser's. `LogEntryDetail` takes it too, for its time and the lines of its context.
- `activeLevels` and `activeSources` filter the lines (left out or, for sources, empty, shows
  all). `search` highlights a case-insensitive term in the messages and sources, `searchRegex`
  reads it as a pattern (one that does not compile finds nothing). On its own, a search scrolls
  nothing. `activeMatch` is the active match, counted from 0 among the lines that match: it is
  drawn stronger, and scrolled into view when it or the search changes, which pauses a viewer that
  follows. Lines that arrive or leave under it don't move the view. `onMatchCountChange` reports how
  many lines match. Reset `activeMatch` to 0 when the search changes, as the example does;
  `LogToolbar` steps it with previous and next (and Enter / Shift+Enter), wrapping around the ends.
- A row with `fields` or a `stack` has a button that expands it in place
  (`expandedIds` / `defaultExpandedIds` / `onExpandedIdsChange`). `onOpenLine` adds an "Open
  details" button to the expanded row, to open a `LogEntryDetail` in a drawer. The details a reader
  opens fade in and are revealed from the top in 200 ms, under their row; they go at once when
  closed. The room they take is set from the first frame, so the list does not move while they
  play, and details open from the start, or drawn again as the list scrolls, are simply there.
- `onLineClick` makes each line a button (`role="button"`, named by the line's text) that fills the
  row after the expand toggle: a click, Enter or Space calls it with the `LogLine`, to open its
  entry in a drawer or jump to its host. It is a `div`, not a `<button>`, so the text of a line
  stays selectable with the mouse: a click that ends a selection, or reaches into the line from
  another (Shift+click), does not call it. Copy a clickable line by dragging over its text: a
  double-click selects a word and opens the line. Each drawn line is a
  tab stop (about forty in a window), and the line that holds the focus stays drawn when it scrolls
  out of view. The toggle stays apart, and `onOpenLine` keeps working beside it.
- Messages, sources, fields and stacks are text, never HTML. A bidirectional control character
  stays inside its own message.

**`LogToolbar`.** Each control is there when its props are given: Live / Paused
(`onLiveChange`), level toggles with counts (`levels`), search (`onSearchChange`) with a regex
toggle (`onSearchRegexChange`) and previous / next (`matchCount` and `onActiveMatchChange`), a
source filter on `MultiSelect` (`sources`), `onWrapChange`, `onOrderChange`, `onDownload` and
`onClear`. From `sm` up it is one bar. Below, Live / Paused and the search stay in the bar and
the levels, sources and view options move into a "Filters" popover; its button shows how many
filters are active (levels narrowed, sources chosen). The state pairs (`live`, `activeLevels`,
`search`, `searchRegex`, `activeSources`, `wrap`, `order`) work controlled or not, as on other
fields. It holds none of the log: pass the same filters to the viewer.

**`LogLevelBadge`** is the level as a word in its color (`ERROR`, `WARN`), on the `surface` tone
by default or the `terminal` one. Use it in a table cell, a card or a detail. On the `surface` tone
it is a `Badge` pill like `StatusBadge` (`trace`, `debug` and `unknown` neutral, `info`, `warn` and
`error` in their intents, `fatal` solid red), all of one width; the `terminal` tone keeps its
monospace face and small corners for the dark panel.

**`LogEntryDetail`** shows one record in full for a drawer or a side panel: level, time, source
and message, the fields as key / value pairs with a copy button each, the stack trace, the raw
JSON, and "Show context", the lines around it (a `context` prop, or fetched through
`onShowContext`). `onFilterValue` and `onExcludeValue` add "Filter on this value" and "Exclude
this value" buttons to each field. A structured table is a `DataTable` with a `LogLevelBadge`
column and, once rows can expand, a `LogEntryDetail` in them.

**Accessibility.** The viewer is `role="log"` with `aria-live="off"`: a fast stream read aloud
line by line cannot be followed, so new lines are not announced. `announceErrors` reads the
error and fatal lines that arrive (three at most, then the count of the rest) in a polite live
region of its own. The scroller takes a tab stop, so the arrow keys scroll it, and every level is
a word, not only a color. Each level color holds 4.5:1 on both tones in the four themes.

**Limits.**

- The default mode is windowed: only the rows in view are drawn, so tens of thousands of lines
  stay smooth. The row height is measured, so it follows the text size, and a row that scrolls out
  of view and back is redrawn: a button on it loses the focus when it leaves the window.
- An expanded row takes a fixed room of up to 12 rows (a row per field and per stack line); a
  longer detail scrolls inside it.
- `wrap` lines have no fixed height, so they cannot be windowed: all of them are drawn (the
  browser skips the ones out of view with `content-visibility`). Keep the buffer to a few
  thousand lines with `wrap` on, as rackscope does with 2,000. Newest first and paused, wrapped
  lines do not stay put when new ones arrive.
- Without `wrap` a long line scrolls sideways: the scroll width is that of the widest row drawn,
  and the log fades its edges on the side that has more, as `Table` does.
- The labels ("Jump to latest", "Filters"…) are English by default: `labels`, or `LabelsProvider`'s
  `logViewer`, translates them.
- Not here: the log volume chart (stacked `BarChart` of `@sckyzo/cosmos-charts`, as the lines per
  level over time) and a structured logs table. The output of a job is `JobLog`: see [Job logs](#job-logs).

## Job logs

Storybook: [JobLog](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-joblog--docs).

`JobLog` is the output of a CI job or a build: collapsible steps, each with its status and
duration, and the lines of each step numbered and colored. It is read differently from a live
tail, hence a component of its own; it shares the tones, the clock format and the windowing of
`LogViewer`. The host owns the data and the clock: it passes the steps, their durations (`JobLog`
runs no timer) and the new lines as they come.

```tsx
import { JobLog, type JobLogStep } from '@sckyzo/cosmos-react';

const steps: JobLogStep[] = [
  { id: 'install', name: 'Install dependencies', status: 'passed', duration: 41_000, lines: [...] },
  {
    id: 'run-tests',
    name: 'Run tests',
    status: 'failed',
    duration: 72_000,
    startedAt: '2026-01-15T09:30:44Z',
    // A string, or { text, timestamp } when the line has a time.
    lines: ['$ pnpm test', '\x1b[31m✗ sortRows keeps empty values last\x1b[0m', ...],
  },
  { id: 'build', name: 'Build', status: 'skipped', lines: [] },
];

<JobLog title="Build #1287" meta="main · 4f2c1a9" status="failed" duration={123_000} steps={steps} />
```

- **Steps.** `status` is `queued`, `running`, `passed`, `failed` or `skipped`. `duration` is in
  milliseconds; `startedAt` is the origin of the elapsed times (it defaults to the first
  timestamp of the step). `id` is unique and stays the same from one render to the next. The
  optional header (`title`, `status`, `meta`, `duration`) is drawn when any of them is given.
- **Open steps.** The failed and the running steps start open, the others closed, and a step that
  starts running later opens. `expandedSteps` / `defaultExpandedSteps` / `onExpandedStepsChange`
  work as on other controls. The header of an open step sticks to the top of the log while its
  lines scroll, and each step is windowed on its own, so a step of tens of thousands of lines
  stays smooth. A step the reader opens by hand fades in and is revealed from the top in 200 ms
  under its header, without moving the lines; it goes at once when closed. A step open from the
  start, or opened by a search, a current line or "expand all", is simply there.
- **Line numbers.** They restart at 1 in each step and are links: `href="#<idPrefix><step id>-L<n>"`.
  A click calls `onCurrentLineChange({ step, line })` and does not touch `location`; a click with a
  modifier key is the browser's own, so "open in a new tab" works. `currentLine` /
  `defaultCurrentLine` is the line in focus: when it changes its step opens, the line scrolls into
  view and takes `aria-current="location"`. One line at a time. To make the links shareable, sync
  it with the URL hash in the host: read `parseJobLogHash(location.hash, idPrefix)` into
  `currentLine` on load and on `hashchange`, and write `jobLogLineHref(idPrefix, line)` back from
  `onCurrentLineChange` (the `Monitoring/JobLog` "Synced with the URL hash" story does).
- **Toolbar.** Search across all the steps (a match in a closed step opens it) with the count and
  previous / next, a timestamps toggle, wrap, expand or collapse all, and download as plain text
  (ANSI codes stripped, `fileName`). `controls` picks which are drawn (`['search']`; `[]` leaves
  the toolbar out). Below `md` of the log's own width, as a container, the search stays and the
  rest moves into a "More options" menu. `timestamps`, `wrap` and `search` each come with a
  `default*` and an `on*Change`.
- **Timestamps.** Off by default. `timestampFormat="clock"` (default) is the time of each line, as
  `LogViewer` writes it (`locale`, `timeZone`); `"elapsed"` is the time since its step started,
  `+0:04.2`.
- **Following.** While a step runs the log stays at the end, pauses when the reader scrolls up,
  and has a footer button: Pause, then "Jump to latest (12 new)". `follow` / `defaultFollow` /
  `onFollowChange`. Moving to a line (a `currentLine`, a search match) leaves the end too, and so
  does opening a step by hand: its header stays where it is and the step opens under it.
- **Tone.** `terminal` (default) is a dark panel in every theme, `surface` follows the theme.

**ANSI.** Color codes are read into styled spans, never HTML. Kept: the 16 colors and their
bright variants as a foreground and as a background, bold, dim, italic, underline and the resets.
A 256-color or truecolor code lands on the nearest of the 16. Every other escape sequence (cursor
moves, window titles, links) and control character is dropped, and a carriage return keeps only the
last segment of the line, so a progress bar reads as its last state. Black and white are mapped to
what reads on the tone (a black text on the terminal panel is the muted gray). Each color holds
4.5:1 on both tones in the four themes. On a background color, the text takes the color that
reads on that background and its own is dropped (`31;47` is dark text on a light fill), and dim
mutes only the default text: a colored text keeps its color.

**Accessibility.** The log is a named `region` with a tab stop. A step header is a button with
`aria-expanded` and `aria-controls`, its status an image with a text name (never a color alone),
and the lines of an open step a named group. A line number is a link named "Line 6".

**Limits.**

- The windowing needs a row of a fixed height, so it is off with `wrap`: all the lines of an open
  step are then drawn (the browser skips the ones out of view). Keep a step to a few thousand lines
  with `wrap` on. A line link that scrolls out of the window loses the focus.
- Without `wrap`, the lines of a step scroll sideways inside the step, under its header, and fade
  at the edge that has more.
- A search compiles the plain text of every line of every step: for logs of hundreds of thousands
  of lines, filter on the host.
- The labels ("Jump to latest", "More options"…) are English by default: `labels`, or
  `LabelsProvider`'s `jobLog`, translates them.
