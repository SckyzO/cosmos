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
   * The data is on its way: a skeleton of the chart's height takes its place, and that of the empty
   * message. Default off.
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
   * Lines across the plot at a value of the value axis, above the series. The axis reaches a line
   * outside the data. On `MixedChart` they read the left axis, or the right one when no series is
   * on the left.
   */
  referenceLines?: ChartReferenceLine[];
  /**
   * List the reference lines in the tooltip, under the values of the point. Default off.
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
   * `DonutChart`, `right` on `SunburstChart`): a row on `top` and `bottom`, a column on `left` and
   * `right`.
   */
  legendPosition?: ChartLegendPosition;
};

/** Props of the charts whose legend grows with its series. */
export type ChartHeightProps = {
  /**
   * What `height` measures. `chart` (default) is all of it, so a legend on two lines shrinks the
   * plot. `plot` is the plot with its axes: a legend on `top` or `bottom` adds to `height`, which is
   * then a length, not a percentage.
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
   * Recharts elements drawn inside the chart, over what it builds: a `ReferenceLine`, a `Brush`, an
   * extra axis, in the units of the series. Add `recharts` at the version this package depends on
   * (`3.11.3`): two copies do not share a chart's context.
   */
  children?: ReactNode;
};
