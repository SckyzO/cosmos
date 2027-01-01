# Charts: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Charts group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## BarChart

Two series side by side for each partition; `stacked` piles them instead. A click on a bar, or Enter on it, says which one it was.

```tsx
import { useState } from 'react';
import { BarChart } from '@sckyzo/cosmos-charts';

const PARTITIONS = ['cpu', 'gpu', 'bigmem'];
const SERIES = [
  { name: 'Done', data: [284, 96, 32] },
  { name: 'Failed', data: [12, 9, 1] },
];

export function JobsByPartition() {
  const [picked, setPicked] = useState<string>();
  return (
    <>
      <BarChart
        ariaLabel="Jobs by partition"
        categories={PARTITIONS}
        series={SERIES}
        height={280}
        onBarSelect={({ seriesIndex, categoryIndex }) => {
          const { name, data } = SERIES[seriesIndex];
          setPicked(`${PARTITIONS[categoryIndex]}, ${name.toLowerCase()}: ${data[categoryIndex]}`);
        }}
      />
      <p>{picked ?? 'Pick a bar.'}</p>
    </>
  );
}
```

The series piled in one bar per day, with the legend under the chart. `orientation="horizontal"` draws the bars rightward, for long names.

```tsx
import { BarChart } from '@sckyzo/cosmos-charts';

export const JobsByState = () => (
  <BarChart
    ariaLabel="Jobs by state"
    categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
    series={[
      { name: 'Done', data: [212, 264, 241, 318, 287] },
      { name: 'Running', data: [18, 22, 31, 27, 40] },
      { name: 'Failed', data: [9, 4, 12, 7, 5] },
    ]}
    stacked
    legendPosition="bottom"
    yTitle="Jobs"
  />
);
```

[Charts/Bar & Column in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-bar-column--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false`\* | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |
| `series` | `{ name: string; data: number[]; }[]` | **required** | The bars of each series: one value per category, in the order of `categories`. |
| `categories` | `(string \| number)[]` | **required** | The names along the category axis, where a long one is cut; the tooltip has it in full. |
| `orientation` | `'vertical'`, `'horizontal'` | `'vertical'` | `vertical` (default) draws bars upward; `horizontal` draws them rightward. |
| `stacked` | `boolean` | `false` | Stack multi-series bars instead of grouping them side-by-side. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatValue` | `(value: number) => string` | – | Format the numeric axis labels and the tooltip values. |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `borderRadius` | `number` | `4` | Radius, in px, of the end of a bar away from the axis; only the outer end of a stack is rounded. Default 4. |
| `colorByValue` | `(value: number, index: number) => string \| undefined` | – | The color of a bar from its value and the index of its category, for a threshold or a ranking. Return `undefined` to keep the color the other rules give. Applies to every series; the tooltip chip of a bar follows it, the legend keeps the series color. |
| `distributed` | `boolean` | `false` | One palette color per category (`colors` cycles), instead of one per series. For a single series. |
| `negativeColor` | `string` | – | The color of the bars below zero, for diverging bars. `colorByValue` wins over it. Not read when `mirrored`. |
| `mirrored` | `boolean` | `false` | Draw the first series on the negative side of a central axis and the others on the positive side, from the axis: a population pyramid with `orientation="horizontal"`, two series either side of it. The values are magnitudes (a sign they arrive with is dropped), the value axis is as long on each side, and its labels and the tooltip give them without a sign, through `formatValue`. It stacks the series, whatever `stacked` says; `colorByValue` gets the magnitude, and `negativeColor` has nothing to color. `referenceLines` and `referenceBands` stay in the signed units of the axis (`-10` is on the first series' side). Default off. |
| `onBarSelect` | `(bar: BarSelection) => void` | – | Makes each bar a button, and is called with the one chosen by a click, Enter or Space: `seriesIndex` is its rank in `series`, also with a series hidden from the legend, and `categoryIndex` its rank in `categories`. The bars are one Tab stop: the arrows along the category axis change the category, the ones across it the series, Home and End go to the ends of the series. A value of 0 draws no bar, so it cannot be chosen. |
| `labels` | `Partial<CommonChartLabels & BarChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `barChart` and `chart` and the English defaults. |

Types: [`ChartReferenceLine`](#chartreferenceline-type), [`ChartReferenceBand`](#chartreferenceband-type), [`BarSelection`](#barselection-type), [`CommonChartLabels`](#commonchartlabels-type), [`BarChartLabels`](#barchartlabels-type).

### ChartReferenceLine (type)

A line across the plot at a value of the value axis: a threshold, a target, a limit.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | **required** | Where the line sits, in the units of the value axis. |
| `label` | `string` | – | Written next to the line, as plain text: markup in it shows as written. |
| `name` | `string` | `label` | Names the line in the tooltip (`referenceLinesInTooltip`), for a line with no `label` drawn or whose `label` already says the value. Default: `label`, then the text `Reference line`. |
| `intent` | `'neutral'`, `'warning'`, `'danger'`, `'success'` | `'neutral'` | `neutral` (default) is the muted text color; the others are the theme's status colors. |
| `dashed` | `boolean` | – | Draw the line dashed. Default solid. |

### ChartReferenceBand (type)

A band across the plot between two values of the value axis: a target range, a safe zone.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `from` | `number` | **required** | One end of the band, in the units of the value axis. |
| `to` | `number` | **required** | The other end of the band. |
| `label` | `string` | – | Written in the band, as plain text: markup in it shows as written. |
| `intent` | `'neutral'`, `'warning'`, `'danger'`, `'success'` | `'neutral'` | `neutral` (default) is the muted text color; the others are the theme's status colors. |

### BarSelection (type)

A bar of the chart.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `seriesIndex` | `number` | **required** | The index of its series in `series`. |
| `categoryIndex` | `number` | **required** | The index of its category in `categories`. |

### CommonChartLabels (type)

The texts every wrapper's frame writes.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No data'` | What a chart with nothing to draw says in place of its plot. Default `No data`; an empty string draws nothing. |
| `loading` | `(name: string) => string` | `${name}, loading` | The name of the skeleton a chart draws while `loading`, from the chart's name. Default `${name}, loading`. |
| `gauge` | `string` | `'Gauge'` | The name of a gauge that has no `label` nor `ariaLabel`. Default `Gauge`. |
| `gaugeName` | `(name: string, value: string) => string` | `${name}: ${value}` | What a gauge is called, from its name and its formatted value. Default `${name}: ${value}`. |
| `cellName` | `(row: string, title: string, value: string) => string` | `${row}, ${title}: ${value}` | What a screen reader reads for a cell of a heatmap or a calendar, from its row (an empty string for none), its column or day, and its formatted value. Default `${row}, ${title}: ${value}`. |
| `referenceLine` | `string` | `'Reference line'` | The row of a reference line with no `name` nor `label`, in the tooltip (`referenceLinesInTooltip`). Default `Reference line`. |

### BarChartLabels (type)

`BarChart`. `series` in the names is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Bar chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Bar chart: ${series}`. |
| `barName` | `(series: string, category: string, value: string) => string` | `${series}, ${category}: ${value}` | The name of a bar, with `onBarSelect`, from its series, its category and its formatted value. Default `${series}, ${category}: ${value}`. |

## BoxPlotChart

Distributions per category (min, quartiles, median, max), e.g. response times per service.

How a value spreads: each box is `[min, first quartile, median, third quartile, max]`.

```tsx
import { BoxPlotChart } from '@sckyzo/cosmos-charts';

export const WaitByPartition = () => (
  <BoxPlotChart
    ariaLabel="Wait by partition"
    height={260}
    categories={['cpu', 'gpu', 'bigmem']}
    series={[
      {
        name: 'Wait',
        data: [
          [1, 3, 6, 12, 25],
          [4, 18, 35, 60, 120],
          [2, 8, 15, 22, 48],
        ],
      },
    ]}
    formatValue={(value) => `${value} min`}
  />
);
```

[Charts/Box Plot in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-box-plot--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false`\* | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |
| `series` | `{ name: string; data: BoxPlotSummary[]; }[]` | **required** | One summary per category, in the order of `categories`. |
| `categories` | `string[]` | **required** | The names along the category axis, where a long one is cut; the tooltip has it in full. |
| `orientation` | `'vertical'`, `'horizontal'` | `'vertical'` | `vertical` (default) draws boxes upward; `horizontal` draws them rightward. |
| `colors` | `string[]` | – | Override the default Cosmos palette, one color per series. |
| `formatValue` | `(value: number) => string` | `String` | Format the value axis labels and the tooltip values. |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `labels` | `Partial<CommonChartLabels & BoxPlotChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `boxPlotChart` and `chart` and the English defaults. |

Types: [`BoxPlotSummary`](#boxplotsummary-type), [`BoxPlotChartLabels`](#boxplotchartlabels-type), [`ChartReferenceLine`](#chartreferenceline-type), [`ChartReferenceBand`](#chartreferenceband-type), [`CommonChartLabels`](#commonchartlabels-type).

### BoxPlotSummary (type)

One box, the five-number summary of a distribution.

```ts
type BoxPlotSummary = [min: number, q1: number, median: number, q3: number, max: number];
```

### BoxPlotChartLabels (type)

`BoxPlotChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Box plot: ${series}` | The chart's name when `ariaLabel` is not set. Default `Box plot: ${series}`. |
| `max` | `string` | `'Max'` | The top whisker's row in the tooltip. Default `Max`. |
| `q3` | `string` | `'Q3'` | The top of the box's row in the tooltip. Default `Q3`. |
| `median` | `string` | `'Median'` | The line in the box's row in the tooltip. Default `Median`. |
| `q1` | `string` | `'Q1'` | The bottom of the box's row in the tooltip. Default `Q1`. |
| `min` | `string` | `'Min'` | The bottom whisker's row in the tooltip. Default `Min`. |

## BubbleChart

A scatter chart whose bubble size carries a third measure (`z`), e.g. request volume.

Points with a third value, drawn as their size.

```tsx
import { BubbleChart } from '@sckyzo/cosmos-charts';

export const Projects = () => (
  <BubbleChart
    ariaLabel="Projects by jobs and wait"
    height={280}
    xTitle="Jobs"
    yTitle="Mean wait (min)"
    series={[
      {
        name: 'Projects',
        data: [
          { x: 120, y: 8, z: 42, label: 'Climate' },
          { x: 310, y: 22, z: 87, label: 'Genomics' },
          { x: 60, y: 4, z: 12, label: 'Render' },
        ],
      },
    ]}
    formatSize={(value) => `${value} TB`}
  />
);
```

[Charts/Scatter & Bubble in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-scatter-bubble--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | – | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'`\* | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'`\* | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false`\* | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |
| `xTitle` | `string` | – | Title under the x-axis. Also labels the x value in the tooltip (default `x`). |
| `yTitle` | `string` | – | Title beside the y-axis. Also labels the y value in the tooltip (default `y`). |
| `colors` | `string[]` | – | Override the default Cosmos palette, one color per series. |
| `formatX` | `(value: number) => string` | – | Format the x-axis labels and the tooltip's x value (default: at most two decimals). |
| `formatY` | `(value: number) => string` | – | Format the y-axis labels and the tooltip's y value (default: at most two decimals). |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `series` | `{ name: string; data: BubblePoint[]; }[]` | **required** | The bubbles of each series, in a color of its own, named in the tooltip and the legend. |
| `formatSize` | `(value: number) => string` | – | Format the size in the tooltip (default: at most two decimals). |
| `labels` | `Partial<CommonChartLabels & BubbleChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `bubbleChart` and `chart` and the English defaults. |

Types: [`BubblePoint`](#bubblepoint-type), [`BubbleChartLabels`](#bubblechartlabels-type), [`ChartReferenceLine`](#chartreferenceline-type), [`ChartReferenceBand`](#chartreferenceband-type), [`CommonChartLabels`](#commonchartlabels-type).

### BubblePoint (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `number` | **required** | Where the point sits on the x-axis. |
| `y` | `number` | **required** | Where the point sits on the y-axis. |
| `label` | `string` | – | Names the point in the tooltip title: a node, a host, a rack. |
| `z` | `number` | **required** | Third measure, drawn as the bubble size. |

### BubbleChartLabels (type)

`BubbleChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Bubble chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Bubble chart: ${series}`. |
| `x` | `string` | `'x'` | The x value's name in the tooltip, when `xTitle` is not set. Default `x`. |
| `y` | `string` | `'y'` | The y value's name in the tooltip, when `yTitle` is not set. Default `y`. |
| `size` | `string` | `'Size'` | The bubble size's name in the tooltip. Default `Size`. |

## BumpChart

How a ranking moves over time.

```tsx
import { BumpChart } from '@sckyzo/cosmos-charts';

export const ProjectRanking = () => (
  <BumpChart
    ariaLabel="Projects by hours used"
    height={240}
    series={[
      {
        name: 'Genomics',
        data: [
          { x: 'Oct', rank: 2 },
          { x: 'Nov', rank: 1 },
          { x: 'Dec', rank: 1 },
        ],
      },
      {
        name: 'Climate',
        data: [
          { x: 'Oct', rank: 1 },
          { x: 'Nov', rank: 2 },
          { x: 'Dec', rank: 2 },
        ],
      },
    ]}
  />
);
```

[Charts/Bump in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-bump--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `series` | `BumpSeries[]` | **required** | One entry per ranked item. `data` lists the rank (1 is the top) of the item in each period. The periods are every `x` once, in the order they first appear, so list them in order in the series that has them all. A period an item has no point in (it enters late, or leaves) is a gap in its line. Ties are allowed: items tied on a rank are drawn apart around it. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatValue` | `(rank: number) => string` | `#1`\* | Format a rank in the tooltip. Default `#1`, `#2`…; the points keep the bare number. |
| `points` | `'rank'`, `'dot'` | `'rank'` | `rank` (default) draws a disc ringed with the series color with the rank written in it; `dot` draws a small filled dot. |
| `labels` | `Partial<CommonChartLabels & BumpChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `bumpChart` and `chart` and the English defaults. |

Types: [`BumpSeries`](#bumpseries-type), [`BumpChartLabels`](#bumpchartlabels-type), [`BumpPoint`](#bumppoint-type), [`CommonChartLabels`](#commonchartlabels-type).

### BumpSeries (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | What is ranked, in the tooltip and at the ends of its line. |
| `data` | `BumpPoint[]` | **required** | Its rank in each period. A period with no point leaves a gap in the line. |

### BumpChartLabels (type)

`BumpChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Bump chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Bump chart: ${series}`. |
| `notRanked` | `string` | `'not ranked'` | The tooltip's value for a series with no rank in that period. Default `not ranked`. |
| `unchanged` | `(versus: string) => string` | `unchanged vs ${versus}` | A rank that did not move, in the tooltip, from the period it is compared with. Default `unchanged vs ${versus}`. |
| `newEntry` | `string` | `'new entry'` | A series that has a rank for the first time, in the tooltip. Default `new entry`. |
| `up` | `(by: number, versus: string) => string` | `up ${by} vs ${versus}` | A rank that went up by `by` places, in the tooltip. Default `up ${by} vs ${versus}`. |
| `down` | `(by: number, versus: string) => string` | `down ${by} vs ${versus}` | A rank that went down by `by` places, in the tooltip. Default `down ${by} vs ${versus}`. |

### BumpPoint (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `string` | **required** | The period, as the axis writes it. |
| `rank` | `number` | **required** | The rank in that period: 1 is the top. |

## CalendarChart

A square a day, darker as the value grows.

```tsx
import { CalendarChart } from '@sckyzo/cosmos-charts';

export const JobsByDay = () => (
  <CalendarChart
    ariaLabel="Jobs by day"
    from="2026-10-01"
    to="2026-12-31"
    data={[
      { day: '2026-10-12', value: 84 },
      { day: '2026-11-03', value: 212 },
      { day: '2026-12-15', value: 147 },
    ]}
    formatValue={(value) => `${value} jobs`}
  />
);
```

[Charts/Calendar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-calendar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `data` | `CalendarDay[]` | **required** | The days that have a value, in any order. The others read 0. |
| `from` | `string` | – | First day shown, `YYYY-MM-DD`. Default: the first day of the earliest year of `data` in the `calendar` layout, the earliest day in `range`. |
| `to` | `string` | – | Last day shown, `YYYY-MM-DD`. Default: the end of the latest year, or the latest day in `range`. |
| `layout` | `'calendar'`, `'range'` | `'calendar'` | `calendar` draws one block per year, with the months named above their first full week. `range` draws one continuous grid from `from` to `to`, with larger cells when the range is short. Default `calendar`. |
| `weekStart` | `0`, `1` | `1` | The weekday a week starts on: 1 for Monday (default), 0 for Sunday. |
| `formatValue` | `(value: number) => string` | `String` | Format the value in the tooltip and in the name of each day. |
| `locale` | `string` | `'en-US'` | The language of the month, weekday and date names (BCP 47). Default `en-US`. |
| `labels` | `Partial<CommonChartLabels & CalendarChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `calendarChart` and `chart` and the English defaults. |

Types: [`CalendarDay`](#calendarday-type), [`CalendarChartLabels`](#calendarchartlabels-type), [`CommonChartLabels`](#commonchartlabels-type).

### CalendarDay (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `day` | `string` | **required** | The date, `YYYY-MM-DD`. A day listed twice adds up; anything else is ignored. |
| `value` | `number` | **required** | The value of the day: the higher, the deeper the color of its square, in four steps. Zero and less have none. |

### CalendarChartLabels (type)

`CalendarChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `'Calendar chart'` | The chart's name when `ariaLabel` is not set. Default `Calendar chart`. |
| `yearName` | `(name: string, year: number) => string` | `${name}, ${year}` | The name of the block of one year, when there are several, from the chart's name. Default `${name}, ${year}`. |
| `less` | `string` | `'Less'` | The low end of the scale under the grid. Default `Less`. |
| `more` | `string` | `'More'` | The high end of the scale under the grid. Default `More`. |

## ChartLabelsProvider

Translates the text the charts write themselves: the empty message
("No data"), the default names screen readers hear ("Bar chart: CPU, Memory"), the words of a
tooltip ("Median") or a scale ("Less", "More"). Mount it once, at the root, next to
`LabelsProvider` of `@sckyzo/cosmos-react` (this package has its own, since it imports neither
it nor the theme), with the app's dictionary for the language on show; `englishChartLabels` is
the full English one to start from.

```tsx
const fr: ChartLabelsInput = {
  chart: { empty: 'Aucune donnée', loading: (name) => `${name}, chargement` },
  barChart: { name: (series) => `Histogramme : ${series}` },
};
<ChartLabelsProvider labels={fr}>{app}</ChartLabelsProvider>
```

A chart's own `labels` prop wins over the provider, and a nested provider over the outer one,
key by key. Text the app passes in (`ariaLabel`, series names, axis titles) is the app's and
never goes through here.

The charts in French, next to the `LabelsProvider` of the components.

```tsx
import { BarChart, ChartLabelsProvider } from '@sckyzo/cosmos-charts';
import { frenchChartLabels } from '@sckyzo/cosmos-charts/locales/fr';

export const App = () => (
  <ChartLabelsProvider labels={frenchChartLabels}>
    <BarChart
      height={240}
      categories={['cpu', 'gpu', 'bigmem']}
      series={[{ name: 'Travaux', data: [284, 96, 32] }]}
    />
  </ChartLabelsProvider>
);
```

[Charts/ChartLabelsProvider in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-chartlabelsprovider--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `ChartLabelsInput` | **required** | The texts the charts write, translated: `chart` for what every chart writes (the empty message, the loading name) and a key per chart for the rest (see `ChartLabels`). What is left out stays as the outer provider has it, else English. |
| `children` | `ReactNode` | **required** | The app, or the part of it whose charts take these labels. |

Types: [`ChartLabelsInput`](#chartlabelsinput-type), [`DonutChartLabels`](#donutchartlabels-type), [`FunnelChartLabels`](#funnelchartlabels-type), [`GradientRadialLabels`](#gradientradiallabels-type), [`HeatmapChartLabels`](#heatmapchartlabels-type), [`LineAreaChartLabels`](#lineareachartlabels-type), [`MixedChartLabels`](#mixedchartlabels-type), [`RadarChartLabels`](#radarchartlabels-type), [`RadialBarChartLabels`](#radialbarchartlabels-type), [`RangeBarChartLabels`](#rangebarchartlabels-type), [`RealtimeChartLabels`](#realtimechartlabels-type), [`ScatterChartLabels`](#scatterchartlabels-type), [`SemiCircleGaugeLabels`](#semicirclegaugelabels-type), [`SparklineLabels`](#sparklinelabels-type), [`SunburstChartLabels`](#sunburstchartlabels-type), [`TreemapChartLabels`](#treemapchartlabels-type), [`WaterfallChartLabels`](#waterfallchartlabels-type), [`WorldMapLabels`](#worldmaplabels-type).

### ChartLabelsInput (type)

What an app gives `ChartLabelsProvider`: for `chart` and any wrapper, the labels it translates.
A key or a wrapper left out keeps its English default.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `chart` | `CommonChartLabels` | – | What every chart writes: its message with no data, its name while it loads, a gauge's name. |
| `barChart` | `BarChartLabels` | – | The texts of [`BarChart`](charts.md#barchart). |
| `boxPlotChart` | `BoxPlotChartLabels` | – | The texts of [`BoxPlotChart`](charts.md#boxplotchart). |
| `bubbleChart` | `BubbleChartLabels` | – | The texts of [`BubbleChart`](charts.md#bubblechart). |
| `bumpChart` | `BumpChartLabels` | – | The texts of [`BumpChart`](charts.md#bumpchart). |
| `calendarChart` | `CalendarChartLabels` | – | The texts of [`CalendarChart`](charts.md#calendarchart). |
| `donutChart` | `DonutChartLabels` | – | The texts of [`DonutChart`](charts.md#donutchart). |
| `funnelChart` | `FunnelChartLabels` | – | The texts of [`FunnelChart`](charts.md#funnelchart). |
| `gradientRadial` | `GradientRadialLabels` | – | The texts of [`GradientRadial`](charts.md#gradientradial). |
| `heatmapChart` | `HeatmapChartLabels` | – | The texts of [`HeatmapChart`](charts.md#heatmapchart). |
| `lineAreaChart` | `LineAreaChartLabels` | – | The texts of [`LineAreaChart`](charts.md#lineareachart). |
| `mixedChart` | `MixedChartLabels` | – | The texts of [`MixedChart`](charts.md#mixedchart). |
| `radarChart` | `RadarChartLabels` | – | The texts of [`RadarChart`](charts.md#radarchart). |
| `radialBarChart` | `RadialBarChartLabels` | – | The texts of [`RadialBarChart`](charts.md#radialbarchart). |
| `rangeBarChart` | `RangeBarChartLabels` | – | The texts of [`RangeBarChart`](charts.md#rangebarchart). |
| `realtimeChart` | `RealtimeChartLabels` | – | The texts of [`RealtimeChart`](charts.md#realtimechart). |
| `scatterChart` | `ScatterChartLabels` | – | The texts of [`ScatterChart`](charts.md#scatterchart). |
| `semiCircleGauge` | `SemiCircleGaugeLabels` | – | The texts of [`SemiCircleGauge`](charts.md#semicirclegauge). |
| `sparkline` | `SparklineLabels` | – | The texts of [`Sparkline`](charts.md#sparkline). |
| `sunburstChart` | `SunburstChartLabels` | – | The texts of [`SunburstChart`](charts.md#sunburstchart). |
| `treemapChart` | `TreemapChartLabels` | – | The texts of [`TreemapChart`](charts.md#treemapchart). |
| `waterfallChart` | `WaterfallChartLabels` | – | The texts of [`WaterfallChart`](charts.md#waterfallchart). |
| `worldMap` | `WorldMapLabels` | – | The texts of [`WorldMap`](charts.md#worldmap). |

### DonutChartLabels (type)

`DonutChart`, as a donut and as a pie. `slices` in the names is the slice names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(slices: string) => string` | `Donut chart: ${slices}` | The donut's name when `ariaLabel` is not set. Default `Donut chart: ${slices}`. |
| `pieName` | `(slices: string) => string` | `Pie chart: ${slices}` | The pie's name when `ariaLabel` is not set. Default `Pie chart: ${slices}`. |
| `total` | `string` | `'Total'` | The small text under the center value, when `centerLabel` is not set. Default `Total`. |

### FunnelChartLabels (type)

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

### GradientRadialLabels (type)

`GradientRadial`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Score'` | The text under the value, when `label` is not set. Default `Score`. |

### HeatmapChartLabels (type)

`HeatmapChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Heatmap: ${series}` | The chart's name when `ariaLabel` is not set. Default `Heatmap: ${series}`. |

### LineAreaChartLabels (type)

`LineAreaChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Area chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Area chart: ${series}`. |
| `pointName` | `(series: string, category: string, value: string) => string` | `${series}, ${category}: ${value}` | The name of a point, with `onPointSelect`, from its series, its category and its formatted value. Default `${series}, ${category}: ${value}`. |

### MixedChartLabels (type)

`MixedChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Mixed chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Mixed chart: ${series}`. |

### RadarChartLabels (type)

`RadarChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Radar chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Radar chart: ${series}`. |

### RadialBarChartLabels (type)

`RadialBarChart`. `rings` in the name is the ring names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(rings: string) => string` | `Radial bar chart: ${rings}` | The chart's name when `ariaLabel` is not set. Default `Radial bar chart: ${rings}`. |
| `average` | `string` | `'Avg'` | The small text under the center value, the average of the rings. Default `Avg`. |

### RangeBarChartLabels (type)

`RangeBarChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Range chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Range chart: ${series}`. |
| `ranges` | `string` | `'Ranges'` | The name of the one series that draws every row, with `groupRows`. Default `Ranges`. |

### RealtimeChartLabels (type)

`RealtimeChart`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `'Live values, newest on the right'` | The chart's name when `ariaLabel` is not set. Default `Live values, newest on the right`. |
| `warn` | `string` | `'WARN'` | The label of the warning threshold; an empty string draws the line alone. Default `WARN`. |
| `crit` | `string` | `'CRIT'` | The label of the critical threshold; an empty string draws the line alone. Default `CRIT`. |
| `value` | `string` | `'value'` | The value's row in the tooltip. Default `value`. |

### ScatterChartLabels (type)

`ScatterChart`. `series` in the name is the series names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(series: string) => string` | `Scatter chart: ${series}` | The chart's name when `ariaLabel` is not set. Default `Scatter chart: ${series}`. |
| `x` | `string` | `'x'` | The x value's name in the tooltip, when `xTitle` is not set. Default `x`. |
| `y` | `string` | `'y'` | The y value's name in the tooltip, when `yTitle` is not set. Default `y`. |

### SemiCircleGaugeLabels (type)

`SemiCircleGauge`: what its name adds after the value.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | `(value: string) => string` | `target ${value}` | The goal drawn with `target`, from its formatted value. Default `target ${value}`. |
| `warnFrom` | `(value: string) => string` | `warning from ${value}` | The threshold of the warning zone. Default `warning from ${value}`. |
| `critFrom` | `(value: string) => string` | `critical from ${value}` | The threshold of the critical zone. Default `critical from ${value}`. |

### SparklineLabels (type)

`Sparkline`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(label: string) => string` | `Trend of ${label}` | The chart's name when `ariaLabel` is not set, from the name of the value. Default `Trend of ${label}`. |
| `label` | `string` | `'value'` | The name of the value in the tooltip, when `label` is not set. Default `value`. |

### SunburstChartLabels (type)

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

### TreemapChartLabels (type)

`TreemapChart`. `tiles` in the name is the tile names, joined with `, `.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `(tiles: string) => string` | `Treemap: ${tiles}` | The chart's name when `ariaLabel` is not set. Default `Treemap: ${tiles}`. |
| `series` | `(n: number) => string` | `Series ${n}` | The name of a group when its series has no `name`, from its number (from 1). Default `Series ${n}`. |
| `tile` | `(name: string, value: string, group: string \| undefined) => string` | `${group}, ${name}: ${value}` | What names a tile: its name, its formatted value and its group, when there are several. Default `${group}, ${name}: ${value}`. |

### WaterfallChartLabels (type)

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

### WorldMapLabels (type)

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

## DonutChart

The parts of a whole, with the total in the middle.

```tsx
import { DonutChart } from '@sckyzo/cosmos-charts';

export const NodesByState = () => (
  <DonutChart
    ariaLabel="Nodes by state"
    height={240}
    names={['Busy', 'Free', 'Down']}
    series={[96, 28, 4]}
    centerLabel="Nodes"
    centerValue="128"
    legendValues
  />
);
```

[Charts/Donut in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-donut--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `280` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'bottom'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `series` | `number[]` | **required** | The value of each slice, drawn as its share of their sum. |
| `names` | `string[]` | **required** | The name of each slice, in the order of `series`. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatValue` | `(value: number) => string` | `String` | Format the slice values in the center and the tooltip, and the total. |
| `variant` | `'donut'`, `'pie'` | `'donut'` | `donut` (default) leaves a hole with the total in it; `pie` fills the disc, with no center text. |
| `centerLabel` | `string` | – | The small text under the center value, in place of "Total". An empty string draws nothing. Ignored by `pie`. Drawn as plain text. |
| `centerValue` | `string` | – | The center value, in place of the total (which `formatValue` formats). Ignored by `pie`. Drawn as plain text. |
| `legendValues` | `boolean` | `false` | Write each slice's value (through `formatValue`) and its share of the total in the legend, in whole percents that add up to 100. With the legend on the left or the right the figures sit in columns at the right edge of the legend. |
| `labels` | `Partial<CommonChartLabels & DonutChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `donutChart` and `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type), [`DonutChartLabels`](#donutchartlabels-type).

## FunnelChart

How many go from each step to the next.

```tsx
import { FunnelChart } from '@sckyzo/cosmos-charts';

export const JobFunnel = () => (
  <FunnelChart
    ariaLabel="Jobs, from submitted to done"
    stages={[
      { label: 'Submitted', value: 1200 },
      { label: 'Started', value: 1060 },
      { label: 'Done', value: 940 },
    ]}
    showConversion
  />
);
```

[Charts/Funnel in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-funnel--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `height` | `number \| string` | – | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `stages` | `{ label: string; value: number; }[]` | **required** | The stages, drawn top to bottom in the order given: the wrapper does not sort them. Each bar is as wide as its value against the largest stage, which is the first one unless a stage grows. |
| `colors` | `string[]` | – | One color per stage, cycling when there are fewer. Default: the accent, fading from the first stage to the last. |
| `formatValue` | `(value: number) => string` | `String` | Format the values, in the labels and the tooltip. Percentages always have one decimal. |
| `showConversion` | `boolean` | `true` | Show the conversion: a chip with the rate from the previous stage, the rate from the first stage beside it, and both in the tooltip. Off, only the values show. Default true. |
| `labels` | `Partial<CommonChartLabels & FunnelChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `funnelChart` and `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type), [`FunnelChartLabels`](#funnelchartlabels-type).

## GradientRadial

```tsx
import { GradientRadial } from '@sckyzo/cosmos-charts';
```

Used in the example of [`SemiCircleGauge`](#semicirclegauge).

[Charts/Gauges in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-gauges--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `280` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `value` | `number` | **required** | The value, written in the center, and drawn as an arc from `min` to `max`. |
| `label` | `string` | `labels.label`\* | Text under the value, which also names the gauge. Default `labels.label`, "Score". |
| `color` | `string` | – | Color the arc starts from, fading to the theme's success color. Default: the accent. |
| `min` | `number` | `0` | Value at the start of the arc. Default 0. |
| `max` | `number` | `100` | Value at the end of the arc, above `min`. Default 100. Out of range, the arc stops at an end. |
| `formatValue` | `(value: number) => string` | `84%`\* | Format the center value, from `value` itself (not its share of the range). Default: `84%`. |
| `labels` | `Partial<CommonChartLabels & GradientRadialLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `gradientRadial` and `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type), [`GradientRadialLabels`](#gradientradiallabels-type).

## HeatmapChart

A value for each pair of a row and a column.

```tsx
import { HeatmapChart } from '@sckyzo/cosmos-charts';

export const LoadByHour = () => (
  <HeatmapChart
    ariaLabel="Load by day and hour"
    categories={['00h', '06h', '12h', '18h']}
    series={[
      { name: 'Mon', data: [12, 35, 82, 64] },
      { name: 'Tue', data: [18, 41, 77, 59] },
      { name: 'Wed', data: [9, 28, 91, 70] },
    ]}
    formatValue={(value) => `${value}%`}
    showValues
  />
);
```

[Charts/Heatmap in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-heatmap--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `series` | `{ name: string; data: number[]; }[]` | **required** | One row per series, drawn top to bottom; one value per category. |
| `categories` | `(string \| number)[]` | **required** | The columns, from the start: the category of each value of a series, in the same order. |
| `colors` | `string[]` | – | Color steps, low to high, spread over the data range in buckets with round bounds. Default: five steps of the current accent, mixed over the card. |
| `ranges` | `HeatmapColorRange[]` | – | Explicit color ranges (thresholds such as OK / WARN / CRIT), which take precedence over `colors`. Cover every value: a cell outside all ranges falls back to a series color. |
| `formatValue` | `(value: number) => string` | `String` | Format the values in the tooltip, the legend and the cells. |
| `showValues` | `boolean` | `false` | Print each value inside its cell. |
| `showLegend` | `boolean` | `true` | Show the color legend. Default true. |
| `labels` | `Partial<CommonChartLabels & HeatmapChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `heatmapChart` and `chart` and the English defaults. |

Types: [`HeatmapColorRange`](#heatmapcolorrange-type), [`CommonChartLabels`](#commonchartlabels-type), [`HeatmapChartLabels`](#heatmapchartlabels-type).

### HeatmapColorRange (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `from` | `number` | **required** | Lowest value of the range, inclusive. |
| `to` | `number` | **required** | Highest value of the range, inclusive. A value on a shared bound takes the later range. |
| `color` | `string` | **required** | A CSS color, for the cells of the range and its mark in the legend. |
| `name` | `string` | `from – to` | Legend label. Default: `from – to`, formatted with `formatValue`. |

## LineAreaChart

Two lines over the hours of a day, with a threshold. `series` holds one value per category, and the legend shows by itself from two series on.

```tsx
import { LineAreaChart } from '@sckyzo/cosmos-charts';

const HOURS = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];

export const LoadByHour = () => (
  <LineAreaChart
    ariaLabel="Load by hour"
    categories={HOURS}
    series={[
      { name: 'Rack A', data: [32, 38, 61, 74, 69, 45] },
      { name: 'Rack B', data: [28, 30, 52, 88, 71, 40] },
    ]}
    height={280}
    max={100}
    formatValue={(value) => `${value}%`}
    referenceLines={[{ value: 80, label: 'Alert', intent: 'danger', dashed: true }]}
  />
);
```

One line alone, with no fill, and a skeleton while its data loads.

```tsx
import { LineAreaChart } from '@sckyzo/cosmos-charts';

type Point = { day: string; jobs: number };

const WEEK: Point[] = [
  { day: 'Mon', jobs: 212 },
  { day: 'Tue', jobs: 264 },
  { day: 'Wed', jobs: 241 },
  { day: 'Thu', jobs: 318 },
  { day: 'Fri', jobs: 287 },
];

export const JobsByDay = ({ points = WEEK, loading }: { points?: Point[]; loading?: boolean }) => (
  <LineAreaChart
    ariaLabel="Jobs by day"
    variant="line"
    markers
    categories={points.map(({ day }) => day)}
    series={[{ name: 'Jobs', data: points.map(({ jobs }) => jobs) }]}
    yTitle="Jobs"
    loading={loading}
  />
);
```

[Charts/Line & Area in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-line-area--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `280` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false`\* | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |
| `series` | `LineAreaChartSeries[]` | **required** | The lines, each with its `name` and its `data`. |
| `categories` | `(string \| number)[]` | **required** | The labels of the horizontal axis, one per value of each series. |
| `xTicks` | `(string \| number)[]` | – | The categories the horizontal axis labels, such as every round 5 minutes of a time series. Default: the axis labels the ones that fit. Either way, a label that would overlap the one after it is left out. |
| `formatXTick` | `(category: string \| number) => string` | – | Write the horizontal axis labels, such as a time without its seconds. The tooltip keeps the category as it is. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatValue` | `(value: number) => string` | – | Format the y-axis labels and the tooltip values. |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `legendValue` | `(series: LineAreaChartSeries, index: number) => string \| ChartLegendValue \| undefined` | – | Write a text after the name of each series in the legend, such as its last value: called with the series and its index, it returns the text, or `{ text, intent }` to color it. Nothing is written for `undefined` or an empty text. With the legend on the left or the right the texts reach its right edge. Default: the names alone. |
| `variant` | `'area'`, `'line'` | `'area'` | `area` (default) fills under each line with a gradient; `line` draws the lines alone. |
| `stacked` | `boolean` | `false` | Pile the series on each other, so the top line is the sum: the share of each in a total. |
| `markers` | `boolean` | `false` | Mark every data point with a dot. Default off: a dot appears under the pointer only. |
| `min` | `number` | `0`\* | Bottom of the y axis. Default 0. A value below it stretches the axis to show it. |
| `max` | `number` | – | Top of the y axis. Default: from the data. A value above it stretches the axis to show it, so no point is drawn off the chart. |
| `onPointSelect` | `(point: PointSelection) => void` | – | Makes each point a button, and is called with the one chosen by a click, Enter or Space: `seriesIndex` is its rank in `series`, also with a series hidden from the legend, and `categoryIndex` its rank in `categories`. A click anywhere in the plot chooses in the category nearest to it the series nearest in height, or with `stacked` the one whose band holds the click, so an element of `children` in the plot hears no click. The points are one Tab stop: Left and Right change the category, Up and Down the series, Home and End go to the ends of the series. A missing value has no point; a 0 has one. Each point is an element of its own, which shows with a lot of them: with 1000 categories and 3 series the chart takes about 4 times as long to draw, and a key or a click about 0.1 s. |
| `labels` | `Partial<CommonChartLabels & LineAreaChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `lineAreaChart` and `chart` and the English defaults. |

Types: [`LineAreaChartSeries`](#lineareachartseries-type), [`ChartLegendValue`](#chartlegendvalue-type), [`PointSelection`](#pointselection-type), [`ChartReferenceLine`](#chartreferenceline-type), [`ChartReferenceBand`](#chartreferenceband-type), [`CommonChartLabels`](#commonchartlabels-type), [`LineAreaChartLabels`](#lineareachartlabels-type).

### LineAreaChartSeries (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | The name of the series, in the legend and the tooltip. |
| `data` | `number[]` | **required** | One value per category, in the order of `categories`. |
| `style` | `'solid'`, `'dashed'`, `'step'` | `'solid'` | `solid` (default), `dashed` or `step`: a line that jumps from one value to the next, such as a quota or a replica count. |

### ChartLegendValue (type)

A text written after a name in the legend, and what its color means.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | **required** | Plain text: markup in it shows as written. |
| `intent` | `'neutral'`, `'warning'`, `'danger'`, `'success'` | `'neutral'` | Colors the text; `neutral` (default) is the text color. Not every reader sees a color: a text with an intent says it too, such as "91 °C, above 85 °C". |

### PointSelection (type)

A point of the chart.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `seriesIndex` | `number` | **required** | The index of its series in `series`. |
| `categoryIndex` | `number` | **required** | The index of its category in `categories`. |

## MixedChart

Columns and a line on two scales.

```tsx
import { MixedChart } from '@sckyzo/cosmos-charts';

export const JobsAndWait = () => (
  <MixedChart
    ariaLabel="Jobs and mean wait"
    height={260}
    categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
    series={[
      { name: 'Jobs', type: 'column', data: [210, 260, 240, 310, 280] },
      { name: 'Wait', type: 'line', data: [8, 12, 9, 21, 14], axis: 'right' },
    ]}
    formatRightValue={(value) => `${value} min`}
  />
);
```

[Charts/Mixed in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-mixed--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false`\* | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |
| `series` | `MixedChartSeries[]` | **required** | Lines and columns on one category axis. |
| `categories` | `(string \| number)[]` | **required** | The names along the horizontal axis, where a long one is cut; the tooltip has it in full. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatValue` | `(value: number) => string` | – | Format the left axis labels and the tooltip values of its series. |
| `formatRightValue` | `(value: number) => string` | – | Format the right axis labels and the tooltip values of its series. |
| `yRightTitle` | `string` | – | Title beside the right axis. `yTitle` names the left one. With one axis only, that axis takes the title of its side. |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `stackedColumns` | `boolean` | `false` | Pile the `column` series on each other instead of grouping them side by side; the columns of each axis stack apart. |
| `labels` | `Partial<CommonChartLabels & MixedChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `mixedChart` and `chart` and the English defaults. |

Types: [`MixedChartSeries`](#mixedchartseries-type), [`ChartReferenceLine`](#chartreferenceline-type), [`ChartReferenceBand`](#chartreferenceband-type), [`CommonChartLabels`](#commonchartlabels-type), [`MixedChartLabels`](#mixedchartlabels-type).

### MixedChartSeries (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | Its name in the tooltip and the legend. |
| `type` | `'line'`, `'column'`, `'area'` | **required** | `column` draws bars, `line` draws a line over them, `area` fills under a line, behind the bars. |
| `data` | `number[]` | **required** | One value per category, in the order of `categories`. |
| `axis` | `'left'`, `'right'` | `'left'` | The y axis the series is read on. Any `right` series adds a second axis. Default `left`. |

## RadarChart

Two profiles on the same axes.

```tsx
import { RadarChart } from '@sckyzo/cosmos-charts';

export const NodeProfiles = () => (
  <RadarChart
    ariaLabel="Two kinds of nodes"
    height={280}
    max={100}
    categories={['CPU', 'Memory', 'Disk', 'Network', 'GPU']}
    series={[
      { name: 'Compute', data: [90, 60, 40, 70, 10] },
      { name: 'GPU', data: [50, 70, 45, 80, 95] },
    ]}
  />
);
```

[Charts/Radar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-radar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `340` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `series` | `{ name: string; data: number[]; }[]` | **required** | One polygon per series; one value per category, in the same order. |
| `categories` | `string[]` | **required** | The axes, clockwise from the top. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatValue` | `(value: number) => string` | – | Format the scale labels and the tooltip values. |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `max` | `number` | – | Top of the scale, e.g. 100 for scores. Default: rounded up from the data. |
| `showScale` | `boolean` | `false` | Write the scale on the polygons (0, 20 … 100). Default off: the labels sit on the polygons and the tooltip gives the values. `max` and `formatValue` still apply. |
| `labels` | `Partial<CommonChartLabels & RadarChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `radarChart` and `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type), [`RadarChartLabels`](#radarchartlabels-type).

## RadialBarChart

A few shares, each as a ring.

```tsx
import { RadialBarChart } from '@sckyzo/cosmos-charts';

export const Quotas = () => (
  <RadialBarChart
    ariaLabel="Quotas used"
    height={260}
    names={['Climate', 'Genomics', 'Render']}
    series={[72, 91, 38]}
    formatValue={(value) => `${value}%`}
  />
);
```

[Charts/Radial Bar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-radial-bar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `series` | `number[]` | **required** | The value of each ring, from 0 to 100, the outer ring first. The center writes their average. |
| `names` | `string[]` | **required** | The name of each ring, in the order of `series`. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatValue` | `(value: number) => string` | `78%`\* | Format the ring values and their average, on the 0–100 scale of the rings. Default: `78%`. |
| `labels` | `Partial<CommonChartLabels & RadialBarChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `radialBarChart` and `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type), [`RadialBarChartLabels`](#radialbarchartlabels-type).

## RangeBarChart

What ran when: each bar goes from a start to an end, as timestamps.

```tsx
import { RangeBarChart } from '@sckyzo/cosmos-charts';

const at = (hour: number) => Date.UTC(2027, 0, 1, hour);

export const NodePlanning = () => (
  <RangeBarChart
    ariaLabel="Jobs of two nodes"
    height={200}
    series={[
      {
        name: 'Jobs',
        data: [
          { x: 'node-a01', y: [at(8), at(12)] },
          { x: 'node-a02', y: [at(10), at(17)] },
        ],
      },
    ]}
    formatDate={(time) => new Date(time).toISOString().slice(11, 16)}
  />
);
```

[Charts/Range Bar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-range-bar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false`\* | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |
| `series` | `{ name: string; data: RangeBarPoint[]; }[]` | **required** | One series per kind of range (maintenance, deploy, incident…), drawn on a time axis. |
| `groupRows` | `boolean` | `false` | Draw every series of a row on one lane, instead of one lane per series. |
| `colors` | `string[]` | – | Override the default Cosmos palette. |
| `formatDate` | `(timestamp: number) => string` | `14 Oct, 02:00`\* | Format the start and end times in the tooltip. Default: `14 Oct, 02:00`, in UTC like the axis. |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `labels` | `Partial<CommonChartLabels & RangeBarChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `rangeBarChart` and `chart` and the English defaults. |

Types: [`RangeBarPoint`](#rangebarpoint-type), [`ChartReferenceLine`](#chartreferenceline-type), [`ChartReferenceBand`](#chartreferenceband-type), [`CommonChartLabels`](#commonchartlabels-type), [`RangeBarChartLabels`](#rangebarchartlabels-type).

### RangeBarPoint (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `string` | **required** | Row label: the service, rack or host the range belongs to. |
| `y` | `[ number, number ]` | **required** | Start and end, as timestamps in milliseconds. |

## RealtimeChart

A value read every second, over the last minute. `generator` gives the next one.

```tsx
import { RealtimeChart } from '@sckyzo/cosmos-charts';

export const LiveLoad = ({ read = () => 50 + Math.random() * 30 }: { read?: () => number }) => (
  <RealtimeChart
    ariaLabel="Load, live"
    height={220}
    generator={read}
    intervalMs={1000}
    windowSize={60}
    min={0}
    max={100}
    warnThreshold={75}
    critThreshold={90}
    formatValue={(value) => `${Math.round(value)}%`}
  />
);
```

[Charts/Realtime in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-realtime--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `240` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `generator` | `() => number` | – | Called at each interval for the next sample. Default: a random walk from 50, between 20 and 95. |
| `intervalMs` | `number` | `2000` | Interval in ms — defaults to 2000. |
| `windowSize` | `number` | `30` | How many samples the chart shows: a new one pushes the oldest out. |
| `min` | `number` | `0` | Bottom of the y axis. Default 0. |
| `max` | `number` | `100` | Top of the y axis, above `min`. Default 100. |
| `warnThreshold` | `number` | `70` | Where the warning line sits, in the units of the y axis. `labels.warn` is written on it. |
| `critThreshold` | `number` | `85` | Where the critical line sits, in the units of the y axis. `labels.crit` is written on it. |
| `showTimeAxis` | `boolean` | `false` | Label the x axis with the time of each sample (`14:03:25`, in local time), and the tooltip with it, and `xTitle` has an axis to name. Default off: no x axis. |
| `formatValue` | `(value: number) => string` | – | Format the y-axis labels and the tooltip values. |
| `labels` | `Partial<CommonChartLabels & RealtimeChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `realtimeChart` and `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type), [`RealtimeChartLabels`](#realtimechartlabels-type).

## ScatterChart

Points on two numeric axes, e.g. latency against load, one point per node.

Two values of each thing, to see whether they go together.

```tsx
import { ScatterChart } from '@sckyzo/cosmos-charts';

export const MemoryAndTime = () => (
  <ScatterChart
    ariaLabel="Jobs by memory and time"
    height={260}
    xTitle="Memory (GB)"
    yTitle="Time (h)"
    series={[
      {
        name: 'Jobs',
        data: [
          { x: 8, y: 1.2, label: 'Job 4821' },
          { x: 32, y: 3.8, label: 'Job 4822' },
          { x: 64, y: 7.1, label: 'Job 4823' },
        ],
      },
    ]}
  />
);
```

[Charts/Scatter & Bubble in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-scatter-bubble--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | – | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'`\* | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'top'`\* | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false`\* | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |
| `xTitle` | `string` | – | Title under the x-axis. Also labels the x value in the tooltip (default `x`). |
| `yTitle` | `string` | – | Title beside the y-axis. Also labels the y value in the tooltip (default `y`). |
| `colors` | `string[]` | – | Override the default Cosmos palette, one color per series. |
| `formatX` | `(value: number) => string` | – | Format the x-axis labels and the tooltip's x value (default: at most two decimals). |
| `formatY` | `(value: number) => string` | – | Format the y-axis labels and the tooltip's y value (default: at most two decimals). |
| `showLegend` | `boolean` | – | Show the legend (auto-true when 2+ series). |
| `series` | `{ name: string; data: ScatterPoint[]; }[]` | **required** | The points of each series, in a color of its own, named in the tooltip and the legend. |
| `labels` | `Partial<CommonChartLabels & ScatterChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `scatterChart` and `chart` and the English defaults. |

Types: [`ScatterPoint`](#scatterpoint-type), [`ChartReferenceLine`](#chartreferenceline-type), [`ChartReferenceBand`](#chartreferenceband-type), [`CommonChartLabels`](#commonchartlabels-type), [`ScatterChartLabels`](#scatterchartlabels-type).

### ScatterPoint (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `number` | **required** | Where the point sits on the x-axis. |
| `y` | `number` | **required** | Where the point sits on the y-axis. |
| `label` | `string` | – | Names the point in the tooltip title: a node, a host, a rack. |

## SemiCircleGauge

One value between two limits, in the warning color from `warnAt` and the critical one from `critAt`. `StrokedGauge` and `GradientRadial` draw the same value as a dial and as a ring.

```tsx
import { GradientRadial, SemiCircleGauge, StrokedGauge } from '@sckyzo/cosmos-charts';

const percent = (value: number) => `${value}%`;

export const MemoryGauges = () => (
  <div className="grid gap-6 sm:grid-cols-3">
    <SemiCircleGauge
      ariaLabel="Memory"
      label="Memory"
      value={82}
      warnAt={75}
      critAt={90}
      showZones
      formatValue={percent}
    />
    <StrokedGauge ariaLabel="Load" label="Load" value={64} formatValue={percent} />
    <GradientRadial ariaLabel="Disk" label="Disk" value={47} formatValue={percent} />
  </div>
);
```

[Charts/Gauges in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-gauges--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `value` | `number` | **required** | The value, written in the gauge, and drawn as an arc from `min` to `max`. |
| `label` | `string` | `''` | Text under the value, which also names the gauge. None when omitted. |
| `color` | `string` | – | Color of the arc. Default: the accent, or the theme's status colors when `warnAt` or `critAt` is set. |
| `min` | `number` | `0` | Value at the start of the arc. Default 0. |
| `max` | `number` | `100` | Value at the end of the arc, above `min`. Default 100. Out of range, the arc stops at an end. |
| `warnAt` | `number` | – | Value from which the arc turns to the theme's warning color. Setting it (or `critAt`) colors the arc by status: the theme's success color below, the warning color from `warnAt`, the critical color from `critAt`. Without either, the arc keeps one color, so a gauge where higher is better (an uptime, a score) does not turn red. |
| `critAt` | `number` | – | Value from which the arc turns to the theme's critical color. See `warnAt`. |
| `formatValue` | `(value: number) => string` | `67%`\* | Format the center value, from `value` itself (not its share of the range), and the `showRange` labels. Default: `67%`. |
| `showRange` | `boolean` | `false` | Write `min` and `max`, formatted, under the two ends of the arc. Default off. |
| `target` | `number` | – | A goal on the scale of `min`–`max`, drawn as a mark across the arc. Out of range, the mark stops at an end of the arc, as the arc does. The target, formatted by `formatValue`, is read after the value in the name of the gauge. |
| `showZones` | `boolean` | `false` | Draw the zones `warnAt` and `critAt` cut on the track, under the arc: the theme's success color up to `warnAt`, its warning color up to `critAt`, its critical color after it, as tints the arc stands out from. With one threshold the track has the two zones it cuts, with none no zone. The thresholds join the name of the gauge, after the target. Default off. |
| `showNeedle` | `boolean` | `false` | Make the gauge a dial: no arc for the value, but a needle on a hub at the center of the half circle, pointing at the value on the scale of `min`–`max` (out of range, it stops at an end). The track is the plain one, or the zones with `showZones`, which `warnAt` and `critAt` cut: the value no longer colors an arc, so `color` has nothing to color. The value and its label are written under the hub, where the needle never crosses them, and under the range labels when `showRange` is on. A dial takes 180px of `height` by default, for the room they take. Default off. |
| `height` | `number` | – | The most the gauge takes, in pixels (default 120, 180 with `showNeedle`). The arc is as wide as the box allows, up to this height: in a narrower box the gauge is shorter, never taller. |
| `labels` | `Partial<CommonChartLabels & SemiCircleGaugeLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `semiCircleGauge` and `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type), [`SemiCircleGaugeLabels`](#semicirclegaugelabels-type).

## Sparkline

```tsx
import { Sparkline } from '@sckyzo/cosmos-charts';
```

Used in the example of [`KpiCard`](data.md#kpicard).

[Charts/Sparkline in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-sparkline--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `60` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `data` | `number[]` | **required** | The values, oldest first, spread evenly over the width. |
| `color` | `string` | – | A CSS color. Default: the accent. |
| `variant` | `'line'`, `'area'`, `'bar'` | `'area'` | `area` (default), `line`, or `bar`: narrow columns in `color`, the ones below zero in the danger color under a dashed zero line. |
| `buckets` | `number` | – | Averages a long series into at most this many points, so it reads as a trend and not as noise: 360 samples in a small tile with `buckets={30}` draw 30 points of 12 samples each. The scale and the tooltip follow the averages, so the last point is not the newest sample, and `formatValue` should round. A series of `buckets` points or fewer is drawn as it is. Default: every point. |
| `strokeWidth` | `number` | `2` | Width of the line in pixels, for `line` and `area` (`bar` draws none). Default 2. |
| `label` | `string` | `value`\* | Names the value in the tooltip. Default `value`. Drawn as plain text. |
| `formatValue` | `(value: number) => string` | – | Format the tooltip value (default `String`). |
| `min` | `number` | – | Bottom of the scale. Default: the lowest value drawn, so each sparkline fills its height; for `bar`, the lower of 0 and the lowest value, since a bar scale that does not start at zero exaggerates the differences. Set the same `min` and `max` on sparklines that are read against each other. |
| `max` | `number` | – | Top of the scale. Default: the highest value drawn (for `bar`, at least 0). |
| `referenceLines` | `ChartReferenceProps['referenceLines']` | – | Lines across the plot at a value, such as the level a metric warns at: `{ value, label?, name?, intent?, dashed? }`, as on the other charts. Two differences: they are thin (1 wide, dashed `3 3`) to suit a small chart, and they never move the scale. A line outside the scale (of the values drawn, or the pinned `min` and `max`) is not drawn. There are no bands. |
| `referenceLinesInTooltip` | `ChartReferenceProps['referenceLinesInTooltip']` | – | List the reference lines in the tooltip, under the value: the name of each, its color and its value through `formatValue`. A line outside the scale is not drawn but is listed. Default off. |
| `labels` | `Partial<CommonChartLabels & SparklineLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `sparkline` and `chart` and the English defaults. |

Types: [`ChartReferenceProps`](#chartreferenceprops-type), [`CommonChartLabels`](#commonchartlabels-type), [`SparklineLabels`](#sparklinelabels-type).

### ChartReferenceProps (type)

Props of the charts that can draw lines and bands at values of their value axis.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `referenceLines` | `ChartReferenceLine[]` | – | Lines across the plot at a value of the value axis: the vertical axis, or the horizontal one on a chart of horizontal bars. A line outside the data makes the axis reach it. On `MixedChart` they read the left axis (the right one when no series is on the left). Drawn above the series. |
| `referenceLinesInTooltip` | `boolean` | `false` | List the reference lines in the tooltip, under the values of the point: the name of each, its color and its value, written like the other values of the tooltip that are on its axis. Default off. |
| `referenceBands` | `ChartReferenceBand[]` | – | Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. |

## StrokedGauge

```tsx
import { StrokedGauge } from '@sckyzo/cosmos-charts';
```

Used in the example of [`SemiCircleGauge`](#semicirclegauge).

[Charts/Gauges in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-gauges--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `280` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `value` | `number` | **required** | The value, written in the center, and drawn as an arc from `min` to `max`. |
| `label` | `string` | `''` | Text under the value, which also names the gauge. None when omitted. |
| `color` | `string` | – | Color of the arc. Default: the accent. |
| `min` | `number` | `0` | Value at the start of the arc. Default 0. |
| `max` | `number` | `100` | Value at the end of the arc, above `min`. Default 100. Out of range, the arc stops at an end. |
| `formatValue` | `(value: number) => string` | `92%`\* | Format the center value, from `value` itself (not its share of the range). Default: `92%`. |
| `labels` | `Partial<CommonChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `chart` and the English defaults. |

Types: [`CommonChartLabels`](#commonchartlabels-type).

## SunburstChart

A whole split in parts, and each part again. A click on a sector selects its path.

```tsx
import { useState } from 'react';
import { SunburstChart } from '@sckyzo/cosmos-charts';

export function DiskTree() {
  const [path, setPath] = useState<string[]>([]);
  return (
    <>
      <SunburstChart
        ariaLabel="Disk by project"
        height={280}
        data={[
          {
            name: 'Genomics',
            children: [
              { name: 'Raw', value: 52 },
              { name: 'Results', value: 35 },
            ],
          },
          { name: 'Climate', value: 42 },
        ]}
        formatValue={(value) => `${value} TB`}
        selected={path}
        onSelect={setPath}
      />
      <p>{path.join(' / ') || 'All projects'}</p>
    </>
  );
}
```

[Charts/Sunburst in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-sunburst--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `height` | `number \| string` | – | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `heightOf` | `'chart'`, `'plot'` | `'chart'` | What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than `height` by what the legend takes, and the plot stays the same in a narrow card or with more series. `height` is then a length, not a percentage. No effect with the legend on `left` or `right`, or without one. |
| `legendPosition` | `'top'`, `'right'`, `'bottom'`, `'left'` | `'right'` | The side of the plot the legend sits on. Default `top` (`bottom` on `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says otherwise for `top` and `bottom`). |
| `data` | `SunburstNode[]` | **required** | The first ring: its nodes share the whole circle by their values, and each node shares its arc among its `children`, ring after ring outward. There is no single root; the sum of the first ring is the total. A node with children takes the sum of theirs, and a `value` set on it is ignored. A value that is not a positive finite number counts as none, and a node with none has no arc. Four levels read well; more are drawn. Names should be unique among siblings: a selection is a path of names. |
| `colors` | `string[]` | – | One color per node of the first ring, cycling; the rings after it are lighter steps of it. Default: the Cosmos palette. |
| `formatValue` | `(value: number) => string` | `String` | Format the values, in the center, the tooltip and the legend. Default `String`. |
| `centerLabel` | `string` | – | The small text under the center value, in place of "Total". Drawn as plain text. |
| `centerValue` | `string` | – | The center value, in place of the total (which `formatValue` formats). Drawn as plain text. |
| `legendValues` | `boolean` | `false` | Write each branch's value (through `formatValue`) and its share of the total in the legend, in whole percents that add up to 100. The figures keep the whole data: hiding a branch does not move the others' share. |
| `onSelect` | `(path: string[]) => void` | – | Called with the path of a sector, the names from the first ring, when it is clicked, or when Enter or Space is pressed on the one the keyboard is on; with `[]` when the selected sector is picked again, or Escape is pressed. It makes the sectors selectable: without it, the chart only shows. |
| `selected` | `string[]` | – | The selected sector, as a path of names; `[]` for none. The selected sector keeps its color with the sectors it belongs to and contains, and the rest fades. Only `undefined` leaves the chart to hold its own selection. |
| `defaultSelected` | `string[]` | – | The sector selected at first, while the chart holds its own selection. |
| `labels` | `Partial<CommonChartLabels & SunburstChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `sunburstChart` and `chart` and the English defaults. |

Types: [`SunburstNode`](#sunburstnode-type), [`CommonChartLabels`](#commonchartlabels-type), [`SunburstChartLabels`](#sunburstchartlabels-type).

### SunburstNode (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | The text of the arc, and its name in the tooltip. |
| `value` | `number` | – | The value of a node with no children. A node with children takes the sum of theirs. |
| `children` | `SunburstNode[]` | – | The nodes of the next ring, which share the arc of this one. None: the node is the last of its branch. |

## TreemapChart

The parts of a whole as tiles, for more parts than a donut can hold.

```tsx
import { TreemapChart } from '@sckyzo/cosmos-charts';

export const DiskTiles = () => (
  <TreemapChart
    ariaLabel="Disk by project"
    height={260}
    series={[
      {
        data: [
          { x: 'Genomics', y: 87 },
          { x: 'Climate', y: 42 },
          { x: 'Physics', y: 31 },
          { x: 'Render', y: 12 },
        ],
      },
    ]}
    formatValue={(value) => `${value} TB`}
    showValues
  />
);
```

[Charts/Treemap in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-treemap--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `'100%'` | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `series` | `{ name?: string; data: TreemapDatum[]; }[]` | **required** | The tiles. Several series are drawn as groups, each under its `name`. |
| `colors` | `string[]` | – | Override the default Cosmos palette. Tiles are colored by name, in the order the names first appear: one name keeps its color in every group. |
| `formatValue` | `(value: number) => string` | `String` | Format the values in the tooltip and on the tiles. |
| `showValues` | `boolean` | `false` | Write each tile's value, formatted, under its name. Default off: the name alone, and the value in the tooltip. |
| `labels` | `Partial<CommonChartLabels & TreemapChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `treemapChart` and `chart` and the English defaults. |

Types: [`TreemapDatum`](#treemapdatum-type), [`CommonChartLabels`](#commonchartlabels-type), [`TreemapChartLabels`](#treemapchartlabels-type).

### TreemapDatum (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `x` | `string` | **required** | The name of the tile. Two tiles of one name share a color. |
| `y` | `number` | **required** | Its value, which its area is in proportion to. Zero and less draw no tile. |

## WaterfallChart

How a total came to be: what was added, what was taken away.

```tsx
import { WaterfallChart } from '@sckyzo/cosmos-charts';

export const Budget = () => (
  <WaterfallChart
    ariaLabel="Hours of the quarter"
    height={260}
    data={[
      { label: 'Granted', value: 1000 },
      { label: 'Added', value: 250 },
      { label: 'Used', value: -820 },
      { label: 'Left', kind: 'total' },
    ]}
    showLabels
  />
);
```

[Charts/Waterfall Chart in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-waterfall-chart--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `number \| string` | `320` | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `children` | `ReactNode` | – | [Recharts](https://recharts.github.io/) elements drawn inside the chart, after the ones the wrapper builds: a `ReferenceLine` for a threshold, a `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and axes, so a reference line takes a `y` in the units of the series.<br>Add `recharts` at the version this package depends on (`3.11.3`): two copies of it do not share a chart's context. Colors take CSS variables (`stroke="var(--color-status-warn)"`), which follow the theme. |
| `loading` | `boolean` | `false`\* | Draws a skeleton of the chart's height in place of the chart, while the data is on its way: a busy group named by `ariaLabel` and the word "loading", still under `prefers-reduced-motion`. It wins over the empty message and over any data given. Default off. |
| `xTitle` | `string` | – | Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. |
| `yTitle` | `string` | – | Title beside the vertical axis, such as "Requests / s". Drawn as plain text. |
| `data` | `WaterfallDatum[]` | **required** | The bars, left to right. A step (default) carries a signed `value`. A `subtotal` is drawn from 0 to the running total at that point. A `total` is drawn the same way, and a `value` on it sets the running total to it: an opening balance, or a known balance mid-walk. |
| `formatValue` | `(value: number) => string` | `String` | Format the value axis, the labels and the tooltip. The sign of a step is written apart: the function gets the magnitude. |
| `showLabels` | `boolean` | – | Write the value above each bar. Default: on with 12 bars or fewer in a chart at least 480px wide, off otherwise (the values stay in the tooltip and the keyboard walk). |
| `showConnectors` | `boolean` | `true` | Dashed lines from the top of a bar to the next one. Default true. |
| `colors` | `{ positive?: string; negative?: string; total?: string; }` | – | Override the colors: increases, decreases, totals and subtotals. Defaults: the theme's success, error and accent. |
| `labels` | `Partial<CommonChartLabels & WaterfallChartLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `waterfallChart` and `chart` and the English defaults. |

Types: [`WaterfallDatum`](#waterfalldatum-type), [`CommonChartLabels`](#commonchartlabels-type), [`WaterfallChartLabels`](#waterfallchartlabels-type).

### WaterfallDatum (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The text of the bar on the category axis, cut there past 14 characters. |
| `value` | `number` | – | A step: the signed change. A total: sets the running total to it (an opening balance). |
| `kind` | `'step'`, `'subtotal'`, `'total'` | `'step'` | Default `step`. `subtotal` and `total` are drawn from 0 to the running total. |

## WorldMap

Countries colored by value, with a city on top. The shapes come from a file the app loads, here `countries-110m.json` of the `world-atlas` package, put in its public folder.

```tsx
import { useEffect, useState, type ComponentProps } from 'react';
import { Spinner } from '@sckyzo/cosmos-react';
import { WorldMap } from '@sckyzo/cosmos-charts';

type Geography = ComponentProps<typeof WorldMap>['geography'];

export function UsersByCountry() {
  const [geography, setGeography] = useState<Geography>();
  useEffect(() => {
    fetch('/countries-110m.json')
      .then((response) => response.json())
      .then(setGeography);
  }, []);

  if (!geography) return <Spinner />;
  return (
    <WorldMap
      ariaLabel="Users by country"
      label="users"
      geography={geography}
      data={{ FR: 1640, DE: 2130, US: 4820 }}
      markers={[{ id: 'par', label: 'Paris', coordinates: [2.35, 48.86], value: 620 }]}
    />
  );
}
```

[Charts/World Map in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/charts-world-map--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `number \| string` | `100%`\* | In pixels, or a CSS length, never wider than the parent. Default `100%`. |
| `height` | `number \| string` | – | In pixels, or a CSS length. A percentage needs a parent with a height of its own. |
| `ariaLabel` | `string` | – | Name screen readers read for the chart, such as "CPU usage per hour". Without it, the chart is named from its type and its series. |
| `data` | `Record<string, number>` | **required** | The value of each country, keyed by ISO 3166-1 alpha-2 code in upper case (`FR`, `US`). A code the `geography` does not hold is not drawn, and a value that is not a finite number counts as none. |
| `geography` | `Topology` | **required** | The map: a TopoJSON `Topology` with a `countries` object, such as `world-atlas/countries-110m.json` or `countries-50m.json`. The package ships no map data. A country is a feature whose `id` is its ISO 3166-1 numeric code and whose `properties.name` is the name the tooltip and the reading table give; a feature without an id (Kosovo) is drawn and never takes a value. Antarctica is left out. |
| `formatValue` | `(value: number) => string` | `String` | Format the values, in the tooltip, the legend and the table. Default `String`. |
| `label` | `string` | `labels.value`\* | Names the value in the tooltip, such as `visitors`. Default `labels.value`, `Value`. |
| `min` | `number` | – | Clamp the values to this end before the color steps are cut: a value under `min` counts as `min`. The legend starts at `min`. Default: the lowest value. |
| `max` | `number` | – | Clamp the values to this end before the color steps are cut: a value over `max` counts as `max`. Default: no limit. |
| `showLegend` | `boolean` | `true` | Show the legend: the lower bound of each step, and a swatch for countries without data. Default true. Never shown without a value to draw. |
| `onSelect` | `(code: string) => void` | – | Called with the code of a country that has a value when it is clicked, or when Enter or Space is pressed on the one the keyboard is on. Without it, the map only shows. |
| `markers` | `WorldMapMarker[]` | – | Points on the map, drawn as bubbles above the countries and the routes, the smallest on top. The radius is in screen pixels (a sixtieth of the width of the map, from 6 to 16px, for the largest value), so a map in a narrow box keeps readable markers. Each has a touch target of 24px at least. A marker is not drawn when its position is not on the globe. |
| `routes` | `WorldMapRoute[]` | – | Lines between two points: great circles, the shortest way on the globe, which a projection draws as a curve and cuts at the antimeridian. They are drawn under the markers, with a width that follows the value. A route that names a marker `markers` does not hold, that has an end off the globe, or that starts where it ends, is not drawn. Hover and the keyboard read a route; it cannot be clicked. |
| `onMarkerSelect` | `(marker: WorldMapMarker) => void` | – | Called with a marker when it is clicked, or when Enter or Space is pressed on the one the keyboard is on. Without it, the markers only show. |
| `labels` | `Partial<CommonChartLabels & WorldMapLabels>` | – | The texts it writes, over `ChartLabelsProvider`'s `worldMap` and `chart` and the English defaults. |

Types: [`WorldMapMarker`](#worldmapmarker-type), [`WorldMapRoute`](#worldmaproute-type), [`CommonChartLabels`](#commonchartlabels-type), [`WorldMapLabels`](#worldmaplabels-type).

### WorldMapMarker (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Names the marker: a route's `from` and `to` point at it by this. Keep it unique: of two markers with the same `id`, the first is drawn. |
| `coordinates` | `[ longitude: number, latitude: number ]` | **required** | Where the marker sits: longitude, then latitude, in degrees (`[2.35, 48.86]` is Paris). A marker whose position is not on the globe is not drawn. |
| `label` | `string` | **required** | What the marker is called: the title of its tooltip, what a screen reader reads and the row of the reading table. Drawn as plain text. |
| `value` | `number` | – | The area of the bubble, and the figure in its tooltip (through `formatValue`, named by the map's `label`). Without one, or with a value that is not a finite number, the marker is a dot of the smallest size and its tooltip gives the name alone. |
| `intent` | `'neutral'`, `'warning'`, `'danger'`, `'success'` | – | Draws the marker in a status color of the theme. Default: the second series color, which is never one of the five steps of the countries. |

### WorldMapRoute (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `from` | `string \| [ longitude: number, latitude: number ]` | **required** | Where the route starts: the `id` of a marker, or a position (longitude, then latitude). |
| `to` | `string \| [ longitude: number, latitude: number ]` | **required** | Where the route ends: the `id` of a marker, or a position. |
| `value` | `number` | – | The width of the line, and the figure in the tooltip (through `formatValue`, named by the map's `label`). Without one, the narrowest line. |
| `label` | `string` | `Rotterdam → New York` | The title of the tooltip, and the name a screen reader reads. Default: `Rotterdam → New York` from the names of the markers at its ends, or from the coordinates of an end that is a position. Drawn as plain text. |
