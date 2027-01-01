# Monitoring: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Monitoring group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../monitoring.md).

## HealthCheckListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `highlighted` | `string` | `'Highlighted'` | Read out next to the status of a check of `highlightedChecks`. Default `Highlighted`. |

## HealthMatrixLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rowHeader` | `string` | `'Service'` | The text of the first header cell when the host gives no `rowHeader`. Default `Service`. |
| `legend` | `string` | `'Legend'` | Name of the legend. Default `Legend`. |
| `needsAttention` | `string` | `'Needs attention'` | Heading of the strip of the rows that need attention. Default `Needs attention`. |
| `attentionRows` | `(attention: number, total: number) => string` | `2 of 12 rows` | What the strip says of the rows, from how many need attention. Default `2 of 12 rows`. |
| `cell` | `(row: string, column: string, status: string \| null, stale: boolean) => string` | `API on prod: Critical` | Name of the button of a cell. `status` is the status in full, `null` for a service that does not run there. Default `API on prod: Critical`, `API on prod: no data`, `API on prod: OK, stale`. |
| `cellDetail` | `(row: string, column: string) => string` | `API on prod` | Name of the popover of a cell. Default `API on prod`. |
| `checked` | `(when: ReactNode) => ReactNode` | `Checked 4 minutes ago` | The time in the popover, handed the relative time as a node. Default `Checked 4 minutes ago`. |

## HealthSummaryLabels (type)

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

## UptimeLabels (type)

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

## JobLogLabels (type)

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

## LogViewerLabels (type)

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

## NodeGridLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `grid` | `string` | `'Node health'` | Name of the grid when the host gives no `ariaLabel`. Default `Node health`. |
| `legend` | `string` | `'Legend'` | Name of the legend. Default `Legend`. |
| `allHealthy` | `string` | `'All nodes healthy'` | What is said when `show="alerting"` leaves no node to draw. Default `All nodes healthy`. |
| `noNodes` | `string` | `'No nodes'` | What is said when there is no node at all. Default `No nodes`. |
| `node` | `(name: string, status: string, marker?: string, nameDetail?: string) => string` | `node-07, Critical` | The name of a node: its label, its state's label or its status in full, its marker's label when it carries one, then its `nameDetail`. Default `node-07, Critical`, `c017, Maintenance, error under maintenance`, `web-01, Critical, last reading 2 h ago`. |
| `groupSize` | `(count: number) => string` | `1 node` | How many nodes a group holds, on its line with `showGroupCounts`. Default `1 node`, `24 nodes`. |

## NodeStateBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `(label: string, count: number) => string` | `Idle 6` | One state in the bar's name, from its label and its count. Default `Idle 6`. |
| `summary` | `(parts: string[]) => string` | `Idle 6, Mixed 4` | The bar's name, from the states it draws, in their order. Default `Idle 6, Mixed 4`. |
| `empty` | `string` | `'No nodes'` | The bar's name when no state has a node. Default `No nodes`. |
