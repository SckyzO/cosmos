# packages/charts

Read with the root `CLAUDE.md` once a file of this package is open. The rules every chart follows
are in the Charts section of `CONTRIBUTING.md`.

- **`packages/charts`** — chart wrappers drawn with Recharts 3 (`recharts` pinned in `package.json`; a
  consumer who adds Recharts for `children` must use the same version, two copies don't share a chart's
  context). **Deliberately standalone** so `cosmos-react` consumers who don't need charts don't ship a
  chart library: it imports neither `theme` nor `react`. One build entry per wrapper and
  `sideEffects: false`; `recharts` stays a dependency, not a peer, and so do `d3-geo` and
  `topojson-client`, which only `WorldMap` imports: a consumer who doesn't use it ships neither.
  `d3-geo` ships ESM only: the CJS build bundles it into `WorldMap.cjs` (`bundledInCjs` in
  `tsdown.config.ts`, which also fails the build on any other bundled package), and
  `THIRD_PARTY_NOTICES.md` carries the licences of what it bundles, under a title with the version.
  `tests/e2e/specs/charts-dist.spec.ts` checks both.
  Built on the internal `src/core/`:
  - **Colours are CSS variables** with a hex fallback (`var(--color-brand-500, #465fff)`), only through
    `core/colors.ts`, handed to `fill` / `stroke` / `stopColor` / `cursor`. No `getComputedStyle`, no
    `MutationObserver`, no colour in JS state: a theme, accent or text size switch repaints on its own.
    `theme` emits every variable the charts read (`@theme static` for the brand, status and semantic
    colours; `--color-chart-2` to `--color-chart-8` for the series after the accent, one list per accent
    that skips the hues looking like it), so the fallbacks are a safety net. A colour a chart reads
    goes there first. Status thresholds come from `--color-status-warn/crit`.
  - **Text** is `var(--text-xs, 0.75rem)` (ticks, titles, legend, tooltip); the font is inherited.
    **Words are labels**, with a provider of charts' own (`core/labels.ts`, `useChartLabels`, `ChartLabelsProvider`:
    an entry sharing one context chunk with the wrappers); `repo-policy.spec.ts` refuses English in place.
  - **The frame lives in `core/`**: `frameProps` (responsive size from `height` / `width`, `ariaLabel`,
    `accessibilityLayer`, `maxWidth: 100%`) and `ChartEmpty` (`labels.empty`), `ChartTooltip` /
    `TooltipCard` (React, `role="status"`, `formatValue`), `FloatingTooltip` (`Sparkline` only: the same
    card in the top layer, placed by `tooltipPlace.ts`; the other charts hold theirs in the plot),
    `ChartLegend` via `legendProps` (buttons that hide a series, `legendPosition`, series order kept with `itemSorter={null}`), `AXIS` / `GRID_PROPS` /
    `xAxisTitle` / `yAxisTitle`, `ANIMATION` (500 ms, `'auto'` off for reduced motion). A wrapper takes its axis
    props from `useAxis()`, `const [axis, fontLoads] = useAxis()`, and gives every axis a `key` with the
    count (`x${fontLoads}`, `y${fontLoads}`: two axes with the same key are drawn twice). Both change when a
    web font loads (`core/fontLoads.ts`, counted for the page), so the axes measure their labels again:
    Recharts keeps the widths it measured, and leaves labels out by them. `TickLabelsFollowALateFont`
    (LineAreaChart) fails if a Recharts bump breaks it. A chart with its categories on the vertical axis
    takes `ref={useCategoryKeys(layout)}` (Recharts 3.11.3 reads the arrow keys backwards there; remove it
    once a release fixes it).
  - **Series are keyed `s0`, `s1`…** (`seriesKey`, `toRows`): a name with a dot is a path to Recharts.
  - **`children`** (`ChartProps`): Recharts elements rendered inside the chart (reference line, brush,
    extra axis), except on `HeatmapChart`, `CalendarChart`, `FunnelChart`, `SunburstChart` and
    `WorldMap`, drawn in HTML and SVG of their own. Tooltip and legend are React text, so nothing is escaped by hand. Every
    wrapper takes `ariaLabel` and `labels`; the series charts add an empty state, the ones with a legend
    `legendPosition` (`src/types.ts`).
  - **Stories**: one `<Name>.stories.tsx` per wrapper, helpers in `src/storybook-recharts.tsx` (the
    Recharts DOM, `HOSTILE`, theme and colour checks). Each wrapper keeps an `HtmlInLabelsRendersAsText`
    story, a theme-repaint story and an empty-state story.
