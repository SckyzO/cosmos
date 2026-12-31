import type { ReactNode } from 'react';

export type ChartSeriesPoint = [number, number] | { x: number | string; y: number };

export type ChartSize = {
  /** In pixels, or a CSS length. A percentage needs a parent with a height of its own. */
  height?: number | string;
  /** In pixels, or a CSS length, never wider than the parent. Default `100%`. */
  width?: number | string;
};

/** Props of the charts that wait for their data. */
export type ChartLoadingProps = {
  /**
   * Draws a skeleton of the chart's height in place of the chart, while the data
   * is on its way: a busy group named by `ariaLabel` and the word "loading",
   * still under `prefers-reduced-motion`. It wins over the empty message and over any
   * data given. Default off.
   */
  loading?: boolean;
};

/** Props of the charts with a horizontal and a vertical axis. */
export type ChartAxisTitleProps = {
  /** Title under the horizontal axis, such as "Time (UTC)". Drawn as plain text. */
  xTitle?: string;
  /** Title beside the vertical axis, such as "Requests / s". Drawn as plain text. */
  yTitle?: string;
};

/** The meaning of a reference line or band: its color comes from the theme. */
export type ChartIntent = 'neutral' | 'warning' | 'danger' | 'success';

/** A line across the plot at a value of the value axis: a threshold, a target, a limit. */
export type ChartReferenceLine = {
  /** Where the line sits, in the units of the value axis. */
  value: number;
  /** Written next to the line, as plain text: markup in it shows as written. */
  label?: string;
  /**
   * Names the line in the tooltip (`referenceLinesInTooltip`), for a line with no `label` drawn or
   * whose `label` already says the value. Default: `label`, then the text `Reference line`.
   */
  name?: string;
  /** `neutral` (default) is the muted text color; the others are the theme's status colors. */
  intent?: ChartIntent;
  /** Draw the line dashed. Default solid. */
  dashed?: boolean;
};

/** A band across the plot between two values of the value axis: a target range, a safe zone. */
export type ChartReferenceBand = {
  /** One end of the band, in the units of the value axis. */
  from: number;
  /** The other end of the band. */
  to: number;
  /** Written in the band, as plain text: markup in it shows as written. */
  label?: string;
  /** `neutral` (default) is the muted text color; the others are the theme's status colors. */
  intent?: ChartIntent;
};

/** Props of the charts that can draw lines and bands at values of their value axis. */
export type ChartReferenceProps = {
  /**
   * Lines across the plot at a value of the value axis: the vertical axis,
   * or the horizontal one on a chart of horizontal bars. A line outside the
   * data makes the axis reach it. On `MixedChart` they read the left axis (the
   * right one when no series is on the left). Drawn above the series.
   */
  referenceLines?: ChartReferenceLine[];
  /**
   * List the reference lines in the tooltip, under the values of the point: the name of each, its
   * color and its value, written like the other values of the tooltip that are on its axis.
   * Default off.
   */
  referenceLinesInTooltip?: boolean;
  /** Bands across the plot between two values of the value axis, behind the series. Same axis rules as `referenceLines`. */
  referenceBands?: ChartReferenceBand[];
};

export type ChartLegendPosition = 'top' | 'right' | 'bottom' | 'left';

/** Props of the charts that draw a legend. */
export type ChartLegendProps = {
  /**
   * The side of the plot the legend sits on. Default `top` (`bottom` on
   * `DonutChart`, `right` on `SunburstChart`). The legend is a row on `top` and
   * `bottom` and a column on `left` and `right`, and takes its room from the plot (`heightOf` says
   * otherwise for `top` and `bottom`).
   */
  legendPosition?: ChartLegendPosition;
};

/** Props of the charts whose legend grows with its series. */
export type ChartHeightProps = {
  /**
   * What `height` measures. `chart` (default) is all of it: a legend on `top` or `bottom` that takes
   * one more line takes it from the plot. `plot` is the plot with its axes: the chart is higher than
   * `height` by what the legend takes, and the plot stays the same in a narrow card or with more
   * series. `height` is then a length, not a percentage. No effect with the legend on `left` or
   * `right`, or without one.
   */
  heightOf?: 'chart' | 'plot';
};

/** A text written after a name in the legend, and what its color means. */
export type ChartLegendValue = {
  /** Plain text: markup in it shows as written. */
  text: string;
  /**
   * Colors the text; `neutral` (default) is the text color. Not every reader sees a color: a text
   * with an intent says it too, such as "91 °C, above 85 °C".
   */
  intent?: ChartIntent;
};

/** Props every chart wrapper takes. */
export type ChartProps = ChartSize & {
  /**
   * Name screen readers read for the chart, such as "CPU usage per hour".
   * Without it, the chart is named from its type and its series.
   */
  ariaLabel?: string;
  /**
   * [Recharts](https://recharts.github.io/) elements drawn inside the chart,
   * after the ones the wrapper builds: a `ReferenceLine` for a threshold, a
   * `ReferenceArea`, a `Brush`, an extra axis. They read the chart's data and
   * axes, so a reference line takes a `y` in the units of the series.
   *
   * Add `recharts` at the version this package depends on (`3.11.3`): two
   * copies of it do not share a chart's context. Colors take CSS variables
   * (`stroke="var(--color-status-warn)"`), which follow the theme.
   */
  children?: ReactNode;
};
