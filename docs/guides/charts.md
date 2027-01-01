# Charts

`@sckyzo/cosmos-charts` holds the chart wrappers of Cosmos: opinionated charts themed for the
design system and drawn with [Recharts](https://recharts.github.io/). It is a package of its own,
so that `@sckyzo/cosmos-react` consumers who don't render charts don't ship a chart library.
Every chart has a page in the Storybook, in the
[Charts](https://sckyzo.github.io/cosmos/?path=/docs/charts-line-area--docs) group.

Each chart is a module of its own and the package declares no side effects, so a bundler ships the
charts you import and leaves the others out: `import { DonutChart } from '@sckyzo/cosmos-charts'`
brings the donut, not the line or bar charts. `recharts` is a dependency of the package, installed
with it. So are `d3-geo` and `topojson-client`, which only `WorldMap` loads: a bundler leaves them
out unless you import it.

## Install

```bash
npm install @sckyzo/cosmos-charts
```

The charts also need the styles of the other packages: follow
[Getting started](../getting-started.md) first. Then point Tailwind at this package too, in the
CSS file that imports it, next to the `@source` line for `@sckyzo/cosmos-react`. A few charts
carry Tailwind 4 classes (the legend's focus ring, the calendar's shades in a dark theme, the pulse of
a loading skeleton), and without this line they are not generated.

```css
@source '../node_modules/@sckyzo/cosmos-charts/dist/**/*.{js,cjs}';
```

The three Cosmos packages share one version number: install the same version of
`@sckyzo/cosmos-charts` as of `@sckyzo/cosmos-react` and `@sckyzo/cosmos-theme`. The package asks
for React 19 as a peer dependency.

## How the charts are drawn

Every chart is drawn with Recharts, except `HeatmapChart`, `CalendarChart` and `FunnelChart`, drawn in HTML and SVG (Recharts has no heatmap, and its bars cannot be joined by a flow), `WorldMap`, an SVG of its own (Recharts has no map), and `SunburstChart`, an SVG of its own too (the Recharts sunburst has no way to focus a sector or to fit a name to its arc). The rules every chart follows:

- **Colors are CSS variables** handed straight to the SVG, with a hex fallback: a theme, accent or text size switch on `<html>` repaints the chart with no observer and no redraw. `@sckyzo/cosmos-theme` always emits what the charts read (`--color-brand-500`, the status and semantic colors, `--color-chart-2` to `--color-chart-8`).
- **The default palette** is the accent, then seven hues. Each accent lists its own seven in the theme CSS, skipping the hues that look like it (the teal accent has no teal series), and none of the first four reads as a status. `colors` overrides it.
- **Text** is 12px at the normal text size and follows the text size setting; the font is inherited, and the axes make room for their labels again once a web font has loaded.
- **The tooltip and the legend are React**: a series name, a category or a title with markup shows as written. The legend keeps the series order, and an item is a button that hides and shows its series (Enter and Space work).
- **`children`** takes Recharts elements drawn inside the chart, after the ones it builds, for what a chart has no prop for.

```tsx
import { ReferenceLine } from 'recharts';
import { LineAreaChart } from '@sckyzo/cosmos-charts';

<LineAreaChart series={series} categories={hours} yTitle="CPU usage (%)">
  <ReferenceLine y={80} stroke="var(--color-status-warn)" strokeDasharray="6 4" />
</LineAreaChart>;
```

`children` reads the chart's data and axes, so a `y` is in the units of the series. Add `recharts` to your app at the version this package depends on (its `package.json`; `3.11.3` from 0.18.0, `3.10.1` before): two copies of Recharts do not share a chart's context, and the elements would not find it. Pass CSS variables for colors (`var(--color-status-warn)`) and they follow the theme.

Animation is short (500 ms) and off under `prefers-reduced-motion`. A chart fills the width it is given and never widens its parent (`width` caps it).

## Use

```tsx
import { LineAreaChart } from '@sckyzo/cosmos-charts';

<LineAreaChart
  series={[{ name: 'CPU', data: [12, 19, 23, 31, 22, 18, 25] }]}
  categories={['00h', '04h', '08h', '12h', '16h', '20h', '24h']}
/>;
```

The default palette is eight categorical colors, the accent first and then hues apart from each other (cyan, violet, pink, slate, orange, teal, lime): green, amber and red are kept out of the first four places so that series never read as statuses, and treemap tiles take their color from their name. A chart whose series are statuses passes the status colors as `colors`: `['var(--color-success-500)', 'var(--color-warning-500)', 'var(--color-error-500)']`, or `--color-status-ok`, `--color-status-warn` and `--color-status-crit` for the monitoring statuses, which the gauges and the `success`, `warning` and `danger` reference lines use. Without the theme CSS, the charts fall back to the hex values of `COSMOS_PALETTE`; `COSMOS_BRAND` is the default blue, and `readableOn(color)` picks the white or black text that reads on a `#rrggbb` color.

To draw a legend of your own, or a mark in the color of a series, take `seriesColor(index)` (0 is the first series): the CSS color the charts use, such as `var(--color-chart-2, #06b6d4)`, which follows the theme and the accent. Give it the chart's `colors` as a second argument when the chart has some. Take `COSMOS_PALETTE` only where a CSS variable cannot go (a canvas, an email, an exported file, `readableOn`): its hex values are fixed, and are those of the blue accent.

Most charts take `colors`, which overrides the Cosmos palette, and `formatValue`, which formats the values in their labels and tooltips (a unit, a precision). `formatValue` can be any function: a new one on every render redraws nothing. The gauges (`GradientRadial`, `SemiCircleGauge`, `StrokedGauge`) also take `min` and `max` (default 0 and 100), a `color` for the arc (the accent by default; on `GradientRadial` the color the arc starts from), and show a percent unless given a `formatValue`. A gauge is an image named by its label and value (`ariaLabel` replaces the label in the name). `SemiCircleGauge` keeps the accent unless given `warnAt` or `critAt`, in the units of the value, which color its arc by status: the theme's success color below `warnAt`, its warning color from `warnAt` and its critical color from `critAt` (`color` replaces either). It also takes `showRange`, which writes `min` and `max` under the ends of its arc, and its `height` (a number of pixels, 120 by default) is the most it takes: the arc is as wide as its box allows, up to that height. It draws a mark across its arc at `target` (a value on the scale of `min` and `max`, stopped at an end when out of range), over the arc, the zones and the needle so it stays in sight once the value reaches the target, and the target joins its name after the value (`Load: 67%, target 80%`). Two more props are off by default, so a gauge keeps its look unless asked: `showZones` draws on the track the zones `warnAt` and `critAt` cut, under the arc and as tints of the theme's success, warning and critical colors (one threshold gives two zones, none gives no zone), and the thresholds join the name after the target (`CPU: 78%, warning from 70%, critical from 90%`) so the zones are not known by color alone; `showNeedle` makes the gauge a dial: no arc for the value, but a needle on a hub at the center of the half circle, pointing at the value on the scale of `min` and `max` (stopped at an end when out of range), over the plain track or over the zones when `showZones` is on (`color` and the status color of the arc have nothing to color, and `warnAt` and `critAt` only cut zones). The needle and the hub are in the text color of the theme. The value and its label are written under the hub, so the needle never crosses them, at any width, and under the range labels when `showRange` is on; that takes room under the arc, so a dial takes 180px of `height` by default, where a plain gauge takes 120. The name is the same with or without it. They combine with each other, with `target` and with `showRange`.

The charts with a horizontal and a vertical axis (`LineAreaChart`, `BarChart`, `MixedChart`, `HeatmapChart`, `BoxPlotChart`, `RangeBarChart`, `RealtimeChart`, `ScatterChart`, `BubbleChart` and `WaterfallChart`) take `xTitle`, drawn under the horizontal axis, and `yTitle`, drawn beside the vertical one, as plain text: a horizontal `BarChart` puts its values on the horizontal axis. `MixedChart` also takes `yRightTitle` for its second axis. Its series are `column`, `line` or `area` (a filled line, behind the columns), and `stackedColumns` piles the columns on each other, apart on each axis. `RealtimeChart` only has an x axis with `showTimeAxis`.

`LineAreaChart`, `BarChart`, `MixedChart`, `ScatterChart`, `BubbleChart`, `BoxPlotChart` and `RangeBarChart` take `referenceLines` and `referenceBands`, and `Sparkline` takes `referenceLines`: `{ value, label?, name?, intent?, dashed? }` draws a line across the plot at a value of the value axis, `{ from, to, label?, intent? }` shades the plot between two values, behind the series. The value axis is the vertical one, the horizontal one on horizontal bars and boxes, and the time axis of `RangeBarChart` (the values are timestamps in milliseconds); `MixedChart` reads its left axis, or its right one when no series is on the left. `intent` (`neutral`, the default, `warning`, `danger` or `success`) picks the color from the theme, so a theme switch repaints it; a label is plain text that follows the text size. A band's label sits at its bottom left and a line's at its top right, so a line drawn in a band never covers the band's label. `referenceLinesInTooltip` (off by default) also lists the lines in the tooltip, under the values of the point: the color of each, its name (`name`, else `label`) and its value, written like the tooltip's other values on that axis (`formatDate` on `RangeBarChart`). Give a line a `name` when its `label` already says the value, or when it draws none. A mark outside the data makes the axis reach it. On a `Sparkline` the lines are thin (1 wide, dashed `3 3`) and never move its scale: a line outside the values drawn, or outside a pinned `min` and `max`, is not drawn. The tooltip lists it all the same. `Sparkline` takes no bands. For a diagonal line, a vertical one or anything else, `children` takes a Recharts `ReferenceLine`.

`LineAreaChart` draws an area under each line; `variant="line"` draws the lines alone, `stacked` piles the series on each other, `markers` puts a dot on every point, and a series can take `style: 'dashed'` or `'step'` (a line that jumps from one value to the next) in place of the smooth curve. `min` and `max` fix the ends of the y axis (a percentage chart from 0 to 100); a value outside them stretches the axis to show it. `xTicks` picks the categories the horizontal axis labels (every round 5 minutes of a series sampled every 5 seconds), and `formatXTick` writes those labels (the time without its seconds); the tooltip still names a point by its full category. A label that would overlap the next one is left out, with or without `xTicks`. `legendValue` writes a text after each name in the legend, such as the last value of the series: it is given the series and its index, and returns the text, or `{ text, intent }` to color it (`neutral`, `success`, `warning` or `danger`). A color is not read by everyone, so say it in the text too. The text is part of the button that hides the series, so it is read with its name.

```tsx
import { LineAreaChart } from '@sckyzo/cosmos-charts';

<LineAreaChart
  series={gpus}
  categories={hours}
  legendValue={({ data }) => {
    const last = data.at(-1);
    if (last === undefined) return 'no sample';
    return last > 85 ? { text: `${last} °C, above 85 °C`, intent: 'warning' } : `${last} °C`;
  }}
/>;
```

`BarChart` colors each bar from its value with `colorByValue(value, index)` (a threshold, a ranking; `undefined` keeps the series color), gives each category a color of the palette with `distributed`, and draws the bars below zero in `negativeColor`; that is the order of precedence, and the tooltip chip of a bar follows the bar.

`mirrored` makes a `BarChart` of two series either side of a central axis, a population pyramid with `orientation="horizontal"` (men on the left, women on the right, an age group a row). Give both series magnitudes: the first is drawn on the negative side, the others on the positive one, from a line at zero, and the value axis runs as far on each side, to a round number, so the line is in the middle. The tick labels and the tooltip show the magnitudes with no minus sign, through `formatValue`, which gets the absolute value. `mirrored` stacks the series whatever `stacked` says; `colorByValue` is given the magnitude, and `negativeColor` has no value to color. With `orientation="vertical"` (the default) the first series hangs below the axis.

`Sparkline` draws an `area` (default), a `line` or `bar` columns; the bar scale starts at zero (the lower of 0 and the lowest value, unless `min` is set) and the values below zero hang under a dashed zero line in the danger color. It takes `label` and `formatValue` for its tooltip, and `min` and `max` to pin its scale: it fits its own data otherwise, so sparklines read against each other (the rows of a table) share the same two. `buckets` averages a long series into at most that many points: 360 samples in a small tile read as noise, 30 averages as a trend. The scale and the tooltip follow the averages, so round them in `formatValue`, and write the newest value beside the chart from your own data. `strokeWidth` sets the width of the line (2 by default; `bar` has none). In a KPI tile, pass it to the `chart` slot of `KpiCard` (`@sckyzo/cosmos-react`): `<KpiCard label="Requests/s" value="2.3k" chart={<Sparkline data={data} />} />`. The two packages do not depend on each other, so the chart is yours to pass. To mark the level a tile warns at, pin `min` and `max` and add `referenceLines={[{ value: 85, intent: 'warning', dashed: true }]}`. Its tooltip opens on the right of the point and under it, over whatever surrounds the chart, and changes sides at the edge of the page: a small card with `overflow-hidden` does not cut it.

`RealtimeChart` takes `min` and `max` for its y axis (0 and 100 by default), `showTimeAxis` to label the x axis with the time of each sample, and `labels.warn` and `labels.crit` to rename the threshold labels (see [Translating](#translating)).

`TreemapChart` writes the value of each tile under its name when given `showValues`, and draws its group headers in the card's colors. Its tiles take the text color that reads on them (white or black). `children` are drawn over the tiles, in the chart's own SVG space.

`HeatmapChart` is a grid of rounded cells, not a Recharts chart, so it takes no `children`. Its default scale is five steps of the accent mixed over the card, each told apart from the next and the lowest still a cell of its own on a dark card; `colors` replaces the steps and `ranges` sets thresholds with their own colors (a value on a bound shared by two ranges takes the later one). The grid is one tab stop: the arrow keys move between cells and show the tooltip of the cell they land on, Home and End go to the ends of the row, Ctrl+Home and Ctrl+End to the ends of the grid. Each cell is named `row, column: value` for screen readers. `showValues` writes each value in its cell when the longest one fits a cell; in a narrower grid the cells keep their color and the values stay in the tooltip and the cell names.

`CalendarChart` is a day-by-day heatmap built on the same grid, so it takes no `children` either. `data` is `{ day: 'YYYY-MM-DD', value }[]` (a day listed twice adds up, a day with no entry is empty), `from` and `to` bound the days shown. The `calendar` layout draws one block per year, with the months named above their first full week and Mon / Wed / Fri beside the rows; `range` draws one continuous grid, with larger cells when it is short. Weeks start on Monday, or on Sunday with `weekStart={0}`; `locale` names the months, weekdays and dates. Days are read and drawn in UTC. The scale is the neutral track for a day with nothing, then four steps of the accent (the dark themes use lower shares and a light accent for the top one) splitting `(0, max]` evenly, with a "Less … More" key under the grid, right-aligned with it (`labels.less` and `labels.more` replace the words). A grid wider than its box scrolls inside it, the weekday names staying in view, and its right edge fades while there are weeks past it. The title and the total are the host's. Keyboard as `HeatmapChart`, one tab stop per year block.

`BumpChart` draws how a ranking changes over periods: `series` is `{ name, data: { x, rank }[] }[]`, 1 is the top, and the periods are every `x` once in the order they first appear. A series that enters late has no point before it enters, and ties are allowed (tied series are drawn apart around their rank). Each name is written at both ends of its line with its color, so there is no legend; on a narrow chart (under 560px) only the right-hand names stay, cut short, and where the periods get too close for the discs the points become dots. `points` is `rank` (default, a disc with the rank in it) or `dot`. A pointer over a line, a point or a name, or the arrows Up and Down on the keyboard (Escape lets go), gives that series a thicker line and fades the others. The tooltip, which Left and Right walk period by period, gives the period, the rank and the change from the previous period in words (`unchanged vs May`, `up 2 vs Apr`, `down 1 vs Mar`, `new entry`), never by color alone. `formatValue` formats the rank in the tooltip, and `children` takes Recharts elements, where a `y` is a rank.

`FunnelChart` draws one centered bar per stage, as wide as its value against the largest stage (the first, unless a stage grows), joined to the next by a translucent flow. The stages keep the order given and are never sorted: a stage larger than the one before it is allowed, and shows a rate over 100%. The names sit on the left; on the right, the value, a chip with the rate from the previous stage (`65.4%`, `100%` for the first) and, beside it, the rate from the first (`20.5% of Visits`); `showConversion={false}` leaves the values alone. The accent fades from the first stage to the last, and `colors` gives one color per stage instead. `formatValue` formats the values, percentages always have one decimal. In a box under 520px wide each name and value go on one line above their bar, and the rate from the first stage stays in the tooltip. Like `HeatmapChart` it is HTML and SVG, not a Recharts chart, so it takes no `children`: the flow joins two bars at their own edges, which a Recharts bar can't be drawn to do. It is one tab stop: the arrow keys, Home and End walk the stages and show the tooltip of the one they land on. Stages that are all at 0 draw `labels.empty`.

`WaterfallChart` walks a running total through gains and losses: `data` is `{ label, value?, kind? }[]`. A step (the default `kind`) carries a signed `value` and floats between the total before and after it; a `subtotal` is drawn from 0 to the running total at that point (never the sum since the last cut); a `total` is drawn the same way, and a `value` on it sets the running total to it, which is how an opening balance, or a known balance mid-walk, is written. A step without a `value` counts as 0. Increases take the theme's success color, decreases its error color and totals the accent (subtotals the same, lighter); `colors: { positive, negative, total }` overrides them. The color is never alone: the value above a bar and the tooltip carry the sign (`+310k`, `−265k`, with a real minus; `formatValue` gets the magnitude) and the kind in words (Increase, Decrease, Subtotal, Total), and the tooltip of a step adds the running total after it. `showLabels` forces the values above the bars on or off (by default they show with 12 bars or fewer in a chart at least 480px wide), `showConnectors` (default on) draws the dashed line from the top of a bar to the next one. Below 480px the category names tilt. It takes `xTitle`, `yTitle` and `children`.

`SunburstChart` draws a hierarchy as nested rings: `data` is `{ name, value?, children? }[]`. The first ring shares the whole circle among its nodes by their values, and each node shares its arc among its `children`, ring after ring outward. There is no single root: the sum of the first ring is the total. A node with children takes the sum of theirs, and a `value` set on it is ignored; a value that is not a positive finite number counts as none, and a node with none, or whose children have none, has no arc. Four levels read well, and deeper ones are drawn, thinner. Each node of the first ring has one color (`colors`, cycling, as on `DonutChart`; the palette by default) and the rings after it are lighter mixes of it with the card, so the last ring stays 1.5:1 or more from the card in the four themes. A name is written along its arc only when the whole of it fits (there is no `showLabels`); the others read from the card, the focus and the legend.

```tsx
import { SunburstChart } from '@sckyzo/cosmos-charts';

<SunburstChart
  data={[
    {
      name: 'Engineering',
      children: [
        {
          name: 'Platform',
          children: [
            { name: 'Infra', value: 18 },
            { name: 'Data', value: 14 },
          ],
        },
        { name: 'Product', value: 26 },
      ],
    },
    {
      name: 'Sales',
      children: [
        { name: 'EMEA', value: 31 },
        { name: 'Americas', value: 27 },
      ],
    },
  ]}
  centerLabel="People"
  legendValues
  onSelect={(path) => filterTable(path)}
/>;
```

The center is the total (`centerValue` and `centerLabel` replace it and "Total"), then the value, name and share of the sector under the pointer or the keyboard. Hover and focus fade the sectors that are not on the line from the first ring to that sector (its parents and its children stay), and the card gives its value and its share of the total, with its parents for the title. The legend lists the first ring, and `legendValues` and `legendPosition` work as on `DonutChart`: a click on a branch hides it and gives its share of the circle to the others, which keep their colors and their figures. It is on the right by default, and goes under the circle when the box is too narrow for both. The circle is as wide as its box, up to 380px, and as large as the box allows when `height` is set; it keeps its left-to-right layout in a right-to-left page.

`onSelect(path)` makes the sectors selectable: a click, or Enter or Space on the sector in focus, selects it and calls `onSelect` with the names from the first ring (`['Engineering', 'Platform']`); picking it again, or Escape, calls it with `[]`. The selected sector keeps its color with its parents and children, and the rest fades. `selected` controls the selection (`[]` for none) and `defaultSelected` starts it; without `onSelect` the chart only shows, and a `selected` path is shown with no way to change it. A path is names, so keep them unique among siblings: of two the first is taken. The chart is one tab stop: Left and Right go to the previous and the next sibling, clockwise, Down to the first child (outward), Up to the parent (inward), Home and End to the first and the last sector of the ring; a key pressed with Alt, Ctrl or Meta is left to the browser, so Alt and Left still goes Back. Each sector is an image (a button with `onSelect`) named by its path, its value and its share of its parent (`Engineering, Platform, Infra: 18, 44% of Platform`), and a visually hidden nested list gives the whole hierarchy. Like `WorldMap` it is an SVG of its own, so it takes no `children`: the Recharts sunburst has no way to focus a sector or to fit a name to its arc. With nothing to draw it shows `labels.empty`.

`WorldMap` colors the countries of a world map by value: `data` is `{ FR: 16400, US: 48200 }`, keyed by ISO 3166-1 alpha-2 code in upper case, and `geography` is a TopoJSON `Topology` with a `countries` object. The package ships no map data: you pass `world-atlas` (ISC), and the `110m` file is enough for a dashboard card (105 kB, 39 kB gzipped; `countries-50m.json` draws the small countries too). Antarctica is left out, and a code the map does not hold is not drawn.

```tsx
import { WorldMap } from '@sckyzo/cosmos-charts';
import type { Topology } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';

// An imported JSON file is typed as plain strings: the cast says it is a Topology.
<WorldMap
  data={{ FR: 16400, US: 48200, DE: 21300 }}
  geography={world as unknown as Topology}
  label="visitors"
  formatValue={(value) => `${(value / 1000).toFixed(1)}k`}
/>;
```

The scale has five steps of the accent, cut by quantiles of the values so that each holds about as many countries (a linear scale lets one large country wash the others out); a country without a value is gray. `min` and `max` clamp every value before the steps are cut, so a value over `max` counts as `max`: they pin the ends of the scale, and the legend starts at `min`. The legend gives the lower bound of each step (`2.7k+`, through `formatValue`) and a "No data" swatch; `showLegend={false}` hides it. It is its own SVG, so it takes no `children`, and a map with no value to draw (an empty `data`, or no code the map holds) and no marker draws the bare map, with no legend and no empty message. The map scales with the width it is given and keeps its proportions (about 2:1) unless `height` is set, and, like the other charts, it keeps its left-to-right layout in a right-to-left page, its legend included. It is one tab stop: the arrow keys walk the countries that have a value, largest first (Home and End go to the largest and the smallest), the one in focus is outlined and shows its card, and `onSelect(code)` is called by a click, or by Enter or Space on the country in focus. For screen readers the map is an image named by `ariaLabel`, and a visually hidden table (country, value, largest first) lists the data. `geography` needs `@types/topojson-specification` for its type, installed with the package.

`markers` puts points on the map and `routes` joins them. A marker is `{ id, coordinates: [longitude, latitude], label, value?, intent? }`: a bubble drawn above the countries whose area follows `value` (a marker with no value is a dot of the smallest size), and whose `label` titles its card and names it for a screen reader. Bubbles and lines are in the second series color unless a marker has an `intent` (`success`, `warning`, `danger` or `neutral`), which takes the status colors of the theme: every accent skips the hues that look like it, so the color is never one of the five steps of the countries, and an edge in the color of the card keeps each bubble and line apart from the country under it. Sizes are in screen pixels, not in units of the drawing: the largest bubble is a sixtieth of the width of the map, from 6px to 16px, so a map in a narrow box keeps bubbles you can see, and the smallest is 3px. Each marker has a touch target of 24px at least. Markers are not clustered: where two overlap, the smaller is drawn on top. `onMarkerSelect(marker)` is called by a click, or by Enter or Space on the marker in focus, and it is the only click a marker or a route has.

```tsx
import { WorldMap } from '@sckyzo/cosmos-charts';

<WorldMap
  data={{ NL: 6200, CN: 9800, US: 11800 }}
  geography={world as unknown as Topology}
  label="shipments"
  markers={[
    { id: 'rtm', label: 'Rotterdam', coordinates: [4.48, 51.92], value: 6240 },
    { id: 'sha', label: 'Shanghai', coordinates: [121.47, 31.23], value: 5600 },
    { id: 'lax', label: 'Los Angeles', coordinates: [-118.24, 34.05], value: 3300 },
  ]}
  routes={[
    { from: 'sha', to: 'rtm', value: 1240 },
    { from: 'sha', to: 'lax', value: 860 },
  ]}
  onMarkerSelect={(marker) => openPort(marker.id)}
/>;
```

A route is `{ from, to, value?, label? }`, where `from` and `to` are a marker `id` or a `[longitude, latitude]` position, so coordinates are not written twice. It is drawn as the great circle between its ends, the shortest way on the globe, which the projection draws as a curve and cuts at the antimeridian: Shanghai to Los Angeles leaves by the right edge of the map and comes in by the left one, where a line straight across the map would run over the whole of Eurasia. Its width follows `value`, from 1.2px to 3.6px, and a route with no value is the thinnest. It is drawn under the markers, has no arrow (a route has no direction), and cannot be clicked: the pointer or the keyboard on a route shows its card, with its `label` or `Rotterdam → New York` from the markers at its ends (the coordinates, for an end that is a position), and fades the other routes. A marker with a position off the globe, a route that names a marker `markers` does not hold, has an end off the globe or starts where it ends, is not drawn; of two markers with the same `id` the first is kept.

Markers and routes read the countries' `formatValue` and `label`, so one map shows one measure. The legend keeps the steps of the countries and adds the sizes of the bubbles (the largest value, and the quarter and sixteenth of it that the radius can tell apart) and the widths of the lines (the smallest and the largest value of the routes); `showLegend={false}` hides all of it. `data` may be empty: the countries are then gray, and the markers and routes carry the data. The map is still one tab stop, and the arrow keys now walk one list: the countries that have a value, then the markers, then the routes, each largest first (a marker with no value comes last in its group). Home and End go to the ends of the whole list, Page Up and Page Down to the first stop of the previous and the next group; a key pressed with Alt, Ctrl or Meta is left to the browser. Enter and Space call `onMarkerSelect` on a marker and `onSelect` on a country. The visually hidden tables gain `Markers` and `Routes`, after the one of the countries. Without `markers` and `routes` the map is what it was.

`RadarChart` draws its polygons as large as its box allows and leaves the scale (0, 20 … 100) off them unless given `showScale`. `DonutChart` and `RadialBarChart` take the name of each slice or ring as `names`, next to `series`. `DonutChart` writes the total in the middle, and the value and name of the slice under the pointer in its place (`centerValue` and `centerLabel` replace the sum and "Total"; `variant="pie"` fills the disc and writes nothing in it; `legendValues` adds each slice's value and its share, in whole percents that add up to 100, to the legend, in columns when the legend is on a side); `RadialBarChart` does the same with the average and the ring.

The charts that draw a legend take `legendPosition` (`top`, `right`, `bottom` or `left`): the legend sits above the plot by default, below the donut on `DonutChart`. `left` and `right` are the sides of the screen, not of the line: a chart keeps its left-to-right axis in a right-to-left page, and its legend stays where you put it.

A chart with no series, or only empty ones, draws `labels.empty` (default `No data`, an empty string for nothing) in place of the plot. The gauges, which always have a value, and `RealtimeChart`, which fills its own window, have no such prop.

The same charts take `loading`, for the time the data is on its way: a skeleton of the chart's size (`height` and `width`) in the track gray of the theme replaces the chart, and wins over the empty message and over any data given, so the page no longer swaps in a skeleton of its own. It is a busy group (`aria-busy`) named by the chart's `ariaLabel` and the word "loading" (`CPU usage per hour, loading`, from `labels.loading`), and it pulses where motion is welcome and holds still under `prefers-reduced-motion`. `FunnelChart`, `CalendarChart` and `SunburstChart` size themselves from their content or their width, so their skeleton is as high as their empty state: `height` on `FunnelChart` (160px by default) and on `SunburstChart` (240px by default), 120px on `CalendarChart`, which has no `height`.

For what a chart has no prop for, every chart but `HeatmapChart`, `CalendarChart`, `FunnelChart`, `SunburstChart` and `WorldMap` takes `children` (see above).

Every chart takes an `ariaLabel`, the name screen readers read for it. Without one, the chart is named from its type and its series. Tab reaches a chart, and the arrow keys move from point to point and announce each one: ArrowRight goes to the next point, ArrowLeft to the previous one, and on a chart with its categories on the vertical axis (a horizontal `BarChart` or `BoxPlotChart`, `RangeBarChart`) ArrowDown and ArrowRight go to the next category and ArrowUp and ArrowLeft to the previous one. The gauges and `Sparkline` show a single value or a trend: they are named images, out of the tab order.

## One example of each

The smallest useful call of the charts that have no example above. The props of all of them are in
the [reference](../api/charts.md).

```tsx
import {
  BarChart,
  BumpChart,
  MixedChart,
  RangeBarChart,
  RealtimeChart,
} from '@sckyzo/cosmos-charts';

const days = ['Mon', 'Tue', 'Wed'];

<>
  <BarChart series={[{ name: 'Jobs', data: [120, 98, 143] }]} categories={days} />
  <MixedChart
    series={[
      { name: 'Requests', type: 'column', data: [820, 932, 901] },
      { name: 'Errors (%)', type: 'line', data: [0.4, 1.2, 0.6], axis: 'right' },
    ]}
    categories={days}
  />
  <RangeBarChart
    series={[
      {
        name: 'Maintenance',
        data: [{ x: 'web-01', y: [Date.UTC(2026, 9, 14, 2), Date.UTC(2026, 9, 14, 4)] }],
      },
    ]}
  />
  <BumpChart
    series={[
      {
        name: 'Paris',
        data: [
          { x: 'Q1', rank: 2 },
          { x: 'Q2', rank: 1 },
        ],
      },
      {
        name: 'Lyon',
        data: [
          { x: 'Q1', rank: 1 },
          { x: 'Q2', rank: 2 },
        ],
      },
    ]}
  />
  <RealtimeChart generator={() => 40 + Math.random() * 20} intervalMs={5000} warnThreshold={70} />
</>;
```

```tsx
import {
  BoxPlotChart,
  BubbleChart,
  CalendarChart,
  HeatmapChart,
  RadarChart,
  ScatterChart,
} from '@sckyzo/cosmos-charts';

<>
  <HeatmapChart
    series={[
      { name: 'web-01', data: [12, 48, 91] },
      { name: 'web-02', data: [8, 15, 22] },
    ]}
    categories={['00h', '08h', '16h']}
  />
  <CalendarChart
    data={[
      { day: '2026-10-14', value: 12 },
      { day: '2026-10-15', value: 7 },
    ]}
  />
  <ScatterChart
    series={[{ name: 'Hosts', data: [{ x: 42, y: 61, label: 'web-01' }] }]}
    xTitle="CPU (%)"
    yTitle="Memory (%)"
  />
  <BubbleChart series={[{ name: 'Racks', data: [{ x: 18, y: 24, z: 42, label: 'B12' }] }]} />
  <RadarChart
    series={[{ name: 'Web', data: [80, 65, 90] }]}
    categories={['Speed', 'Cost', 'Uptime']}
  />
  <BoxPlotChart
    series={[{ name: 'Latency', data: [[12, 18, 24, 31, 58]] }]}
    categories={['GET /hosts']}
  />
</>;
```

```tsx
import {
  DonutChart,
  FunnelChart,
  RadialBarChart,
  TreemapChart,
  WaterfallChart,
} from '@sckyzo/cosmos-charts';

<>
  <DonutChart series={[62, 28, 10]} names={['Up', 'Idle', 'Down']} />
  <RadialBarChart series={[76, 54]} names={['CPU', 'Memory']} />
  <TreemapChart
    series={[
      {
        data: [
          { x: 'Logs', y: 420 },
          { x: 'Backups', y: 260 },
        ],
      },
    ]}
    showValues
  />
  <FunnelChart
    stages={[
      { label: 'Visits', value: 5200 },
      { label: 'Orders', value: 310 },
    ]}
  />
  <WaterfallChart
    data={[
      { label: 'January', value: 1200, kind: 'total' },
      { label: 'New', value: 340 },
      { label: 'Lost', value: -90 },
      { label: 'February', kind: 'total' },
    ]}
  />
</>;
```

```tsx
import { GradientRadial, SemiCircleGauge, Sparkline, StrokedGauge } from '@sckyzo/cosmos-charts';

<>
  <Sparkline data={[4, 8, 6, 9, 12]} ariaLabel="Orders, last 5 days" />
  <GradientRadial value={84} label="Quota" />
  <SemiCircleGauge value={67} label="CPU" />
  <StrokedGauge value={92} label="Uptime" />
</>;
```

## Translating

The charts write some text of their own: the empty message ("No data"), the name a screen reader
hears when you give no `ariaLabel` ("Bar chart: CPU, Memory"), the rows of a tooltip ("Median",
"Running total"), the ends of a scale ("Less", "More"). It is English by default.
`@sckyzo/cosmos-charts` imports neither `@sckyzo/cosmos-react` nor the theme, so it cannot read
`LabelsProvider`: it has a provider of its own, with the same shape. Mount it once, at the root of
the app, next to `LabelsProvider`, with your dictionary for the language on show:

```tsx
import { ChartLabelsProvider, type ChartLabelsInput } from '@sckyzo/cosmos-charts';

const fr: ChartLabelsInput = {
  chart: { empty: 'Aucune donnée', loading: (name) => `${name}, chargement` },
  barChart: { name: (series) => `Histogramme\u202f: ${series}` },
  boxPlotChart: { median: 'Médiane', q1: 'Quartile 1', q3: 'Quartile 3' },
  calendarChart: { less: 'Moins', more: 'Plus' },
};

<ChartLabelsProvider labels={fr}>{app}</ChartLabelsProvider>;
```

The French of every chart ships with the package, as an entry of its own that an app loads when it
shows French (`import()` makes it a file only a French page downloads):

```tsx
import { ChartLabelsProvider } from '@sckyzo/cosmos-charts';
import { frenchChartLabels } from '@sckyzo/cosmos-charts/locales/fr';

<ChartLabelsProvider labels={frenchChartLabels}>{app}</ChartLabelsProvider>;
```

- **`chart` is what every chart writes**: the empty message, the name of the loading skeleton, the
  name of a gauge with no label, the name of a heatmap cell. A chart that writes more has a key of
  its own (`barChart`, `calendarChart`, `worldMap`…). `ChartLabels` lists them, and
  `englishChartLabels` holds the English of every one and `frenchChartLabels` the French: copy one
  to start a translation. Leave out a chart or a key and it stays English.
- **A text that holds a value is a function.** `name: (series) => …` gets the series names joined
  with a comma (`CPU, Memory`), `up: (by, versus) => …` the number of places and the period it is
  compared with, so the word order and the plurals are yours.
- **Per instance.** Every chart takes a `labels` prop, which wins over the provider:
  `<BarChart … labels={{ empty: 'No incidents this month' }} />`. It is how a chart says why it is
  empty.
- **Nested providers.** A provider inside another replaces the keys it gives and keeps the outer
  one's others.
- **Your own text stays yours.** What you pass in (`ariaLabel`, series and category names, `xTitle`,
  a marker's `label`) is shown as it is. `ariaLabel` wins over the default name, and so do `label`
  on `Sparkline`, `GradientRadial` and `WorldMap`, and `centerLabel` on `DonutChart` and
  `SunburstChart`, over the words that stand in for them.

Numbers, dates and units stay with `formatValue` and, on `CalendarChart`, `locale`.

## Charts shipped

| Chart                          | Notes                                                         |
| ------------------------------ | ------------------------------------------------------------- |
| `BarChart`                     | Vertical or horizontal bars, grouped or stacked               |
| `RangeBarChart`                | Time ranges per row on a time axis (timeline)                 |
| `MixedChart`                   | Columns and lines, optional second y axis                     |
| `LineAreaChart`                | Smooth area + gradient fill, legend when 2+ series            |
| `RealtimeChart`                | Live updates with WARN/CRIT threshold lines                   |
| `RadialBarChart`               | Multi-series radial gauge                                     |
| `GradientRadial`               | Single gradient radial                                        |
| `SemiCircleGauge`              | Half-donut gauge                                              |
| `StrokedGauge`                 | Dashed-stroke radial                                          |
| `DonutChart`                   | Donut, legend below by default                                |
| `Sparkline`                    | Mini line, area or bar trend, no axes                         |
| `TreemapChart`                 | Part-to-whole treemap                                         |
| `SunburstChart`                | Hierarchy in nested rings, selectable (own SVG)               |
| `HeatmapChart`                 | Rows × columns colored by value buckets or ranges (HTML grid) |
| `CalendarChart`                | Day-by-day heatmap over a year or any range (HTML grid)       |
| `BumpChart`                    | Rankings over periods, names at both ends (Recharts)          |
| `RadarChart`                   | One polygon per series over named axes                        |
| `ScatterChart` / `BubbleChart` | Numeric x/y points; bubble size as a 3rd measure              |
| `BoxPlotChart`                 | Min/quartiles/max boxes, vertical or horizontal               |
| `FunnelChart`                  | Centered bars joined by a flow, with the conversion per stage |
| `WaterfallChart`               | Running total through gains, losses, subtotals and totals     |
| `WorldMap`                     | Countries by value in five quantile steps, markers, routes    |
