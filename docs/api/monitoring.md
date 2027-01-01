# Monitoring: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Monitoring group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## HealthCheckList

The checks of a system, as rows or as cards, in groups that collapse.

Every row says its status in words (a badge), then the name, target, message, latency and
time of the last check. A check with an `output` has a toggle on its name that shows the raw
output in a code block. `sort="severity"` puts the failing checks, and the groups holding
them, first. Groups nest: use one level per dependency to read a dependency tree.

The checks of a service, the worst first, under a line that sums them up.

```tsx
import { HealthCheckList, HealthSummary, type HealthCheck } from '@sckyzo/cosmos-react';

const CHECKS: HealthCheck[] = [
  { id: 'api', name: 'API', status: 'OK', latency: 42 },
  { id: 'db', name: 'Database', status: 'WARN', message: 'Slow queries', latency: 840 },
  { id: 'disk', name: 'Disk', status: 'OK', message: '64% used' },
];

export const ServiceHealth = () => (
  <div className="space-y-4">
    <HealthSummary checks={CHECKS} />
    <HealthCheckList checks={CHECKS} sort="severity" />
  </div>
);
```

[Monitoring/Health Check List in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-check-list--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checks` | `HealthCheck[]` | `[]` | Checks outside any group, drawn first. |
| `groups` | `HealthCheckGroup[]` | `[]` | Groups of checks: database, cache, queue, external APIs. A group nests, so a dependency tree is groups inside groups, one level per dependency. Each header shows the worst status under it and the counts, and collapses. |
| `sort` | `'none'`, `'severity'` | `'none'` | `severity` puts the failing checks first, and the group with the worst check first, inside every level (critical, warning, unknown, info, OK; equals keep their order). `none` keeps the order given. Default `none`. |
| `variant` | `'list'`, `'grid'` | `'list'` | `list` is one row per check, `grid` one small card per check, for a wall screen. Default `list`. |
| `collapsedGroups` | `string[]` | – | Ids of the collapsed groups. Controlled. |
| `defaultCollapsedGroups` | `string[]` | `[]` | Ids of the groups collapsed at first, when uncontrolled. Default none: every group is open. |
| `onCollapsedGroupsChange` | `(collapsedGroups: string[]) => void` | – | Called with the ids of the collapsed groups, once one is opened or closed. |
| `nameWidth` | `string` | `10rem`\* | The most the name column of a row takes, a CSS length (`14rem`), from 48rem wide. Each row is its own grid, so the column grows to this width whenever there is room, and the message gets what is left: raise it for long identifiers, leave it for short names. Default `10rem`. The name grows to `nameWidth` when the row has room, sharing the free space with the target. A name wider than its column wraps after `_`, `-` and `.`. |
| `card` | `boolean` | `true` | `true` (default) draws the `list` variant on a card of its own. `false` drops the border, the corners and the background, for a list placed in a card of the host's: the group headers keep their tint, so the host's card brings a `--color-bg-panel` background and corners that clip (`overflow-hidden` with a radius), which the headers' tint and the rows' borders rely on. The `grid` variant has nothing to drop: each check is a card already. |
| `highlightedChecks` | `readonly string[]` | – | Ids of the checks to mark, in both variants and whatever the `sort`: those of the group the reader points at beside the list. A marked row takes a bar at its start and a tint, a card a frame and the tint, and a screen reader hears `labels.highlighted`. An id with no check is ignored; one used in several groups is marked in each. Default none. |
| `ariaLabel` | `string` | – | Accessible name of the list. |
| `now` | `Date \| number` | – | Freezes the "last check" texts at this moment. For stories and tests. |
| `labels` | `Partial<HealthCheckListLabels>` | – | The texts it writes, over `LabelsProvider`'s `healthCheckList` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`HealthCheck`](#healthcheck-type), [`HealthCheckGroup`](#healthcheckgroup-type), [`HealthCheckListLabels`](#healthchecklistlabels-type).

### HealthCheck (type)

One health check: a named probe and its last result.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique in its group. `highlightedChecks` names a check by it. |
| `name` | `string` | **required** | What the check is called. |
| `status` | `'OK'`, `'WARN'`, `'CRIT'`, `'UNKNOWN'`, `'INFO'` | **required** | Its last result: its badge, and what the status of its groups is worked out from. |
| `message` | `string` | – | What the probe answered, or why it failed. None when omitted. |
| `target` | `string` | – | What the check probes: a URL, a DSN, a host. |
| `latency` | `number` | – | How long the probe took, in milliseconds. |
| `checkedAt` | `DateTimeValue` | – | When it last ran: a `Date`, a timestamp in milliseconds or an ISO 8601 string. Shown as a relative time. |
| `output` | `string` | – | The raw text of the probe, in a code block that a click on the name unfolds. Without it the name is plain text. |

### HealthCheckGroup (type)

A named set of checks. A group nests: `groups` holds the groups below it, one level per
dependency of a service for instance. Its status is never stored, it is the worst status
of everything under it (`groupWorst`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the groups: two groups with one id fold together. |
| `name` | `string` | **required** | The heading of the group. |
| `checks` | `HealthCheck[]` | – | The checks of the group itself, above its `groups`. |
| `groups` | `HealthCheckGroup[]` | – | The groups inside this one, one level deeper. |

### HealthCheckListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `highlighted` | `string` | `'Highlighted'` | Read out next to the status of a check of `highlightedChecks`. Default `Highlighted`. |

## HealthMatrix

One status cell per service and per environment, node or region.

A `role="grid"` with sticky row and column headers and one tab stop: the arrow keys move
between cells, Home and End to the ends of the row. A cell opens its detail in a popover with
Enter, Space or a click; Escape closes it and the focus returns to the cell. At a narrow width
the grid scrolls in its own box.

Services in lines, sites in columns, and the health of each pair.

```tsx
import { HealthMatrix } from '@sckyzo/cosmos-react';

export const ServicesBySite = () => (
  <HealthMatrix
    ariaLabel="Services by site"
    rowHeader="Service"
    columns={[
      { id: 'par', label: 'Paris' },
      { id: 'lyo', label: 'Lyon' },
    ]}
    rows={[
      { id: 'api', label: 'API', cells: { par: { status: 'OK' }, lyo: { status: 'OK' } } },
      {
        id: 'dns',
        label: 'DNS',
        cells: { par: { status: 'CRIT', message: 'No answer' }, lyo: { status: 'OK' } },
      },
    ]}
    legend
  />
);
```

[Monitoring/Health Matrix in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-matrix--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | `HealthMatrixColumn[]` | **required** | The columns, in the order shown. |
| `rows` | `HealthMatrixRow[]` | **required** | The rows, in the order shown. |
| `variant` | `'dots'`, `'pills'` | `'dots'` | `dots` is the dense variant: one mark per cell, which carries a shape as well as a colour (OK a filled circle, warning a diamond, critical a square, unknown a hollow ring, info a triangle). `pills` writes the status in each cell. Default `dots`. |
| `marks` | `'shapes'`, `'squares'` | `'shapes'` | The marks of `dots` and of the legend. `shapes` (default) gives each status a shape of its own. `squares` draws every status as a square: OK plain, and warning, critical, unknown and info with a sign in it (–, !, ?, i), so a status still reads without its colour. |
| `ariaLabel` | `string` | **required** | Accessible name of the grid. |
| `title` | `ReactNode` | – | A visible title, above the grid. |
| `rowHeader` | `ReactNode` | `labels.rowHeader`\* | The text of the first header cell, above the row names. Default `labels.rowHeader`, "Service"; a cluster says "Rack". |
| `attentionStrip` | `boolean` | `false` | Lists the rows holding a warning or a critical cell in a "Needs attention" strip above the grid, worst first, each with its counts in words. Picking one scrolls its row into view (in the grid's own box when `maxHeight` is set) and moves the focus to its worst cell. The strip scrolls sideways on a phone. Default `false`; no strip when no row has a problem. |
| `stale` | `DateTimeValue` | – | When the last data came in, for a source that has stopped answering. The header says "Stale · 4 minutes ago", the marks turn grey and each cell is named as stale. The statuses stay those of the last data. Default: fresh. |
| `legend` | `boolean` | – | Shows the legend of the shapes. Default: with `dots`, not with `pills`. |
| `maxHeight` | `number \| string` | – | Height past which the grid scrolls vertically, its column headers staying in view. The grid always scrolls sideways in its own box when the columns do not fit. |
| `now` | `Date \| number` | – | Freezes the "checked" texts of the popovers at this moment. For stories and tests. |
| `labels` | `Partial<HealthMatrixLabels>` | – | The texts it writes (the legend, the strip, the names of the cells), over `LabelsProvider`'s `healthMatrix` and the English defaults. The status names are the provider's `healthStatus`. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`HealthMatrixColumn`](#healthmatrixcolumn-type), [`HealthMatrixRow`](#healthmatrixrow-type), [`HealthMatrixLabels`](#healthmatrixlabels-type), [`HealthMatrixCell`](#healthmatrixcell-type), [`DateTimeValue`](data.md#datetimevalue-type).

### HealthMatrixColumn (type)

A column: an environment, a node, a region.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the columns: the key of its cells in each row. |
| `label` | `string` | **required** | The header of the column, and the end of the name of its cells. |

### HealthMatrixRow (type)

A row: a service. A column with no entry in `cells` is a service that does not run there.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the rows. |
| `label` | `string` | **required** | The name of the row: its first cell, and the start of the name of the others. |
| `cells` | `Record<string, HealthMatrixCell \| undefined>` | **required** | The cells of the row, by column `id`. No entry, or `undefined`: an empty cell. |

### HealthMatrixLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rowHeader` | `string` | `'Service'` | The text of the first header cell when the host gives no `rowHeader`. Default `Service`. |
| `legend` | `string` | `'Legend'` | Name of the legend. Default `Legend`. |
| `needsAttention` | `string` | `'Needs attention'` | Heading of the strip of the rows that need attention. Default `Needs attention`. |
| `attentionRows` | `(attention: number, total: number) => string` | `2 of 12 rows` | What the strip says of the rows, from how many need attention. Default `2 of 12 rows`. |
| `cell` | `(row: string, column: string, status: string \| null, stale: boolean) => string` | `API on prod: Critical` | Name of the button of a cell. `status` is the status in full, `null` for a service that does not run there. Default `API on prod: Critical`, `API on prod: no data`, `API on prod: OK, stale`. |
| `cellDetail` | `(row: string, column: string) => string` | `API on prod` | Name of the popover of a cell. Default `API on prod`. |
| `checked` | `(when: ReactNode) => ReactNode` | `Checked 4 minutes ago` | The time in the popover, handed the relative time as a node. Default `Checked 4 minutes ago`. |

### HealthMatrixCell (type)

What one cell of the matrix says: the status of a service in an environment, a node, a region.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `'OK'`, `'WARN'`, `'CRIT'`, `'UNKNOWN'`, `'INFO'` | **required** | The mark of the cell, and the word said with it. |
| `message` | `string` | – | Why the status is what it is, shown in the cell's popover. |
| `latency` | `number` | – | Milliseconds. |
| `checkedAt` | `Date \| number \| string` | – | When the cell was last checked. |
| `detail` | `ReactNode` | – | More for the popover: a link to the checks, an owner, a runbook. |

## HealthSummary

The roll-up of a set of checks, for the top of a status page.

The worst status among `checks` wins (severity order: critical, warning, unknown, info,
OK) and `status` overrides it. It shows the counts per status, when the checks last ran
and, with `refresh`, a refresh button. The headline is a live region: a change of status is
announced.

```tsx
import { HealthSummary } from '@sckyzo/cosmos-react';
```

Used in the example of [`HealthCheckList`](#healthchecklist).

[Monitoring/Health Summary in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-health-summary--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checks` | `HealthCheck[]` | **required** | The checks to roll up: the worst status among them is the summary's. |
| `status` | `'OK'`, `'WARN'`, `'CRIT'`, `'UNKNOWN'`, `'INFO'` | – | Forces the status the summary shows, when the host weighs the checks differently (a warning on a backup job is not an outage). The counts still come from `checks`. |
| `labels` | `Partial<HealthSummaryLabels>` | – | The headline of each status, keyed by status ("All systems operational" for OK, "Degraded performance" for WARN, "Major outage" for CRIT, "Status unknown" for UNKNOWN, "Operational, with notices" for INFO), and the other texts it writes, over `LabelsProvider`'s `healthSummary` and the English defaults. The status names of the counts are the provider's `healthStatus`. |
| `variant` | `'banner'`, `'compact'` | `'banner'` | `banner` is full width and tinted by the status, with the counts as badges. `compact` is one line, for a card or a topbar. Default `banner`. |
| `checkedAt` | `DateTimeValue` | – | When the checks last ran. Default: the most recent `checkedAt` among `checks`. |
| `stale` | `DateTimeValue` | – | When the last data came in, for a source that has stopped answering. The banner takes the neutral surface, its badges turn grey, a "Stale · 4 minutes ago" tag joins it and the headline is read as stale. The status shown stays the last known one. Default: fresh. |
| `refresh` | `RefreshButtonProps` | – | Draws a `RefreshButton` with these props. Without it there is no refresh action. |
| `ariaLabel` | `string` | `labels.group`\* | Accessible name of the group. Default `labels.group`, "System health". It is a group, not a landmark, so several summaries on a page need no distinct name. |
| `now` | `Date \| number` | – | Freezes the "last check" text at this moment. For stories and tests. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`HealthSummaryLabels`](#healthsummarylabels-type), [`HealthCheck`](#healthcheck-type), [`DateTimeValue`](data.md#datetimevalue-type), [`RefreshButton`](actions.md#refreshbutton).

### HealthSummaryLabels (type)

The headline of each status, keyed by status code, and the words around the counts.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `group` | `string` | `'System health'` | Name of the group when the host gives no `ariaLabel`. Default `System health`. |
| `noChecks` | `string` | `'No checks'` | The detail with no check at all. Default `No checks`. |
| `allClear` | `(total: number) => string` | `12 checks, none need attention` | The detail when none needs attention, from the number of checks. Default `12 checks, none need attention`. |
| `needAttention` | `(attention: number, total: number) => string` | `3 of 12 checks need attention` | The detail when some do. Default `3 of 12 checks need attention`. |
| `lastCheck` | `string` | `' last check '` | The words before the relative time of the last check. Default ` last check `, with its spaces. |
| `staleNote` | `string` | `', stale data'` | Read out after the headline when the data is stale. Default `, stale data`. |
| `OK` | `string` | `'All systems operational'` | |
| `WARN` | `string` | `'Degraded performance'` | |
| `CRIT` | `string` | `'Major outage'` | |
| `UNKNOWN` | `string` | `'Status unknown'` | |
| `INFO` | `string` | `'Operational, with notices'` | |

## HeartbeatBar

One mark per check of a monitor, the newest at the end.

It holds as many beats as its width allows and drops the oldest, so a narrow screen still shows
the latest history; give it the width of its container and it adapts. The bar is one tab stop
(the newest beat): the arrow keys, Home and End move between beats, and hovering or focusing a
beat shows its time, status, latency and message. Each beat is named in words (status, time,
latency, message), so no status rests on its colour alone.

```tsx
import { HeartbeatBar } from '@sckyzo/cosmos-react';
```

Used in the example of [`MonitorRow`](#monitorrow).

[Monitoring/Heartbeat Bar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-heartbeat-bar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `beats` | `Beat[]` | **required** | The checks, oldest first: the newest is the last, at the end of the bar. |
| `variant` | `'bars'`, `'blocks'`, `'dots'` | `'bars'` | `bars` (default) are thin rounded bars, `blocks` square cells and `dots` dots. A `down` beat differs by shape as well as colour: a taller bar, a block crossed by a diagonal, a square dot. |
| `size` | `'md'`, `'sm'` | `'md'` | `md` is 32px high (default), `sm` is 24px, the height inside a `MonitorRow`. |
| `ariaLabel` | `string` | – | Accessible name of the bar. Default: what it shows, "Last 60 checks: 54 up, 3 down", written again as the bar is resized. |
| `legend` | `boolean` | `false` | Draws the key of the statuses under the bar. Default `false`. |
| `labels` | `Partial<UptimeLabels>` | – | The texts it writes, over `LabelsProvider`'s `uptime` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`Beat`](#beat-type), [`UptimeLabels`](#uptimelabels-type).

### Beat (type)

One check of a monitor: when it ran and what it found.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `time` | `DateTimeValue` | **required** | When the check ran: a `Date`, a timestamp in milliseconds or an ISO 8601 string. |
| `status` | `'up'`, `'down'`, `'degraded'`, `'maintenance'`, `'pending'` | **required** | What it found: the color and the shape of its mark. |
| `latency` | `number` | – | How long the answer took, in milliseconds. |
| `message` | `string` | – | Why, in the tooltip of the beat: a timeout, an HTTP status. |

### UptimeLabels (type)

The words of `HeartbeatBar`, `UptimeBars`, `UptimeStat` and `MonitorRow`, which share them. The
names of the five beat statuses are keyed by status.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `paused` | `string` | `'Paused'` | `MonitorRow`'s paused state. Default `Paused`. |
| `noData` | `string` | `'No data'` | A period or a day with no figure. Default `No data`. |
| `unknownTime` | `string` | `'Unknown time'` | The time of a beat that has none readable. Default `Unknown time`. |
| `unknownDate` | `string` | `'Unknown date'` | The date of a day that has none readable. Default `Unknown date`. |
| `beatCount` | `(count: number, status: string) => string` | `54 up` | How many beats had a status, in the summary of a bar. `status` is its name. Default `54 up`. |
| `noChecks` | `string` | `'No checks yet'` | What a bar with no beat says. Default `No checks yet`. |
| `lastChecks` | `(count: number, summary: string) => string` | `Last 60 checks: 54 up, 3 down` | The name of a bar, from how many beats it shows and their `summary`. Default `Last 60 checks: 54 up, 3 down`. |
| `legend` | `string` | `'Legend'` | Name of the legends. Default `Legend`. |
| `downBars` | `string` | `'taller bar'` | The shape of a down beat in a `bars` legend. Default `taller bar`. |
| `downBlocks` | `string` | `'crossed block'` | The shape of a down beat in a `blocks` legend. Default `crossed block`. |
| `downDots` | `string` | `'square dot'` | The shape of a down beat in a `dots` legend. Default `square dot`. |
| `downLegend` | `(name: string, shape: string) => string` | `Down (taller bar)` | The down entry of a legend, from its name and its shape. Default `Down (taller bar)`. |
| `noIncident` | `string` | `'no incident'` | A day with no incident. Default `no incident`. |
| `incidents` | `(count: number) => string` | `1 incident` | A day with incidents. Default `1 incident`, `3 incidents`. |
| `uptimeOf` | `(uptime: string) => string` | `99.95% uptime` | An uptime in words, from the figure. Default `99.95% uptime`. |
| `noDays` | `string` | `'No daily uptime'` | Name of a strip of days with none. Default `No daily uptime`. |
| `dailyUptime` | `(count: number) => string` | `Daily uptime over 90 days` | Name of a strip of days, from how many it shows. Default `Daily uptime over 90 days`. |
| `daysAgo` | `(count: number) => string` | `90 days ago` | The oldest end of a strip, from how many days it shows. Default `90 days ago`. |
| `today` | `string` | `'Today'` | The newest end of a strip. Default `Today`. |
| `limitAndUp` | `(limit: string) => string` | `99.9% and up` | The legend of the best level, from the limit. Default `99.9% and up`. |
| `limitRange` | `(from: string, to: string) => string` | `99% to 99.9%` | The legend of the middle level. Default `99% to 99.9%`. |
| `limitBelow` | `(limit: string) => string` | `Below 99%` | The legend of the worst level. Default `Below 99%`. |
| `noDowntime` | `string` | `'No downtime'` | A period with no downtime. Default `No downtime`. |
| `seconds` | `(seconds: number) => string` | `42 s` | A downtime in seconds. Default `42 s`. |
| `minutes` | `(minutes: number) => string` | `39 min` | A downtime in minutes. Default `39 min`. |
| `hours` | `(hours: number, minutes: number) => string` | `2 h` | A downtime in hours, with the minutes left when there are some. Default `2 h`, `2 h 5 min`. |
| `days` | `(days: number, hours: number) => string` | `3 d` | A downtime in days, with the hours left when there are some. Default `3 d`, `3 d 4 h`. |
| `downFor` | `(duration: string) => string` | `39 min down` | The downtime of a card, from the duration. Default `39 min down`. |
| `expired` | `string` | `'Expired'` | A certificate that has expired. Default `Expired`. |
| `expiresToday` | `string` | `'Expires today'` | A certificate that expires today. Default `Expires today`. |
| `daysLeft` | `(days: number) => string` | `12 days left` | A certificate with days left. Default `12 days left`, `1 day left`. |
| `uptimeGroup` | `string` | `'Uptime'` | Name of the `row` of `UptimeStat` when the host gives no `ariaLabel`. Default `Uptime`. |
| `uptimeCard` | `(period: string) => string` | `Uptime, 30 days` | The label of the `card` of `UptimeStat`, from the name of the period. Default `Uptime, 30 days`. |
| `dailyUptimeCard` | `(period: string) => string` | `Daily uptime, 30 days` | Name of the days of the `card`, from the period, `period` when there is none. Default `Daily uptime, 30 days`. |
| `period` | `string` | `'period'` | The word for a period that has no label. Default `period`. |
| `avgResponse` | `string` | `'Avg. response'` | The label of the response time. Default `Avg. response`. |
| `certificate` | `string` | `'Certificate'` | The label of the certificate. Default `Certificate`. |
| `warning` | `string` | `'Warning'` | Name of the icon of a certificate close to its expiry. Default `Warning`. |
| `staleState` | `(state: string) => string` | `Down, stale` | The state of `MonitorRow` as the chip names it when its data is stale, from the state. Default `Down, stale`. |
| `uptime24h` | `string` | `'24 h uptime'` | The label of the 24 h uptime of a `MonitorRow` card. Default `24 h uptime`. |
| `latency` | `string` | `'Latency'` | The label of the latency of a `MonitorRow` card. Default `Latency`. |
| `noResponseTime` | `string` | `'No response time'` | Read out where a `MonitorRow` has no response time. Default `No response time`. |
| `recentChecks` | `(name: string) => string` | `API: recent checks` | Name of the beats of a `MonitorRow`, from its name. Default `API: recent checks`. |
| `pending` | `string` | `'Pending'` | |
| `up` | `string` | `'Up'` | |
| `down` | `string` | `'Down'` | |
| `degraded` | `string` | `'Degraded'` | |
| `maintenance` | `string` | `'Maintenance'` | |

## JobLog

The output of a CI job or a build: collapsible steps, each with its status and
duration, its lines numbered from 1 and drawn with their ANSI colours as theme colours. Failed
and running steps start open. The header of an open step sticks to the top while its lines
scroll, and a long step is windowed, so tens of thousands of lines stay smooth.

It is read differently from a live tail (`LogViewer`): a line number is a link, `currentLine`
marks one line and scrolls to it, and the toolbar searches across all the steps, shows
timestamps (the time of day, or the time since the step started), wraps lines, expands or
collapses every step and downloads the log as plain text. While a step runs the log follows the
end, pauses when the reader scrolls up, and has a "Jump to latest" button.

The host owns the data and the clock: it passes `steps`, their durations and the new lines as
they come. A line is text, never HTML: the ANSI colour codes are read into styled spans, and
every other escape sequence is dropped.

The log of a job by step, as a CI shows it, with the step that failed open. The durations are in milliseconds.

```tsx
import { JobLog } from '@sckyzo/cosmos-react';

export const DeployLog = () => (
  <JobLog
    title="Deploy"
    status="failed"
    duration={94_000}
    steps={[
      { id: 'build', name: 'Build', status: 'passed', duration: 62_000, lines: ['Built in 62 s'] },
      {
        id: 'push',
        name: 'Push the image',
        status: 'failed',
        duration: 32_000,
        lines: ['Pushing acme/agent:2.4', 'Error: no space left on device'],
      },
    ]}
  />
);
```

[Monitoring/JobLog in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-joblog--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `readonly JobLogStep[]` | **required** | The steps of the job, in order. Each `id` is unique and stays the same from one render to the next. |
| `aria-label` | `string` | – | Accessible name of the log. Default: the `title`, else `Job log`. |
| `aria-labelledby` | `string` | – | Id of an element that names the log, instead of `aria-label`. |
| `title` | `ReactNode` | – | Heading of the log: the job's name. The header is drawn when any of `title`, `status`, `meta` or `duration` is given. |
| `status` | `'queued'`, `'running'`, `'passed'`, `'failed'`, `'skipped'` | – | The status of the job as a whole. |
| `meta` | `ReactNode` | – | What goes with the title: a branch and a commit, a trigger. Drawn in monospace. |
| `duration` | `number` | – | How long the job took, in milliseconds. The host measures it. |
| `tone` | `'terminal'`, `'surface'` | `'terminal'` | `terminal` (default) is a dark panel in every theme, as a console is. `surface` follows the theme: for a card on a page. |
| `controls` | `readonly JobLogControl[]` | `['search', 'timestamps', 'wrap', 'expand', 'download']` | The controls of the toolbar to draw. Default all of them; an empty list leaves the toolbar out. |
| `expandedSteps` | `readonly string[]` | – | Ids of the open steps, when controlled. |
| `defaultExpandedSteps` | `readonly string[]` | – | Ids of the steps open at first, when uncontrolled. Default: the failed and the running steps. A step that starts running later opens, as the reader would open it. |
| `onExpandedStepsChange` | `(ids: readonly string[]) => void` | – | Called with the ids to move to when a step is opened or closed. |
| `currentLine` | `JobLogLineRef \| null` | – | The line in focus, when controlled: its step opens, it scrolls into view and is marked (`aria-current`). `null` is none. A line is a step id and a number counted from 1 in that step. |
| `defaultCurrentLine` | `JobLogLineRef \| null` | `null` | The line in focus at first, when uncontrolled. None by default. |
| `onCurrentLineChange` | `(line: JobLogLineRef) => void` | – | Called with the line to move to when a line number is clicked. The log never reads or writes `location`: a host that syncs it with the URL hash does it here (see `parseJobLogHash`). A click with a modifier key is the browser's own, so "open in a new tab" works. |
| `idPrefix` | `string` | `''` | Put in front of the ids of the line links (`#<prefix><step id>-L<n>`), to tell two logs on a page apart. |
| `timestamps` | `boolean` | `false`\* | Show the timestamps column, when controlled. Default off. |
| `defaultTimestamps` | `boolean` | `false` | Initial `timestamps` while uncontrolled. Default `false`. |
| `onTimestampsChange` | `(timestamps: boolean) => void` | – | Called with the state to move to. |
| `timestampFormat` | `'clock'`, `'elapsed'` | `'clock'` | What the timestamps column says: the time of day of each line (`clock`, default), or the time since its step started (`elapsed`, `+0:04.2`). |
| `wrap` | `boolean` | `false`\* | Wrap the long lines, when controlled. Default off: each line stays on one line and the lines of a step scroll sideways. Wrapped lines have no fixed height, so all of them are drawn, not windowed: keep a step to a few thousand lines, or leave `wrap` off. |
| `defaultWrap` | `boolean` | `false` | Initial `wrap` while uncontrolled. Default `false`. |
| `onWrapChange` | `(wrap: boolean) => void` | – | Called with the state to move to. |
| `search` | `string` | – | The text to find in the lines, highlighted, case-insensitive: the search of the toolbar, when controlled. |
| `defaultSearch` | `string` | `''` | Initial search while uncontrolled. Default empty. |
| `onSearchChange` | `(search: string) => void` | – | Called with the text typed. |
| `follow` | `boolean` | – | Stay at the end while a step is running (`true`). Scrolling away from the end pauses it, and scrolling back to it, or "Jump to latest", resumes it. Controlled; defaults to `defaultFollow`. |
| `defaultFollow` | `boolean` | `true` | Initial `follow` while uncontrolled. Default `true`. |
| `onFollowChange` | `(follow: boolean) => void` | – | Called with the state to move to. |
| `fileName` | `string` | `'job-log.txt'` | Name of the downloaded file. Default `job-log.txt`. |
| `locale` | `string` | – | BCP 47 tag for the clock times (`fr-FR`). Default: the browser's language. |
| `timeZone` | `string` | – | IANA zone for the clock times (`Asia/Tokyo`). Default: the browser's zone. |
| `height` | `number \| string` | `'32rem'` | The height of the log: a CSS length, or a number of px. Default `32rem`. |
| `labels` | `Partial<JobLogLabels>` | – | The texts it and its parts write, over `LabelsProvider`'s `jobLog` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLDivElement>` | – | Ref to the scrolling element. |

Types: [`JobLogStep`](#joblogstep-type), [`JobLogControl`](#joblogcontrol-type), [`JobLogLineRef`](#jobloglineref-type), [`JobLogLabels`](#jobloglabels-type), [`JobLogLine`](#joblogline-type).

### JobLogStep (type)

One step of a job, as a CI tool shows it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable and unique among the steps: it keys the step and builds the links of its lines. |
| `name` | `string` | **required** | The name of the step. Text, never HTML. |
| `status` | `'queued'`, `'running'`, `'passed'`, `'failed'`, `'skipped'` | **required** | Where the step stands: the icon before its name, which a screen reader reads as a word. |
| `duration` | `number` | – | How long the step took, in milliseconds. The host measures it, and updates it while the step runs. |
| `startedAt` | `DateTimeValue` | – | When the step started: the origin of the `elapsed` timestamps. Defaults to the first timestamp of the step. |
| `lines` | `readonly (string \| JobLogLine)[]` | **required** | The output of the step, oldest first: a string is a line without a timestamp. |

### JobLogControl (type)

The controls of the toolbar the host can leave out.

```ts
type JobLogControl = 'search' | 'timestamps' | 'wrap' | 'expand' | 'download';
```

### JobLogLineRef (type)

A line of a step.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `step` | `string` | **required** | The `id` of the step. |
| `line` | `number` | **required** | The number of the line, counted from 1 in each step. |

### JobLogLabels (type)

The words of `JobLog`. The name of each status is keyed by status (`failed`: `Failed`), and read
out, shown and written in the downloaded text.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `log` | `string` | `'Job log'` | Name of the log when the host gives no `aria-label` and no `title`. Default `Job log`. |
| `line` | `(number: number) => string` | `Line 12` | Name of the link of a line, from its number. Default `Line 12`. |
| `output` | `(name: string) => string` | `Build output` | Name of the lines of a step, from its name. Default `Build output`. |
| `emptyQueued` | `string` | `'Not started.'` | What an open step with no line says while it is queued. Default `Not started.` |
| `emptyRunning` | `string` | `'No output yet.'` | While it runs. Default `No output yet.` |
| `emptyPassed` | `string` | `'No output.'` | When it passed. Default `No output.` |
| `emptyFailed` | `string` | `'No output.'` | When it failed. Default `No output.` |
| `emptySkipped` | `string` | `'Skipped.'` | When it was skipped. Default `Skipped.` |
| `noSteps` | `string` | `'No steps.'` | What a log with no step says. Default `No steps.` |
| `following` | `string` | `'Following the running step'` | The footer while a running step is followed. Default `Following the running step`. |
| `paused` | `string` | `'Paused'` | The footer once the reader scrolled away. Default `Paused`. |
| `pause` | `string` | `'Pause'` | The button that pauses the follow. Default `Pause`. |
| `jumpToLatest` | `string` | `'Jump to latest'` | The button that resumes it. Default `Jump to latest`. |
| `jumpToLatestNew` | `(count: string) => string` | `Jump to latest (12 new)` | The same with the lines that came meanwhile, `count` as the log writes it. Default `Jump to latest (12 new)`. |
| `controls` | `string` | `'Log controls'` | Name of the toolbar. Default `Log controls`. |
| `search` | `string` | `'Search the log'` | Name and placeholder of the search field. Default `Search the log`. |
| `noMatches` | `string` | `'No matches'` | Said when nothing matches. Default `No matches`. |
| `previousMatch` | `string` | `'Previous match'` | Name of the previous match button. Default `Previous match`. |
| `nextMatch` | `string` | `'Next match'` | Name of the next match button. Default `Next match`. |
| `timestamps` | `string` | `'Timestamps'` | The timestamps toggle. Default `Timestamps`. |
| `wrapLines` | `string` | `'Wrap lines'` | The wrap toggle. Default `Wrap lines`. |
| `collapseAll` | `string` | `'Collapse all steps'` | The button that collapses every step. Default `Collapse all steps`. |
| `expandAll` | `string` | `'Expand all steps'` | The button that expands every step. Default `Expand all steps`. |
| `download` | `string` | `'Download the log'` | The download button. Default `Download the log`. |
| `moreOptions` | `string` | `'More options'` | Name of the button of the narrow bar's menu. Default `More options`. |
| `logOptions` | `string` | `'Log options'` | Name of that menu. Default `Log options`. |
| `running` | `string` | `'Running'` | |
| `failed` | `string` | `'Failed'` | |
| `queued` | `string` | `'Queued'` | |
| `passed` | `string` | `'Passed'` | |
| `skipped` | `string` | `'Skipped'` | |

### JobLogLine (type)

One line of a step: its text, and when it was written.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | **required** | The raw text of the line. ANSI colours are drawn as theme colours; markup stays text. |
| `timestamp` | `DateTimeValue` | – | A `Date`, a timestamp in milliseconds or an ISO 8601 string. Shown in the timestamps column. |

## LogEntryDetail

One log record in full, for a drawer or a side panel: its level, time, source
and message, the fields as key / value pairs with a copy button (and "filter on" / "exclude"
buttons when the host handles them), the stack trace, the raw JSON, and the lines around it on
demand. Everything is text, never HTML.

One log line in full: its fields, its stack and the lines around it. Each field has buttons that copy it or filter the log on it.

```tsx
import { LogEntryDetail, LogLevelBadge, type LogLine } from '@sckyzo/cosmos-react';

const LINE: LogLine = {
  id: 2,
  time: '2027-01-01T10:32:07Z',
  level: 'error',
  source: 'scheduler',
  message: 'Job 4821 was killed',
  fields: { job: 4821, node: 'node-a02', reason: 'out of memory' },
};

export function LogEntry({ filter }: { filter?: (field: string, value: unknown) => void }) {
  return (
    <div className="space-y-3">
      <LogLevelBadge level="error" />
      <LogEntryDetail
        line={LINE}
        context={{
          before: [{ id: 1, time: '2027-01-01T10:32:05Z', message: 'Memory at 99%' }],
          after: [{ id: 3, time: '2027-01-01T10:32:09Z', message: 'Job 4822 started' }],
        }}
        onFilterValue={filter}
      />
    </div>
  );
}
```

[Monitoring/Log Entry Detail in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-entry-detail--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `line` | `LogLine` | **required** | The record to show in full. |
| `context` | `LogEntryContext` | – | The lines around the entry, for "Show context". Passed up front, the button only shows them; left out, pressing it calls `onShowContext` and the host passes them once it has them. |
| `onShowContext` | `(line: LogLine) => void` | – | Called when "Show context" is pressed and there is no `context` yet: fetch the lines around `line`. The button is there when this or `context` is given. |
| `onCopyField` | `(field: string, value: unknown) => void` | – | Called after a field value is copied. Every field has a copy button. |
| `onFilterValue` | `(field: string, value: unknown) => void` | – | Adds a "Filter on this value" button to every field, called with the field and its value. |
| `onExcludeValue` | `(field: string, value: unknown) => void` | – | Adds an "Exclude this value" button to every field, called with the field and its value. |
| `locale` | `string` | – | BCP 47 tag for the time. Default: the browser's language. |
| `timeZone` | `string` | – | IANA zone for the time. Default: the browser's zone. |
| `showZone` | `boolean` | `false` | Adds the zone's short name ("UTC", "GMT+9") after the time, here and in the lines of the context, as on `DateTime`. Default `false`. |
| `labels` | `Partial<LogViewerLabels>` | – | The texts it writes, over `LabelsProvider`'s `logViewer` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`LogLine`](#logline-type), [`LogEntryContext`](#logentrycontext-type), [`LogViewerLabels`](#logviewerlabels-type), [`LogLineId`](#loglineid-type), [`LogLevel`](#loglevel-type).

### LogLine (type)

One record of a log. The host owns the data: it fetches, streams and trims the lines, the
components draw what they are given.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `LogLineId` | **required** | Stable and unique in the buffer: it keys the row, and tells which lines are new. |
| `time` | `DateTimeValue` | **required** | A `Date`, a timestamp in milliseconds or an ISO 8601 string. Shown with milliseconds. |
| `level` | `LogLevel \| (string & {})` | – | `trace`, `debug`, `info`, `warn`, `error` or `fatal`, in any case. Missing or anything else (`warning`, `notice`…) draws as `unknown`. |
| `source` | `string` | – | The logger or the service that wrote the line. |
| `message` | `string` | **required** | The text of the line. Drawn as text, never as HTML. |
| `fields` | `Record<string, unknown>` | – | Structured data of the record (a request id, a duration…). Shown when the row is expanded. |
| `stack` | `string` | – | A stack trace, shown when the row is expanded. |

### LogEntryContext (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `before` | `readonly LogLine[]` | **required** | The lines just before the entry, oldest first. |
| `after` | `readonly LogLine[]` | **required** | The lines just after it, oldest first. |

### LogViewerLabels (type)

The words of `LogViewer`, `LogToolbar`, `LogEntryDetail` and `LogLevelBadge`, which share them.
The text of each level's badge is keyed by level (`warn`: `WARN`); the toolbar names a level
button after it, in lower case with a capital.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `log` | `string` | `'Log'` | Name of the log when the host gives no `aria-label`. Default `Log`. |
| `noLines` | `string` | `'No log lines.'` | What is said when no line is left to draw, when the host gives no `emptyMessage`. Default `No log lines.` |
| `showDetails` | `string` | `'Show details'` | Name of the button that opens a line's details. Default `Show details`. |
| `hideDetails` | `string` | `'Hide details'` | Name of the button that closes them. Default `Hide details`. |
| `detailsOfLine` | `(line: string) => string` | `Details of line 12` | Name of the details of a line, from its number or id. Default `Details of line 12`. |
| `openDetails` | `string` | `'Open details'` | The button of an expanded line that opens the full record. Default `Open details`. |
| `jumpToLatest` | `string` | `'Jump to latest'` | The button that goes back to the newest lines. Default `Jump to latest`. |
| `jumpToLatestNew` | `(count: string) => string` | `Jump to latest (12 new)` | The same with the lines that came meanwhile, `count` as the viewer's locale writes it. Default `Jump to latest (12 new)`. |
| `moreErrors` | `(count: number) => string` | `And 2 more.` | The end of the error announcement, when more errors than it names came in. Default `And 2 more.` |
| `controls` | `string` | `'Log controls'` | Name of the toolbar. Default `Log controls`. |
| `live` | `string` | `'Live'` | The text of the live state. Default `Live`. |
| `paused` | `string` | `'Paused'` | The text of the paused state. Default `Paused`. |
| `pauseStream` | `string` | `'Live, pause the stream'` | Name of the button while live. Default `Live, pause the stream`. |
| `resumeStream` | `string` | `'Paused, resume the stream'` | Name of the button while paused. Default `Paused, resume the stream`. |
| `levels` | `string` | `'Levels'` | Name of the level buttons. Default `Levels`. |
| `regularExpression` | `string` | `'Regular expression'` | Name of the regular expression toggle. Default `Regular expression`. |
| `invalidPattern` | `string` | `'Invalid pattern'` | Said when the pattern does not compile. Default `Invalid pattern`. |
| `noMatches` | `string` | `'No matches'` | Said when nothing matches. Default `No matches`. |
| `matchOf` | `(match: string, total: string) => string` | `3 of 12` | The match counter, from the 1-based match and the total, as the locale writes them. Default `3 of 12`. |
| `previousMatch` | `string` | `'Previous match'` | Name of the previous match button. Default `Previous match`. |
| `nextMatch` | `string` | `'Next match'` | Name of the next match button. Default `Next match`. |
| `searchLogs` | `string` | `'Search logs'` | Name of the search field. Default `Search logs`. |
| `searchPlaceholder` | `string` | `'Search…'` | Placeholder of the search field. Default `Search…`. |
| `sources` | `string` | `'Sources'` | Label of the source filter. Default `Sources`. |
| `allSources` | `string` | `'All sources'` | Placeholder of the source filter. Default `All sources`. |
| `noSource` | `string` | `'No such source.'` | Said when the source filter finds no source. Default `No such source.` |
| `wrapLines` | `string` | `'Wrap lines'` | The wrap toggle. Default `Wrap lines`. |
| `newestFirst` | `string` | `'Newest first'` | The order toggle. Default `Newest first`. |
| `download` | `string` | `'Download'` | The download button. Default `Download`. |
| `clear` | `string` | `'Clear'` | The clear button. Default `Clear`. |
| `filters` | `string` | `'Filters'` | The button of the narrow bar's filters. Default `Filters`. |
| `filtersActive` | `(count: number) => string` | `Filters, 2 active` | Its name when some filters are active, from how many. Default `Filters, 2 active`. |
| `logFilters` | `string` | `'Log filters'` | Name of the panel of the narrow bar's filters. Default `Log filters`. |
| `view` | `string` | `'View'` | Heading of the view options in that panel. Default `View`. |
| `regex` | `string` | `'Regex'` | The regular expression toggle in that panel. Default `Regex`. |
| `fields` | `string` | `'Fields'` | Heading of the fields of an entry. Default `Fields`. |
| `copyField` | `(field: string) => string` | `Copy host` | Name of the copy button of a field, from its name. Default `Copy host`. |
| `filterField` | `(field: string) => string` | `Filter on host` | Name of the "filter on" button of a field. Default `Filter on host`. |
| `filterValue` | `string` | `'Filter on this value'` | Its tooltip. Default `Filter on this value`. |
| `excludeField` | `(field: string) => string` | `Exclude host` | Name of the "exclude" button of a field. Default `Exclude host`. |
| `excludeValue` | `string` | `'Exclude this value'` | Its tooltip. Default `Exclude this value`. |
| `stackTrace` | `string` | `'Stack trace'` | Heading of the stack trace. Default `Stack trace`. |
| `context` | `string` | `'Context'` | Heading of the context. Default `Context`. |
| `showContext` | `string` | `'Show context'` | The button that shows the lines around the entry. Default `Show context`. |
| `hideContext` | `string` | `'Hide context'` | The button that hides them. Default `Hide context`. |
| `linesAround` | `(id: string) => string` | `Lines around 42` | Name of the lines around an entry, from its id. Default `Lines around 42`. |
| `rawRecord` | `string` | `'Raw record'` | Heading of the raw record. Default `Raw record`. |
| `info` | `string` | `'INFO'` | |
| `error` | `string` | `'ERROR'` | |
| `warn` | `string` | `'WARN'` | |
| `trace` | `string` | `'TRACE'` | |
| `debug` | `string` | `'DEBUG'` | |
| `fatal` | `string` | `'FATAL'` | |
| `unknown` | `string` | `'UNKNOWN'` | |

### LogLineId (type)

The id of a line: stable and unique in the buffer.

```ts
type LogLineId = string | number;
```

### LogLevel (type)

The severities a log line can carry, from the least to the most severe.

```ts
type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';
```

## LogLevelBadge

The level of a log line as a short label in its colour (`ERROR`, `WARN`…). The
word carries the level, the colour only backs it. Use it in a table cell, a detail panel or a
card; `LogViewer` draws it in every row. On the `surface` tone it is a `Badge`, a pill like
`StatusBadge`; on the `terminal` tone it keeps the monospace face of the panel.

```tsx
import { LogLevelBadge } from '@sckyzo/cosmos-react';
```

Used in the example of [`LogEntryDetail`](#logentrydetail).

[Monitoring/Log Level Badge in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-level-badge--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `level` | `string` | – | The level of the line, in any case: `trace`, `debug`, `info`, `warn`, `error` or `fatal`. Missing, or anything else, draws as `unknown`. |
| `tone` | `'terminal'`, `'surface'` | `'surface'` | The ground it sits on. `surface` (default) follows the theme, for a table or a card; `terminal` is for the dark panel of a `LogViewer`, dark in every theme. |
| `labels` | `Partial<LogViewerLabels>` | – | The text of the levels (`labels.warn`), over `LabelsProvider`'s `logViewer` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`LogViewerLabels`](#logviewerlabels-type).

## LogToolbar

The controls above a `LogViewer`, each there only when its props are given: Live /
Paused, level toggles with their counts, search with previous / next and an optional regular
expression, a source filter, wrap, order, download and clear. It holds none of the log: the host
passes the same filters to the toolbar and the viewer.

From `sm` up it is one bar. Below, Live / Paused and the search stay in the bar, and the levels,
the sources and the view options move into a "Filters" popover whose button counts the active
filters (levels narrowed, sources chosen). It sits in a page header, a card header, or on its own.

```tsx
import { LogToolbar } from '@sckyzo/cosmos-react';
```

Used in the example of [`LogViewer`](#logviewer).

[Monitoring/Log Toolbar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-toolbar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `aria-label` | `string` | `Log controls`\* | Accessible name of the group of controls. Default `Log controls`. |
| `live` | `boolean` | – | The stream is running. Controlled; the toolbar has the Live / Paused button when `onLiveChange` is given. |
| `defaultLive` | `boolean` | `true` | Initial `live` while uncontrolled. Default `true`. |
| `onLiveChange` | `(live: boolean) => void` | – | Called with the state to move to. Wire it to the viewer's `follow` to have the pause on scroll shown in the bar, or to your own switch that stops feeding the stream. |
| `levels` | `readonly LogLevelKey[]` | – | The levels to offer as toggles, in the order to show them. No level toggles when omitted. |
| `levelCounts` | `Partial<Record<LogLevelKey, number>>` | – | The number of lines per level, shown in the toggle. Count them with `countLogLevels`. |
| `activeLevels` | `readonly LogLevelKey[]` | – | The levels that are on, when controlled. Default: all of `levels`. |
| `defaultActiveLevels` | `readonly LogLevelKey[]` | – | The levels on at first, when uncontrolled. Default: all of `levels`. |
| `onActiveLevelsChange` | `(levels: readonly LogLevelKey[]) => void` | – | Called with the levels to move to (in the order of `levels`). |
| `search` | `string` | – | The search text, when controlled. The search field is there when `onSearchChange` is given. |
| `defaultSearch` | `string` | `''` | Initial search text while uncontrolled. Default empty. |
| `onSearchChange` | `(search: string) => void` | – | Called with the text typed. Reset the viewer's `activeMatch` to 0 here. |
| `searchRegex` | `boolean` | – | Read the search as a regular expression, when controlled. The toggle is there when `onSearchRegexChange` is given. |
| `defaultSearchRegex` | `boolean` | `false` | Initial `searchRegex` while uncontrolled. Default `false`. |
| `onSearchRegexChange` | `(regex: boolean) => void` | – | Called with the state to move to. |
| `matchCount` | `number` | – | How many lines match (the viewer's `onMatchCountChange`): shown as "2 of 3", and enables previous / next. |
| `activeMatch` | `number` | `0` | The active match, counted from 0. |
| `onActiveMatchChange` | `(index: number) => void` | – | Called with the match to go to, wrapping around the ends, when previous or next is pressed (also Enter and Shift+Enter in the field). Previous and next are there when it is given. |
| `sources` | `readonly string[]` | – | The sources to offer in the filter, which is there when this is given. |
| `activeSources` | `readonly string[]` | – | The sources that are on, when controlled. Empty means all of them. |
| `defaultActiveSources` | `readonly string[]` | `[]` | The sources on at first, when uncontrolled. Default none: all of them. |
| `onActiveSourcesChange` | `(sources: readonly string[]) => void` | – | Called with the sources to move to. |
| `wrap` | `boolean` | – | Wrap the long lines, when controlled. The toggle is there when `onWrapChange` is given. |
| `defaultWrap` | `boolean` | `false` | Initial `wrap` while uncontrolled. Default `false`. |
| `onWrapChange` | `(wrap: boolean) => void` | – | Called with the state to move to. |
| `order` | `'newest-last'`, `'newest-first'` | – | Newest line first or last, when controlled. The toggle is there when `onOrderChange` is given. |
| `defaultOrder` | `'newest-last'`, `'newest-first'` | `'newest-last'` | Initial `order` while uncontrolled. Default `newest-last`. |
| `onOrderChange` | `(order: LogOrder) => void` | – | Called with the order to move to. |
| `onDownload` | `() => void` | – | The download button is there when this is given. The host builds the file from its buffer. |
| `onClear` | `() => void` | – | The clear button is there when this is given. |
| `locale` | `string` | `'en-US'` | BCP 47 tag for the counts. Default `en-US`: the numbers do not change between server and browser. |
| `labels` | `Partial<LogViewerLabels>` | – | The texts it writes, over `LabelsProvider`'s `logViewer` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`LogLevelKey`](#loglevelkey-type), [`LogOrder`](#logorder-type), [`LogViewerLabels`](#logviewerlabels-type).

### LogLevelKey (type)

A level as the components know it: one of `LogLevel`, or `unknown` for anything else.

```ts
type LogLevelKey = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal' | 'unknown';
```

### LogOrder (type)

Which end of the buffer the newest line is at.

```ts
type LogOrder = 'newest-last' | 'newest-first';
```

## LogViewer

The live tail of a log: one monospace row per record, with its time, level, source
and message. It stays at the end while lines arrive and pauses when the reader scrolls away,
with a "Jump to latest" button that counts what came meanwhile. It highlights a search with an
active match, expands a row in place to show its fields and stack trace, and is windowed, so
tens of thousands of lines stay smooth in the default mode (see `wrap` for the limit).

The host owns the data (fetching, streaming, trimming the buffer) and the filters: it passes
`lines` and what to show. Messages, sources, fields and stacks are text, never HTML. The log
does not announce new lines (`aria-live="off"`); `announceErrors` reads the error ones.

A live log with its toolbar: the levels and the search are kept by the app, which gives them to both.

```tsx
import { useState } from 'react';
import { LogToolbar, LogViewer, type LogLevelKey, type LogLine } from '@sckyzo/cosmos-react';

const LINES: LogLine[] = [
  { id: 1, time: '2027-01-01T10:32:05Z', level: 'info', message: 'Job 4821 started' },
  { id: 2, time: '2027-01-01T10:32:07Z', level: 'error', message: 'Job 4821 was killed' },
];

const LEVELS: LogLevelKey[] = ['error', 'warn', 'info'];

export function SchedulerLog() {
  const [live, setLive] = useState(true);
  const [levels, setLevels] = useState<readonly LogLevelKey[]>(LEVELS);
  const [search, setSearch] = useState('');
  return (
    <div>
      <LogToolbar
        live={live}
        onLiveChange={setLive}
        levels={LEVELS}
        activeLevels={levels}
        onActiveLevelsChange={setLevels}
        search={search}
        onSearchChange={setSearch}
      />
      <LogViewer
        lines={LINES}
        follow={live}
        onFollowChange={setLive}
        activeLevels={levels}
        search={search}
      />
    </div>
  );
}
```

[Monitoring/Log Viewer in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-log-viewer--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `lines` | `readonly LogLine[]` | **required** | The lines of the buffer, oldest first, whatever the `order` they are drawn in. The host fetches, streams and trims them; each `id` is unique and stays the same from one render to the next. |
| `aria-label` | `string` | `Log`\* | Accessible name of the log. Default `Log`. Name it, or point `aria-labelledby` at a heading. |
| `aria-labelledby` | `string` | – | Id of an element that names the log, instead of `aria-label`. |
| `tone` | `'terminal'`, `'surface'` | `'terminal'` | `terminal` (default) is a dark panel in every theme, as a console is. `surface` follows the theme: for a card on a dashboard. |
| `density` | `'compact'`, `'comfortable'` | `'compact'` | `compact` (default) is one line per record; `comfortable` puts the message under its details. |
| `wrap` | `boolean` | `false` | Wrap the long lines (`true`), or keep each on one line and scroll sideways (`false`, default). Wrapped lines have no fixed height, so they are all drawn, not windowed: keep the buffer to a few thousand lines, or leave `wrap` off for a larger one. |
| `truncate` | `boolean` | `false` | Cut a message at the end of its row with `…`, instead of scrolling sideways: for an excerpt of a few lines in a card, with `height="auto"`. The whole message stays in the page, for a screen reader and in a `title`; give a keyboard a way to it with `onLineClick`. A `search` match past the cut is counted but not seen. `wrap` wins over it. Default `false`. |
| `order` | `'newest-last'`, `'newest-first'` | `'newest-last'` | Where the newest line sits: last, like a tail (`newest-last`, default), or first. |
| `columns` | `readonly LogColumn[]` | `['time', 'level', 'source']` | The parts of a row to draw, besides the message. Default all of them. |
| `lineNumbers` | `boolean` | `false` | Number the lines, from 1, in the order of `lines` (a trimmed buffer renumbers). Default `false`. |
| `follow` | `boolean` | – | Stay at the end while lines arrive (`true`), at the newest line: the bottom for `newest-last`, the top for `newest-first`. Scrolling away from the end pauses it, and scrolling back to the end, or the "Jump to latest" button, resumes it. Controlled; defaults to `defaultFollow`. |
| `defaultFollow` | `boolean` | `true` | Initial `follow` while uncontrolled. Default `true`. |
| `onFollowChange` | `(follow: boolean) => void` | – | Called with the state to move to when the reader scrolls away from the end or back to it. |
| `activeLevels` | `readonly LogLevelKey[]` | – | The levels to show. Left out, all of them; an empty list shows nothing. Pair it with the toolbar's `activeLevels`. |
| `activeSources` | `readonly string[]` | – | The sources to show. Left out or empty, all of them. Pair it with the toolbar's `activeSources`. |
| `search` | `string` | `''` | The text to find in the messages and sources, highlighted in every line. Case-insensitive. Empty or left out, no search. |
| `searchRegex` | `boolean` | `false` | Read `search` as a regular expression. A pattern that does not compile finds nothing. Default `false`. |
| `activeMatch` | `number` | `0` | Which match is the active one, counted from 0 among the lines that match: it is drawn stronger and scrolled into view when it changes. Held by the host (`LogToolbar` moves it with previous and next, wrapping around); clamped to the matches there are. Default 0. |
| `onMatchCountChange` | `(count: number) => void` | – | Called with the number of lines that match, whenever it changes (also to 0). |
| `expandedIds` | `readonly LogLineId[]` | – | Ids of the expanded lines, when controlled. |
| `defaultExpandedIds` | `readonly LogLineId[]` | `[]` | Ids of the lines expanded at first, when uncontrolled. None by default. |
| `onExpandedIdsChange` | `(ids: readonly LogLineId[]) => void` | – | Called with the ids to move to when a line is expanded or collapsed. |
| `onOpenLine` | `(line: LogLine) => void` | – | Adds an "Open details" button to an expanded line, called with it: open a `LogEntryDetail` in a drawer or a side panel. |
| `onLineClick` | `(line: LogLine) => void` | – | Makes each line a button (`role="button"`, not a `<button>`, so its text stays selectable): a click, Enter or Space calls this with the line, to open its details or jump to its host. A click that ends a text selection in the line, or reaches into it, does not call it. Copy a clickable line by dragging over its text: a double-click selects a word, and opens the line. The expand toggle stays apart and does not call it. Every drawn line is a tab stop, about forty in a window. |
| `currentId` | `LogLineId` | – | The line to mark as the one in focus (`aria-current`), as in the context of an entry. |
| `announceErrors` | `boolean` | `false` | Announce the error and fatal lines that arrive to screen readers, in a polite live region of their own: up to three, then the count of the rest. Off by default, as is every other line: a stream read aloud line by line cannot be followed. |
| `labels` | `Partial<LogViewerLabels>` | – | The texts it and its parts write, over `LabelsProvider`'s `logViewer` and the English defaults. |
| `locale` | `string` | – | BCP 47 tag for the times (`fr-FR`). Default: the browser's language. |
| `timeZone` | `string` | – | IANA zone for the times (`Asia/Tokyo`). Default: the browser's zone. |
| `showZone` | `boolean` | `false` | Adds the zone's short name ("UTC", "GMT+9") after each time, as on `DateTime`. Default `false`. |
| `height` | `number \| string` | `'24rem'` | The height of the viewer: a CSS length, or a number of px. Default `24rem`. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLDivElement>` | – | Ref to the scrolling element (`role="log"`). |

Types: [`LogColumn`](#logcolumn-type), [`LogLine`](#logline-type), [`LogLevelKey`](#loglevelkey-type), [`LogLineId`](#loglineid-type), [`LogViewerLabels`](#logviewerlabels-type).

### LogColumn (type)

The parts of a row a viewer can hide, besides the message.

```ts
type LogColumn = 'time' | 'level' | 'source';
```

## MonitorRow

One monitor: its state, name and type, its recent checks, its uptime over 24 hours
and its current response time.

`row` is a line of a list (the host draws the list), `card` a tile of a grid. The state is a
chip named in words ("Down"); the beats are a 24px `HeartbeatBar` and keep its keyboard model
and tooltips. A paused monitor says "Paused" where its uptime was.

A monitor on one line: its state, its last checks and its share of time up, from 0 to 1. `HeartbeatBar` draws the checks alone.

```tsx
import { HeartbeatBar, MonitorRow, type Beat } from '@sckyzo/cosmos-react';

const BEATS: Beat[] = Array.from({ length: 30 }, (_, minute) => ({
  id: String(minute),
  time: Date.UTC(2027, 0, 1, 10, minute),
  status: minute === 12 ? 'down' : 'up',
  latency: 40 + (minute % 5) * 6,
}));

export const Monitors = () => (
  <div className="space-y-6">
    <MonitorRow name="Website" type="HTTP" beats={BEATS} uptime={0.992} href="/monitors/site" />
    <HeartbeatBar beats={BEATS} ariaLabel="The last 30 minutes" legend />
  </div>
);
```

[Monitoring/Monitor Row in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-monitor-row--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | The monitor's name. |
| `type` | `string` | – | What it checks: `HTTP`, `TCP`, `DNS`, `ping`, `keyword`… a free string, shown as a tag. |
| `beats` | `Beat[]` | **required** | Its recent checks, oldest first. Drawn as a `HeartbeatBar` of 24px. |
| `status` | `'up'`, `'down'`, `'degraded'`, `'maintenance'`, `'pending'` | – | The monitor's state. Default: the status of the last beat, `pending` without beats. `paused` is set by `paused`, which wins. |
| `paused` | `boolean` | `false` | The monitor is paused: it is not checked. The status turns grey, the uptime reads "Paused" and the row is dimmed. The beats it has stay shown. |
| `uptime` | `number \| null` | – | Uptime over the last 24 hours, 0 to 1. `null` or unset: no data. |
| `latency` | `number` | – | The current response time, in milliseconds. Default: the latency of the last beat. |
| `thresholds` | `Partial<UptimeThresholds>` | – | Overrides the limits that colour the uptime. Default: 99.9 % and up green, 99 % and up amber, below red. |
| `stale` | `DateTimeValue` | – | When the last data came in, for a source that has stopped answering. The state chip, the beats and the uptime turn grey, a "Stale · 4 minutes ago" tag sits under the name and the state is read as stale. The state shown stays the last known one. Default: fresh. |
| `now` | `Date \| number` | – | Freezes the "stale" tag at this moment. For stories and tests. |
| `href` | `string` | – | Makes the name a link, to the monitor's page. |
| `variant` | `'row'`, `'card'` | `'row'` | `row` (default) is one line in a list, the host drawing the list and its separators; it stacks on a narrow screen. `card` is a tile for a grid of monitors. |
| `labels` | `Partial<UptimeLabels>` | – | The texts it writes, over `LabelsProvider`'s `uptime` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`UptimeThresholds`](#uptimethresholds-type), [`Beat`](#beat-type), [`DateTimeValue`](data.md#datetimevalue-type), [`UptimeLabels`](#uptimelabels-type).

### UptimeThresholds (type)

The limits that colour an uptime, as shares from 0 to 1.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `good` | `number` | **required** | The lowest uptime drawn in green. Default `0.999` (99.9%). |
| `warning` | `number` | **required** | The lowest uptime drawn in amber: below it, red. Held to `good` at most. Default `0.99` (99%). |

## NodeGrid

One mark per node, in a grid for each group, with the counts above.

Built for a fleet: the "Node Health" card of a monitoring dashboard, a room of racks, hundreds
of nodes in a glance. A node is a 16px mark, a square unless `marks` gives its status another
shape, 4px from the next; the grid wraps with the width it has and follows the reading
direction. `show="alerting"` draws only the nodes that need a look.

The grid is one tab stop. The arrow keys move across it: left and right in reading order (the
other way round in right to left), up and down by the visual column, which is read from where
the marks are drawn, since the wrapping depends on the width; Home and End go to the first and
last node. Hovering or focusing a node shows a tooltip with its name, its status and its
`detail` (which may stand in for the status, `detailReplacesStatus`); Escape hides it. Each
node is named in words ("node-07, Critical"), so no status rests on its color.

An app with states of its own (maintenance, drained, powered off) declares them in `states`,
each with a label, an intent, a fill (solid, hatched, half, hollow, dashed) and a shape, and a
node names one with `state`: it takes its look and its label ("c017, Maintenance"), while its
`status` still decides the counts and `show`. `markers` adds a dot at the centre of a mark, said
in the name.

The nodes of two racks with their status, one in a state of the app's own (`states`) with its own color and fill. `onNodeSelect` makes each node a button.

```tsx
import { useState } from 'react';
import { NodeGrid, type NodeGridGroup, type NodeGridState } from '@sckyzo/cosmos-react';

const STATES: NodeGridState[] = [
  { id: 'maintenance', label: 'Maintenance', intent: 'violet', fill: 'hatched' },
  { id: 'reserved', label: 'Reserved', intent: 'teal', fill: 'hollow' },
];

const RACKS: NodeGridGroup[] = [
  {
    id: 'a',
    label: 'Rack A',
    nodes: [
      { id: 'a01', status: 'OK' },
      { id: 'a02', status: 'CRIT', detail: 'No answer for 4 min' },
      { id: 'a03', status: 'INFO', state: 'maintenance' },
    ],
  },
  {
    id: 'b',
    label: 'Rack B',
    nodes: [
      { id: 'b01', status: 'WARN', detail: 'Load at 92%' },
      { id: 'b02', status: 'OK', state: 'reserved' },
    ],
  },
];

export function RoomHealth() {
  const [selected, setSelected] = useState<string>();
  return (
    <>
      <NodeGrid
        title="Room 1"
        groups={RACKS}
        states={STATES}
        legend
        onNodeSelect={(node) => setSelected(node.id)}
      />
      {selected && <p>Selected: {selected}</p>}
    </>
  );
}
```

[Monitoring/Node Grid in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-node-grid--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `NodeGridGroup[]` | **required** | The nodes by group, a group being a room, a rack, a cluster. Drawn in the order given. |
| `show` | `'all'`, `'alerting'` | `'all'` | `all` draws every node. `alerting` draws the ones that are not OK, as an operations card does when the healthy ones are only a number; the header still counts them, and a group with nothing to show is left out. Default `all`. |
| `marks` | `Partial<Record<HealthStatus, NodeGridMark>>` | – | The shape of the mark of each status: `square`, `diamond` or `circle`. Every status is a square unless it is listed, so a grid is read by its colors and its names alone until the host picks shapes that tell the statuses apart without them. |
| `states` | `readonly NodeGridState[]` | – | The states of the app's own that the nodes may name with `state` (maintenance, drained, powered off), in the order the legend lists them: a label, an `intent`, a `fill` and a `shape`. A node with a state takes its look and is named by its label ("c017, Maintenance"); its `status` still decides the header counts, `show` and the status legend. |
| `markers` | `readonly NodeGridMarker[]` | – | The markers the nodes may carry with `marker`: a dot at the centre of the mark, on top of its state, said after it in the node's name. Listed after the states in the legend. |
| `title` | `ReactNode` | – | A title at the start of the header. |
| `showCounts` | `boolean` | `true` | The counts at the end of the header: "40 CRIT 19 WARN 77 OK". They come from every node, also the ones `show` leaves out. Critical, warning, unknown and info appear only above 0, OK always. Default `true`. |
| `legend` | `boolean` | `false` | A legend under the groups, each entry with its mark. One entry per status drawn by default. With `states` or `markers`: every state, in its order, then the status of the nodes that have no state, worst first, then every marker, each with how many nodes are in it ("Maintenance 12"), 0 included, counted over every node as the header is. Default `false`. |
| `showGroupCounts` | `boolean` | `false` | After each group's label: how many nodes it holds ("384 nodes", `labels.groupSize`) and, for its nodes that are not OK, how many are in each state, in the legend's order (each status, worst first, for the nodes with no state), each with its mark: "3 Maintenance", "2 CRIT". Counted over the group as given, as the header is, whatever `show` hides. Default `false`. |
| `groupLayout` | `'stack'`, `'wrap'` | `'stack'` | `stack` (default): one group under the other, each across the whole width. `wrap`: a group marked `wide` takes a line of its own, across the whole width; the others share lines at equal widths, as many to a line as their 9rem minimum allows, and wrap their marks inside their share. The arrow keys move as the marks are drawn, into the group beside or below. |
| `card` | `boolean` | `true` | `true` (default) draws the grid on a card of its own. `false` drops the border, the background, the corners and the outer padding, for a grid placed in a card of the host's: the header, the groups, the legend and the tooltip stay, and the marks keep 4px around them for the focus ring. The host's card is expected in the panel color, `--color-bg-panel`, which is the color of the ring that sets a marker off from its mark. |
| `groupLabelCase` | `'upper'`, `'asWritten'` | `'upper'` | `upper` (default): the group labels in capitals, as before. `asWritten`: as the host wrote them, for identifiers such as `fn_compute`. Only the group labels: the status words of the header and of the group lines ("40 CRIT") are the `statusBadge` labels, and the legend writes its words as given. |
| `labels` | `Partial<NodeGridLabels>` | – | The texts it writes (the grid's name, the legend, the empty states, a node's name, a group's size), over `LabelsProvider`'s `nodeGrid` and the English defaults. The status in full ("node-07, Critical") is the provider's `healthStatus`, the word after each count ("40 CRIT") its `statusBadge`. |
| `onNodeSelect` | `(node: NodeGridNode, group: NodeGridGroup) => void` | – | Makes each node a button. Enter, Space or a click calls it with the node and its group. Without it a node is not interactive: hovering or focusing it only shows its tooltip. |
| `emptyMessage` | `ReactNode` | – | What is said when there is nothing to draw. Default "All nodes healthy" with `show="alerting"` and "No nodes" otherwise, or when there is no node at all. |
| `maxHeight` | `number \| string` | – | Height past which the groups scroll inside the card, the header and the legend staying in view. |
| `ariaLabel` | `string` | `labels.grid`\* | Accessible name of the grid. Default `labels.grid`, "Node health". |
| `className` | `string` | – | Classes added to the root element. |

Types: [`NodeGridGroup`](#nodegridgroup-type), [`HealthStatus`](#healthstatus-type), [`NodeGridMark`](#nodegridmark-type), [`NodeGridState`](#nodegridstate-type), [`NodeGridMarker`](#nodegridmarker-type), [`NodeGridLabels`](#nodegridlabels-type), [`NodeGridNode`](#nodegridnode-type).

### NodeGridGroup (type)

A group of nodes with a label above it: a room, a rack, a cluster.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the groups. |
| `label` | `string` | **required** | The heading above the nodes, which names their list. |
| `nodes` | `NodeGridNode[]` | **required** | The nodes, in the order drawn. |
| `wide` | `boolean` | – | With `groupLayout="wrap"`, the group takes a line of its own, across the whole width: the big groups of a fleet, which the small ones should not share a line with. Without it, the group shares its line with the next ones at an equal width. No effect with `stack`. |

### HealthStatus (type)

Health status — used by StatusBadge, HealthDot, and lists.

```ts
type HealthStatus = 'OK' | 'WARN' | 'CRIT' | 'UNKNOWN' | 'INFO';
```

### NodeGridMark (type)

The shape of a mark.

```ts
type NodeGridMark = 'square' | 'diamond' | 'circle';
```

### NodeGridState (type)

A state of the app's own (maintenance, drained, powered off), declared once on the grid and named
by its nodes. It is the whole look of its nodes and the word of their name; their `status` still
decides the counts, `show` and the status legend.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | What the `state` of a node names. |
| `label` | `string` | **required** | Said in a node's name and tooltip, written in the legend and the group counts. |
| `intent` | `'neutral'`, `'info'`, `'success'`, `'warning'`, `'danger'`, `'teal'`, `'violet'`, `'orange'`, `'pink'`, `'indigo'` | **required** | The color of its mark. |
| `fill` | `'solid'`, `'hatched'`, `'half'`, `'hollow'`, `'dashed'` | `'solid'` | Default `solid`. |
| `shape` | `'square'`, `'diamond'`, `'circle'` | `'square'` | Default `square`. `marks` does not apply to a node with a state: the state is its whole look. |

### NodeGridMarker (type)

A dot at the centre of a node's mark, on top of its state: an error under a maintenance.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | What the `marker` of a node names. |
| `label` | `string` | **required** | Said after the state in a node's name: "c017, Maintenance, error under maintenance". |
| `intent` | `'neutral'`, `'info'`, `'success'`, `'warning'`, `'danger'`, `'teal'`, `'violet'`, `'orange'`, `'pink'`, `'indigo'` | **required** | The color of the dot. |

### NodeGridLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `grid` | `string` | `'Node health'` | Name of the grid when the host gives no `ariaLabel`. Default `Node health`. |
| `legend` | `string` | `'Legend'` | Name of the legend. Default `Legend`. |
| `allHealthy` | `string` | `'All nodes healthy'` | What is said when `show="alerting"` leaves no node to draw. Default `All nodes healthy`. |
| `noNodes` | `string` | `'No nodes'` | What is said when there is no node at all. Default `No nodes`. |
| `node` | `(name: string, status: string, marker?: string, nameDetail?: string) => string` | `node-07, Critical` | The name of a node: its label, its state's label or its status in full, its marker's label when it carries one, then its `nameDetail`. Default `node-07, Critical`, `c017, Maintenance, error under maintenance`, `web-01, Critical, last reading 2 h ago`. |
| `groupSize` | `(count: number) => string` | `1 node` | How many nodes a group holds, on its line with `showGroupCounts`. Default `1 node`, `24 nodes`. |

### NodeGridNode (type)

One node: a host, a rack unit, a pod. Drawn as one mark. Its `data-*` attributes go on that mark,
the button with `onNodeSelect`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique in its group. It is what the node is called without a `label`. |
| `status` | `'OK'`, `'WARN'`, `'CRIT'`, `'UNKNOWN'`, `'INFO'` | **required** | Decides the header counts, what `show` draws and the status legend, with or without a `state`. |
| `label` | `string` | – | What the node is called. Default: its `id`. |
| `detail` | `ReactNode` | – | More for the tooltip, under the status: a reason, a metric. Plain text, the tooltip is not interactive. |
| `detailReplacesStatus` | `boolean` | `false` | `true` leaves the status line out of the tooltip, for a `detail` that says the status itself, such as a list of reasons with their marks. The line stays when `detail` draws nothing (`''`, `null`, `false`, `[]`). The node's name says the status all the same. Default `false`. |
| `nameDetail` | `string` | – | More for the node's name, said last: "web-01, Critical, last reading 2 h ago". It is not drawn, so put it in `detail` too, or only a screen reader gets it. |
| `state` | `string` | – | The id of one of the grid's `states`. The node takes its look and is named by its label ("c017, Maintenance"); `status` still decides the counts, `show` and the status legend. |
| `marker` | `string` | – | The id of one of the grid's `markers`: a dot at the centre of the mark, named after the state. |

Also takes `data-*` attributes.

## NodeStateBar

How a set of nodes splits between states, in one horizontal bar: a segment per
state, as long as its share of the nodes, drawn with the look of the state's marks in a
`NodeGrid`. A partition's line in a table, a rack's footer, the head of a card.

The bar is one image for assistive technology, named by its states and their counts in order
(`Idle 6, Mixed 4`). Write the counts next to it when the reader needs the numbers: a segment
has no tooltip.

How many nodes are in each state, as one bar. `StateMark` draws the mark of a state alone, for a legend of yours.

```tsx
import { NodeStateBar, StateMark, type NodeGridState } from '@sckyzo/cosmos-react';

const STATES: NodeGridState[] = [
  { id: 'busy', label: 'Busy', intent: 'info' },
  { id: 'free', label: 'Free', intent: 'success', fill: 'hollow' },
  { id: 'down', label: 'Down', intent: 'danger', fill: 'hatched' },
];

export const PartitionNodes = () => (
  <div className="space-y-4">
    <NodeStateBar states={STATES} counts={{ busy: 96, free: 28, down: 4 }} />
    <ul className="flex gap-4">
      {STATES.map((state) => (
        <li key={state.id} className="flex items-center gap-2">
          <StateMark state={state} /> {state.label}
        </li>
      ))}
    </ul>
  </div>
);
```

[Monitoring/Node State Bar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-node-state-bar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `states` | `readonly NodeGridState[]` | **required** | The states, in the order their segments are drawn: the same list a `NodeGrid` takes, so a segment looks like the marks of its state (colour, stripes, half, hollow, dashed). |
| `counts` | `Readonly<Record<string, number>>` | **required** | How many nodes are in each state, by state id. A state with no count, or zero, is not drawn. |
| `labels` | `Partial<NodeStateBarLabels>` | – | The texts it writes, over `LabelsProvider`'s `nodeStateBar` and the English defaults. |
| `className` | `string` | – | As wide as its parent by default: a `max-w-*` class caps it. |

Types: [`NodeStateBarLabels`](#nodestatebarlabels-type), [`NodeGridState`](#nodegridstate-type).

### NodeStateBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `(label: string, count: number) => string` | `Idle 6` | One state in the bar's name, from its label and its count. Default `Idle 6`. |
| `summary` | `(parts: string[]) => string` | `Idle 6, Mixed 4` | The bar's name, from the states it draws, in their order. Default `Idle 6, Mixed 4`. |
| `empty` | `string` | `'No nodes'` | The bar's name when no state has a node. Default `No nodes`. |

## StateMark

One state of a `NodeGrid` as a small mark: its color, its fill and its shape, as the
grid draws them. For a list, a legend of your own or a table that names the states of a map.

The box is the same for every state, so the texts beside the marks line up. The colors stay in
forced colors, as the grid's do: they are the data.

It is hidden from assistive technology: write the state's label in the text beside it.

```tsx
import { StateMark } from '@sckyzo/cosmos-react';
```

Used in the example of [`NodeStateBar`](#nodestatebar).

[Monitoring/State Mark in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-state-mark--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `state` | `Pick<NodeGridState, 'intent' \| 'fill' \| 'shape'>` | **required** | The state to draw: one a `NodeGrid` declares, as it is, or its look alone (a `MarkStyle`). `solid` and `square` when it names no fill or no shape, as on the grid. |
| `size` | `'sm'`, `'md'`, `'lg'`, `'xl'` | `'md'` | The box the mark is drawn in: `sm` 10px, `md` 12px, `lg` 14px, the icon sizes of a `Badge` of the same name, or `xl` 16px, the size of the grid's own marks. Default `md`. |
| `className` | `string` | – | |

Also takes the other props of `<span>`, except `children` and `aria-hidden`.

Types: [`NodeGridState`](#nodegridstate-type).

## UptimeBars

One bar per day over 30, 60 or 90 days, the block of a public status page.

Each day is coloured by its uptime against the thresholds (green, amber, red), and grey without
data. The captions read "90 days ago" and "Today", and the header gives the uptime of the whole
period. When the width cannot hold every day, the oldest days are dropped, and the caption and
the uptime follow: they always describe what is drawn. The bars are one tab stop (today): the
arrow keys, Home and End move between days, and hovering or focusing a day shows its date, uptime
and incidents. Every day is named in words, and `legend` writes the thresholds.

The share of time up, from 0 to 1: day by day over a month, then over a few periods.

```tsx
import { UptimeBars, UptimeStat, type UptimeDay } from '@sckyzo/cosmos-react';

const DAYS: UptimeDay[] = Array.from({ length: 30 }, (_, day) => ({
  date: new Date(Date.UTC(2026, 11, day + 1)),
  uptime: day === 14 ? 0.974 : 1,
  incidents: day === 14 ? 1 : 0,
}));

export const WebsiteUptime = () => (
  <div className="space-y-6">
    <UptimeBars days={DAYS} period={30} legend />
    <UptimeStat
      variant="card"
      label="Website"
      periods={[
        { label: '24 hours', uptime: 1 },
        { label: '30 days', uptime: 0.9991 },
      ]}
      responseTime={124}
      certificate={{ daysLeft: 48 }}
    />
  </div>
);
```

[Monitoring/Uptime Bars in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-bars--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `days` | `UptimeDay[]` | **required** | One entry per day, oldest first: the last is today. |
| `period` | `30`, `60`, `90` | `90` | How many days to show, the latest ones: 30, 60 or 90 (default). |
| `thresholds` | `Partial<UptimeThresholds>` | – | Overrides the limits that colour a day. Default: 99.9 % and up green, 99 % and up amber, below red. |
| `title` | `ReactNode` | – | Shown at the start of the header, above the bars: the name of the service. |
| `uptime` | `number \| null` | – | The uptime written in the header, 0 to 1. Default: the mean of the days shown that have data. Set it when the host has the exact figure for the period. |
| `legend` | `boolean` | `false` | Draws the key of the thresholds under the bars. Default `false`. |
| `compact` | `boolean` | `false` | The compact form for a card: lower bars, with no header, captions or legend. The days stay named and reachable. |
| `ariaLabel` | `string` | – | Accessible name of the bars. Default: "Daily uptime over N days", from `labels`. |
| `labels` | `Partial<UptimeLabels>` | – | The texts it writes, over `LabelsProvider`'s `uptime` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`UptimeDay`](#uptimeday-type), [`UptimeThresholds`](#uptimethresholds-type), [`UptimeLabels`](#uptimelabels-type).

### UptimeDay (type)

One day of history.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `date` | `DateTimeValue` | **required** | The day: a `Date`, a timestamp or an ISO string. A bare `YYYY-MM-DD` names that calendar day whatever the time zone of the reader. |
| `uptime` | `number \| null` | **required** | A share from 0 to 1 (0.9995 is 99.95%), or `null` for a day with no data: the monitor did not exist yet, or was paused. |
| `incidents` | `number` | – | How many incidents the day had, written in its tooltip. |

## UptimeStat

The uptime figures of a monitor.

`row` lines up the uptime of several periods (24 h, 7 d, 30 d, 1 y: the host names them), each
coloured by the thresholds, then the average response time and the certificate expiry, which
turns to a warning under `certificate.warnBelow` days. `card` is one period's figure and the
downtime it stands for, with the days as compact bars when given.

```tsx
import { UptimeStat } from '@sckyzo/cosmos-react';
```

Used in the example of [`UptimeBars`](#uptimebars).

[Monitoring/Uptime Stat in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/monitoring-uptime-stat--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'row'`, `'card'` | `'row'` | `row` (default) puts the figures side by side, for a monitor's header: the uptime of each period, the average response time and the certificate. `card` is one figure for a dashboard tile: the first of `periods`, and the downtime it stands for. |
| `periods` | `UptimePeriod[]` | **required** | The periods, in the order shown. The `card` shows the first one only. |
| `thresholds` | `Partial<UptimeThresholds>` | – | Overrides the limits that colour an uptime. Default: 99.9 % and up green, 99 % and up amber, below red. |
| `responseTime` | `number` | – | Average response time over the period, in milliseconds. `row` only. |
| `certificate` | `UptimeCertificate` | – | The certificate and its expiry. `row` only. |
| `label` | `ReactNode` | – | What the `card` is about: "API uptime, 30 days". Default: "Uptime, " and the period. |
| `days` | `UptimeDay[]` | – | The days of the `card`, drawn as compact bars under the figure. |
| `ariaLabel` | `string` | `labels.uptimeGroup`\* | Accessible name of the `row`. Default `labels.uptimeGroup`, "Uptime". |
| `labels` | `Partial<UptimeLabels>` | – | The texts it writes, over `LabelsProvider`'s `uptime` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`UptimePeriod`](#uptimeperiod-type), [`UptimeCertificate`](#uptimecertificate-type), [`UptimeThresholds`](#uptimethresholds-type), [`UptimeDay`](#uptimeday-type), [`UptimeLabels`](#uptimelabels-type).

### UptimePeriod (type)

The uptime of one period: "24 hours", "30 days".

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | What the period is called: "24 hours", "7 days", "1 year". |
| `uptime` | `number \| null` | **required** | 0 to 1, or `null` when there is no data for the period. |
| `duration` | `number` | – | How long the period is, in milliseconds. With it the `card` says the downtime the uptime stands for ("39 min down"). |

### UptimeCertificate (type)

The certificate of the monitored host.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `daysLeft` | `number` | **required** | Days until it expires; a negative number is an expired certificate. |
| `warnBelow` | `number` | `14` | Days left under which the figure is a warning. Default 14. It is a warning for fewer days than this, never at it. |
