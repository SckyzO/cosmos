# Monitoring

Storybook group: Monitoring. Health checks, the node grid, uptime and logs. The host brings the data: these components draw what they are given.

## Health checks

Storybook: [Stale Badge](https://sckyzo.github.io/cosmos/?path=/docs/status-stale-badge--docs), [Health Summary](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-summary--docs), [Health Check List](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-check-list--docs), [Health Matrix](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-matrix--docs).

`HealthSummary`, `HealthCheckList` and `HealthMatrix` show whether a system and its parts are
healthy, and why not. They build on `HealthStatus` and on the dots and badges of the same folder:
`HealthDot` for a dot next to a name, `StatusBadge` for the status in words. Props:
[`HealthSummary`](../api/monitoring.md#healthsummary),
[`HealthCheckList`](../api/monitoring.md#healthchecklist),
[`HealthMatrix`](../api/monitoring.md#healthmatrix),
[`HealthDot`](../api/status.md#healthdot), [`StatusBadge`](../api/status.md#statusbadge).

The marks of a status (the `HealthDot`, the dots and squares of `HealthMatrix` and its legend, the
marks of `NodeGrid`) reach 3:1 against the surface behind them in every theme, as a graphic needs
(WCAG 1.4.11): OK and warning take the 600 step of green and amber in the light themes, and the 500
step in the dark ones.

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

- `HealthSummary` is the roll-up for the top of a status page; its last check is a `RelativeTime`.
- `HealthCheckList` is the checks themselves. A name wider than its column breaks inside a word only
  as a last resort, and its text and accessible name do not change. From 48rem the target keeps one
  line: one that is cut becomes a tab stop, and a tooltip shows the whole of it on hover and on
  focus. The layout follows the list's own width: under 30rem (a phone) each check's fields stack;
  from 30rem to 48rem (a card, a two-thirds column) a check takes two lines, the status, the name,
  the latency and the last check on the first, then the target and the message under the name, and
  its output lines up with the name; from 48rem the columns. A check's output and a group's checks
  unfold and fold back in 200 ms: the height runs from 0 to its size while the content fades in and
  slides 4px, and the chevron turns with it. A closed one is out of the tab order and of the
  accessibility tree from the moment it starts to close. A group keeps its checks mounted; an output
  is mounted the first time it opens, and stays.
- `HealthMatrix` crosses services with environments, nodes or regions. Its legend, above the grid,
  shows the same marks as the cells. `marks="squares"` draws 14px squares, their signs at 3:1 or
  more on the fill. A grid wider than its box fades its end edge where there is more to see (the
  first column stays pinned, so the start edge never fades).

In forced colors (a Windows contrast theme), `HealthDot`, the marks of `NodeGrid` and the dots and
squares of `HealthMatrix`, its legend included, keep the colors of their status, as a color swatch does: the system palette
has no color to tell a critical service from a healthy one, and would paint every mark in the color
of the page.

`HealthSummary`, `HealthMatrix` and `MonitorRow` (see [Uptime monitoring](#uptime-monitoring)) take
`stale` for a source that has stopped answering. `StaleBadge` is that mark on its own, for a host
that draws its own rows. Props: [`StaleBadge`](../api/status.md#stalebadge).

```tsx
import { StaleBadge } from '@sckyzo/cosmos-react';

<StaleBadge since={lastSeen} staleAfter={3 * refreshMs} tooltip />
<StaleBadge since={null} /> {/* "No data yet" */}
```

- Only `since: null` means "never answered", and it wins over `staleAfter`: no "stale since 1970".
  `0` and an empty string are dates, so they read as stale.
- With `tooltip`, the time takes a tab stop. The badge says whether data still comes in, never how
  the system is.

One check shown as a card, and a dependency tree, need no component of their own: see the stories of
the Monitoring group.

## Node grid

Storybook: [Node Grid](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-node-grid--docs).

`NodeGrid` is the "Node health" card of a fleet. Where `HealthMatrix` crosses services with nodes,
this one answers "how many of my machines are in trouble, and which" at a glance, for a few hundred
nodes. It does not sort, since the position can mean a place in a room. Props:
[`NodeGrid`](../api/monitoring.md#nodegrid).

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

- The marks take the colors of the status palette, which the themes and accents repaint.
- The header counts run worst first. The status in full (the `healthStatus` labels) is also used in
  the tooltip and the legend.
- With `showGroupCounts`, each group's list keeps the group's label as its name.
- Group labels are in capitals with a wide letter spacing, as `SectionLabel` draws them. The
  `statusBadge` labels are already in capitals in English, so an app that wants "40 Critical" passes
  those labels.

**Keyboard and screen readers.** At the end of a group, left and right go on to the next one. Each
group is a list and not a `role="grid"` because the marks wrap with the width: there are no stable
rows or columns to announce.

### Custom states

`states` declares what an app knows beyond the five statuses (a drained Slurm node, three kinds of
busy), and a node names one with `state`:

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

- `status` still decides the counts and `show="alerting"`, so give each state the status it means
  for the fleet (drained is `WARN`, down `CRIT`, powered off `INFO`, idle and allocated `OK`). The
  nodes of one state should share a status; the grid does not check it.
- The fills ([`NodeGridFill`](../api/forms.md#nodegridfill-type)), in detail:
  - `hatched`: stripes at 135°, the card showing between them.
  - `half`: the lower half, inside a 2px border. The line stays horizontal on a diamond and does not
    mirror in right to left. It reads between `hollow` and `solid`.
  - `hollow`: a 2px border around nothing, the quiet one.
  - `dashed`: a 1.5px dashed border, on a smaller mark (12px square and circle, 10px diamond without
    its corners) in its 16px box: the quietest look, for a node that is not part of the layer.
- Each meaning color of `intent`
  ([`NodeGridIntent`](../api/forms.md#nodegridintent-type)) takes the step that reaches 3:1 on the
  card in the four themes, the same as the status it matches: `success` is the green of `OK`,
  `warning` the amber of `WARN`. The category colors come from the theme's `--color-category-teal`
  to `--color-category-indigo`, at steps chosen away from the meaning colors and that reach 3:1 as
  well.
- A marker of `markers` is a 6px dot, set off by a ring of the card's color, with a line of its own
  in the tooltip. A node carries one at most.
- A state with no node reads 0 in the legend, so on a live screen the legend stays in place.
- A node that names a state or a marker the grid does not declare is drawn and named by its status,
  and the grid warns once in the console, in development builds.
- `labels.node` writes the name of a node, so another language orders its parts its own way. A
  `node` of your own that does not take `nameDetail` leaves it unsaid.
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
- To let the people who read the map choose how each state looks, put a
  [`MarkStylePicker`](forms.md#mark-style-picker) next to each state on a settings page.

Color is never the only cue. Under a color deficiency some intents look alike (`violet` and
`info`, and `teal` and `neutral` in the dark themes, and `indigo` with `info` and `violet`, `pink`
with `neutral` and `danger`, `orange` with `danger`): the name always says the state, and two states
of one layer that must be told apart at a glance should differ by fill or by shape as well.

### Node state bar

Storybook: [Node State Bar](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-node-state-bar--docs).

Props: [`NodeStateBar`](../api/monitoring.md#nodestatebar).

```tsx
import { NodeStateBar } from '@sckyzo/cosmos-react';

<NodeStateBar
  states={states}
  counts={{ idle: 6, mixed: 4, allocated: 18, drained: 2 }}
  className="max-w-72"
/>;
```

The bar is 12px high. A count below zero is left out, as zero is, and a state with one node among
thousands keeps a 4px segment. With no node at all it is an empty track.

### State mark

Storybook: [State Mark](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-state-mark--docs).

`StateMark` names the states of a map outside the grid. Props:
[`StateMark`](../api/monitoring.md#statemark).

```tsx
import { StateMark } from '@sckyzo/cosmos-react';

<li className="inline-flex items-center gap-1.5">
  <StateMark state={drained} />
  Drained <b>2</b>
</li>;
```

- For a mark in a `Badge`, pass a component of yours as its `icon`, declared once outside the
  render, `const DrainedIcon = () => <StateMark state={drained} />`.
- A small box leaves few pixels to a diamond. Use `md` or more when two diamonds differ by their fill
  alone, and `lg` or more when a dashed diamond stands next to a dashed circle: below it, their
  dashes are too short to tell one from the other at a glance.
- In a dark `Tooltip`, or in the `detail` of a node, which shows in the grid's own tooltip, the colors
  that would be too dark there take a lighter step on their own: a mark drawn on the tooltip itself
  keeps 3:1.

## Uptime monitoring

Storybook: [Heartbeat Bar](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-heartbeat-bar--docs), [Uptime Bars](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-bars--docs), [Uptime Stat](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-stat--docs), [Monitor Row](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-monitor-row--docs), [Uptime Recipes](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-recipes--docs).

A monitor checks a target every N seconds; these components show what it found. Props:
[`HeartbeatBar`](../api/monitoring.md#heartbeatbar),
[`UptimeBars`](../api/monitoring.md#uptimebars),
[`UptimeStat`](../api/monitoring.md#uptimestat),
[`MonitorRow`](../api/monitoring.md#monitorrow).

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

**Thresholds.** Every component that colors by uptime (`UptimeBars`, `UptimeStat`, `MonitorRow`)
shares one rule and takes `thresholds`
([`UptimeThresholds`](../api/monitoring.md#uptimethresholds-type)), and the legend of `UptimeBars`
follows it. A `warning` limit above `good` is lowered to it. `null` is gray ("No data"). `DEFAULT_THRESHOLDS`, `resolveThresholds` and
`uptimeLevel` are exported, to color your own figures the same way. The status colors are the
theme's (`--color-status-ok`, `-warn`, `-crit`), so a theme repaints them, and each reaches 3:1
against the panel and the page in every theme, as a graphic needs.

- `HeartbeatBar`: the recent checks, one mark per beat. Escape hides a beat's tooltip.
- `UptimeBars`: the history, one bar per day.
- `UptimeStat`: the figures. A certificate close to its expiry gets an icon and the amber color.
  `card` is a variant of its own, not a `KpiCard` preset.
- `MonitorRow`: one monitor as a line or a tile.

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
do. Props: [`LogViewer`](../api/monitoring.md#logviewer),
[`LogToolbar`](../api/monitoring.md#logtoolbar),
[`LogLevelBadge`](../api/monitoring.md#loglevelbadge),
[`LogEntryDetail`](../api/monitoring.md#logentrydetail); the data model is
[`LogLine`](../api/monitoring.md#logline-type).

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

**`LogViewer`**

- The "Jump to latest" button sits in a strip of its own under the lines (above them with
  `newest-first`), so it covers none. A filter that shortens the list or a new `height` does not
  resume a paused viewer, which stays on the lines it shows, also when `order`, `wrap`, `density`
  or its width changes. Opening a row's details pauses it too, so the row stays where it is and its
  details open under it.
- The row follows the width of the viewer, not the screen's: the viewer is a container. Under
  28rem the source column is hidden; with `wrap` the message goes on a line of its own under the
  time and the level. Give the viewer a width (it fills a block parent; in a flex row, a `flex-1`
  or a width class), since a container takes none from its content.
- Lines that arrive or leave under the active match don't move the view.
- The details a reader opens fade in and are revealed from the top in 200 ms, under their row; they
  go at once when closed. The room they take is set from the first frame, so the list does not move
  while they play, and details open from the start, or drawn again as the list scrolls, are simply
  there.
- With `onLineClick`, the button is named by the line's text and fills the row after the expand
  toggle, and `onOpenLine` keeps working beside it. The line that holds the focus stays drawn when
  it scrolls out of view.
- A bidirectional control character stays inside its own message.

**`LogToolbar`.** Its source filter is a `MultiSelect`.

**`LogLevelBadge`** on the `surface` tone takes an intent per level (`trace`, `debug` and `unknown`
neutral, `info`, `warn` and `error` in their intents, `fatal` solid red), all of one width; the
`terminal` tone has small corners.

**`LogEntryDetail`.** A structured table is a `DataTable` with a `LogLevelBadge` column and, once
rows can expand, a `LogEntryDetail` in them.

**Accessibility.** The viewer is `aria-live="off"` because a fast stream read aloud line by line
cannot be followed. The scroller takes a tab stop, so the arrow keys scroll it, and every level is
a word, not only a color. Each level color holds 4.5:1 on both tones in the four themes.

**Limits.**

- The row height of the windowed mode is measured, so it follows the text size, and a row that
  scrolls out of view and back is redrawn: a button on it loses the focus when it leaves the window.
- An expanded row takes a fixed room of up to 12 rows (a row per field and per stack line); a
  longer detail scrolls inside it.
- With `wrap`, the browser skips the lines out of view with `content-visibility` (rackscope keeps
  2,000). Newest first and paused, wrapped lines do not stay put when new ones arrive.
- Without `wrap` the scroll width is that of the widest row drawn, and the log fades its edges on
  the side that has more, as `Table` does.
- Not here: the log volume chart (stacked `BarChart` of `@sckyzo/cosmos-charts`, as the lines per
  level over time) and a structured logs table. The output of a job is `JobLog`: see [Job logs](#job-logs).

## Job logs

Storybook: [JobLog](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-joblog--docs).

`JobLog` is the output of a CI job or a build. It is read differently from a live tail, hence a
component of its own; it shares the tones, the clock format and the windowing of `LogViewer`. It
runs no timer: the host passes the durations. Props: [`JobLog`](../api/monitoring.md#joblog).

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

- **Open steps.** A step the reader opens by hand fades in and is revealed from the top in 200 ms
  under its header, without moving the lines; it goes at once when closed. A step open from the
  start, or opened by a search, a current line or "expand all", is simply there.
- **Line numbers.** The current line takes `aria-current="location"`. To make the links shareable,
  sync it with the URL hash in the host: read `parseJobLogHash(location.hash, idPrefix)` into
  `currentLine` on load and on `hashchange`, and write `jobLogLineHref(idPrefix, line)` back from
  `onCurrentLineChange` (the `Monitoring/JobLog` "Synced with the URL hash" story does).
- **Toolbar.** A match in a closed step opens it; the search has a count and previous / next. The
  download strips ANSI codes. Below `md` of the log's own width, as a container, the search stays
  and the rest moves into a "More options" menu.
- **Following.** The footer button reads Pause, then "Jump to latest (12 new)". Moving to a line (a
  `currentLine`, a search match) leaves the end, and so does opening a step by hand: its header
  stays where it is and the step opens under it.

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
and the lines of an open step a named group.

**Limits.**

- The windowing needs a row of a fixed height, so it is off with `wrap` (the browser skips the
  lines out of view). A line link that scrolls out of the window loses the focus.
- Without `wrap`, the lines of a step scroll sideways inside the step, under its header, and fade
  at the edge that has more.
- A search compiles the plain text of every line of every step: for logs of hundreds of thousands
  of lines, filter on the host.
