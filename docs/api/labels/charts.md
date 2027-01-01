# Charts: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Charts group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../charts.md).

## CommonChartLabels (type)

The texts every wrapper's frame writes.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No data'` | What a chart with nothing to draw says in place of its plot. Default `No data`; an empty string draws nothing. |
| `loading` | `(name: string) => string` | `${name}, loading` | The name of the skeleton a chart draws while `loading`, from the chart's name. Default `${name}, loading`. |
| `gauge` | `string` | `'Gauge'` | The name of a gauge that has no `label` nor `ariaLabel`. Default `Gauge`. |
| `gaugeName` | `(name: string, value: string) => string` | `${name}: ${value}` | What a gauge is called, from its name and its formatted value. Default `${name}: ${value}`. |
| `cellName` | `(row: string, title: string, value: string) => string` | `${row}, ${title}: ${value}` | What a screen reader reads for a cell of a heatmap or a calendar, from its row (an empty string for none), its column or day, and its formatted value. Default `${row}, ${title}: ${value}`. |
| `referenceLine` | `string` | `'Reference line'` | The row of a reference line with no `name` nor `label`, in the tooltip (`referenceLinesInTooltip`). Default `Reference line`. |

## BarChartLabels (type)

`BarChart`. `series` in the names is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Bar chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Bar chart: ${series}`. |
| `barName` | `(series: string, category: string, value: string) => string` | `${series}, ${category}: ${value}` | The name of a bar, with `onBarSelect`, from its series, its category and its formatted value. Default `${series}, ${category}: ${value}`. |

## BoxPlotChartLabels (type)

`BoxPlotChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Box plot: ${series}` | The chart's name when `ariaLabel` is not set. Default `Box plot: ${series}`. |
| `max` | `string` | `'Max'` | The top whisker's row in the tooltip. Default `Max`. |
| `q3` | `string` | `'Q3'` | The top of the box's row in the tooltip. Default `Q3`. |
| `median` | `string` | `'Median'` | The line in the box's row in the tooltip. Default `Median`. |
| `q1` | `string` | `'Q1'` | The bottom of the box's row in the tooltip. Default `Q1`. |
| `min` | `string` | `'Min'` | The bottom whisker's row in the tooltip. Default `Min`. |

## BubbleChartLabels (type)

`BubbleChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Bubble chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Bubble chart: ${series}`. |
| `x` | `string` | `'x'` | The x value's name in the tooltip, when `xTitle` is not set. Default `x`. |
| `y` | `string` | `'y'` | The y value's name in the tooltip, when `yTitle` is not set. Default `y`. |
| `size` | `string` | `'Size'` | The bubble size's name in the tooltip. Default `Size`. |

## BumpChartLabels (type)

`BumpChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Bump chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Bump chart: ${series}`. |
| `notRanked` | `string` | `'not ranked'` | The tooltip's value for a series with no rank in that period. Default `not ranked`. |
| `unchanged` | `(versus: string) => string` | `unchanged vs ${versus}` | A rank that did not move, in the tooltip, from the period it is compared with. Default `unchanged vs ${versus}`. |
| `newEntry` | `string` | `'new entry'` | A series that has a rank for the first time, in the tooltip. Default `new entry`. |
| `up` | `(by: number, versus: string) => string` | `up ${by} vs ${versus}` | A rank that went up by `by` places, in the tooltip. Default `up ${by} vs ${versus}`. |
| `down` | `(by: number, versus: string) => string` | `down ${by} vs ${versus}` | A rank that went down by `by` places, in the tooltip. Default `down ${by} vs ${versus}`. |

## CalendarChartLabels (type)

`CalendarChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `'Calendar chart'` | The chart's name when `ariaLabel` is not set. Default `Calendar chart`. |
| `yearName` | `(name: string, year: number) => string` | `${name}, ${year}` | The name of the block of one year, when there are several, from the chart's name. Default `${name}, ${year}`. |
| `less` | `string` | `'Less'` | The low end of the scale under the grid. Default `Less`. |
| `more` | `string` | `'More'` | The high end of the scale under the grid. Default `More`. |

## DonutChartLabels (type)

`DonutChart`, as a donut and as a pie. `slices` in the names is the slice names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(slices: string) => string` | `Donut chart: ${slices}` | The donut's name when `ariaLabel` is not set. Default `Donut chart: ${slices}`. |
| `pieName` | `(slices: string) => string` | `Pie chart: ${slices}` | The pie's name when `ariaLabel` is not set. Default `Pie chart: ${slices}`. |
| `total` | `string` | `'Total'` | The small text under the center value, when `centerLabel` is not set. Default `Total`. |

## FunnelChartLabels (type)

`FunnelChart`. `stages` in the name is the stage names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(stages: string) => string` | `Funnel: ${stages}` | The chart's name when `ariaLabel` is not set. Default `Funnel: ${stages}`. |
| `value` | `string` | `'Value'` | The value's row in the tooltip. Default `Value`. |
| `ofPrevious` | `string` | `'Of previous stage'` | The rate from the previous stage, in the tooltip. Default `Of previous stage`. |
| `ofFirst` | `(first: string) => string` | `Of ${first}` | The rate from the first stage, in the tooltip, from that stage's name. Default `Of ${first}`. |
| `rateOfFirst` | `(rate: string, first: string) => string` | `${rate} of ${first}` | The rate from the first stage next to a stage, and in its name. Default `${rate} of ${first}`. |
| `rateOfPrevious` | `(rate: string) => string` | `${rate} of previous stage` | The rate from the previous stage, in the name of a stage. Default `${rate} of previous stage`. |
| `stage` | `(label: string, value: string) => string` | `${label}: ${value}` | The start of a stage's name, from its label and its formatted value. Default `${label}: ${value}`. |

## GradientRadialLabels (type)

`GradientRadial`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Score'` | The text under the value, when `label` is not set. Default `Score`. |

## HeatmapChartLabels (type)

`HeatmapChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Heatmap: ${series}` | The chart's name when `ariaLabel` is not set. Default `Heatmap: ${series}`. |

## LineAreaChartLabels (type)

`LineAreaChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Area chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Area chart: ${series}`. |
| `pointName` | `(series: string, category: string, value: string) => string` | `${series}, ${category}: ${value}` | The name of a point, with `onPointSelect`, from its series, its category and its formatted value. Default `${series}, ${category}: ${value}`. |

## MixedChartLabels (type)

`MixedChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Mixed chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Mixed chart: ${series}`. |

## RadarChartLabels (type)

`RadarChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Radar chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Radar chart: ${series}`. |

## RadialBarChartLabels (type)

`RadialBarChart`. `rings` in the name is the ring names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(rings: string) => string` | `Radial bar chart: ${rings}` | The chart's name when `ariaLabel` is not set. Default `Radial bar chart: ${rings}`. |
| `average` | `string` | `'Avg'` | The small text under the center value, the average of the rings. Default `Avg`. |

## RangeBarChartLabels (type)

`RangeBarChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Range chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Range chart: ${series}`. |
| `ranges` | `string` | `'Ranges'` | The name of the one series that draws every row, with `groupRows`. Default `Ranges`. |

## RealtimeChartLabels (type)

`RealtimeChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `'Live values, newest on the right'` | The chart's name when `ariaLabel` is not set. Default `Live values, newest on the right`. |
| `warn` | `string` | `'WARN'` | The label of the warning threshold; an empty string draws the line alone. Default `WARN`. |
| `crit` | `string` | `'CRIT'` | The label of the critical threshold; an empty string draws the line alone. Default `CRIT`. |
| `value` | `string` | `'value'` | The value's row in the tooltip. Default `value`. |

## ScatterChartLabels (type)

`ScatterChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Scatter chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Scatter chart: ${series}`. |
| `x` | `string` | `'x'` | The x value's name in the tooltip, when `xTitle` is not set. Default `x`. |
| `y` | `string` | `'y'` | The y value's name in the tooltip, when `yTitle` is not set. Default `y`. |

## SemiCircleGaugeLabels (type)

`SemiCircleGauge`: what its name adds after the value.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | `(value: string) => string` | `target ${value}` | The goal drawn with `target`, from its formatted value. Default `target ${value}`. |
| `warnFrom` | `(value: string) => string` | `warning from ${value}` | The threshold of the warning zone. Default `warning from ${value}`. |
| `critFrom` | `(value: string) => string` | `critical from ${value}` | The threshold of the critical zone. Default `critical from ${value}`. |

## SparklineLabels (type)

`Sparkline`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(label: string) => string` | `Trend of ${label}` | The chart's name when `ariaLabel` is not set, from the name of the value. Default `Trend of ${label}`. |
| `label` | `string` | `'value'` | The name of the value in the tooltip, when `label` is not set. Default `value`. |

## SunburstChartLabels (type)

`SunburstChart`. `branches` in the name is the names of the first ring, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(branches: string) => string` | `Sunburst chart: ${branches}` | The chart's name when `ariaLabel` is not set. Default `Sunburst chart: ${branches}`. |
| `total` | `string` | `'Total'` | The small text under the center value, when `centerLabel` is not set. Default `Total`. |
| `ofTotal` | `(share: string) => string` | `${share} of total` | A sector's share of the whole, under the center value. Default `${share} of total`. |
| `ofParent` | `(share: string, parent: string) => string` | `${share} of ${parent}` | A sector's share of its parent, in its name. Default `${share} of ${parent}`. |
| `shareOfTotal` | `string` | `'Share of total'` | The share's row in the tooltip. Default `Share of total`. |
| `arcName` | `(path: string, value: string, share: string) => string` | `${path}: ${value}, ${share}` | What names a sector: its path, its formatted value and its share (`ofTotal` or `ofParent`). Default `${path}: ${value}, ${share}`. |
| `outlineItem` | `(name: string, value: string) => string` | `${name}: ${value}` | A sector in the hidden outline of the whole hierarchy. Default `${name}: ${value}`. |

## TreemapChartLabels (type)

`TreemapChart`. `tiles` in the name is the tile names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(tiles: string) => string` | `Treemap: ${tiles}` | The chart's name when `ariaLabel` is not set. Default `Treemap: ${tiles}`. |
| `series` | `(n: number) => string` | `Series ${n}` | The name of a group when its series has no `name`, from its number (from 1). Default `Series ${n}`. |
| `tile` | `(name: string, value: string, group: string \| undefined) => string` | `${group}, ${name}: ${value}` | What names a tile: its name, its formatted value and its group, when there are several. Default `${group}, ${name}: ${value}`. |

## WaterfallChartLabels (type)

`WaterfallChart`. `bars` in the name is the bar names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(bars: string) => string` | `Waterfall chart: ${bars}` | The chart's name when `ariaLabel` is not set. Default `Waterfall chart: ${bars}`. |
| `increase` | `string` | `'Increase'` | A step up, in the tooltip. Default `Increase`. |
| `decrease` | `string` | `'Decrease'` | A step down, in the tooltip. Default `Decrease`. |
| `subtotal` | `string` | `'Subtotal'` | A subtotal, in the tooltip. Default `Subtotal`. |
| `total` | `string` | `'Total'` | A total, in the tooltip. Default `Total`. |
| `runningTotal` | `string` | `'Running total'` | The running total after a step, in the tooltip. Default `Running total`. |
| `series` | `string` | `'Waterfall'` | The name of the series that draws the bars. Default `Waterfall`. |

## WorldMapLabels (type)

`WorldMap`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `'World map'` | The map's name when `ariaLabel` is not set, before what the data adds to it. Default `World map`. |
| `measure` | `string` | `'value'` | The name of the value in the map's name, when `label` is not set. Default `value`. |
| `byCountry` | `(label: string, from: string, to: string) => string` | `${label} by country, from ${from} to ${to}` | What the data adds to the name: the name of the value (the map's `label`, else `measure`), the largest and the smallest value. Default `${label} by country, from ${from} to ${to}`. |
| `markerCount` | `(count: number) => string` | `${count} marker(s)` | What the markers add to the name, from their number. Default `${count} marker(s)`. |
| `routeCount` | `(count: number) => string` | `${count} route(s)` | What the routes add to the name, from their number. Default `${count} route(s)`. |
| `value` | `string` | `'Value'` | The name of the value, when `label` is not set: the tooltip row and the table column. Default `Value`. |
| `countryColumn` | `string` | `'Country'` | The header of the country column of the hidden table. Default `Country`. |
| `markersCaption` | `string` | `'Markers'` | The caption of the hidden table of the markers. Default `Markers`. |
| `markerColumn` | `string` | `'Marker'` | The header of the name column of the hidden table of the markers. Default `Marker`. |
| `routesCaption` | `string` | `'Routes'` | The caption of the hidden table of the routes. Default `Routes`. |
| `routeColumn` | `string` | `'Route'` | The header of the name column of the hidden table of the routes. Default `Route`. |
| `routeName` | `(from: string, to: string) => string` | `${from} to ${to}` | What names a route with no `label`, from the names of its two ends. Default `${from} to ${to}`. |
| `announce` | `(title: string, label: string, value: string) => string` | `${title}, ${label}: ${value}` | What a screen reader hears for a country, a marker or a route: its name, the value's name and the value. Default `${title}, ${label}: ${value}`. |
| `widthRange` | `(from: string, to: string) => string` | `${from} to ${to}` | The widths the routes span, in the legend. Default `${from} to ${to}`. |
| `noData` | `string` | `'No data'` | The legend's swatch for the countries with no value. Default `No data`. |
