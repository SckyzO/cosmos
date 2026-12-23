import { useId } from 'react';
import { Area, AreaChart, Bar, BarChart, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';
import { ANIMATION } from './core/animation';
import { averaged } from './core/average';
import { ChartTooltip } from './core/ChartTooltip';
import { BORDER, ERROR, PANEL, SERIES } from './core/colors';
import { hasNoData, safeId } from './core/data';
import { ChartEmpty, ChartSkeleton, frameProps } from './core/frame';
import { SPARKLINE_LABELS, type SparklineLabels, type CommonChartLabels } from './core/labels';
import { useChartLabels } from './core/labelsContext';
import { referenceMarks, referenceRows } from './core/reference';
import { roundedBarShape } from './core/roundedBar';
import type { ChartLoadingProps, ChartProps, ChartReferenceProps } from './types';

export type SparklineProps = ChartProps &
  ChartLoadingProps & {
    data: number[];
    /** A CSS color. Default: the accent. */
    color?: string;
    /**
     * `area` (default), `line`, or `bar`: narrow columns in `color`, the ones below zero in the
     * danger color under a dashed zero line.
     */
    variant?: 'line' | 'area' | 'bar';
    /**
     * Averages a long series into at most this many points, so it reads as a trend and not as
     * noise: 360 samples in a small tile with `buckets={30}` draw 30 points of 12 samples each. The
     * scale and the tooltip follow the averages, so the last point is not the newest sample, and
     * `formatValue` should round. A series of `buckets` points or fewer is drawn as it is. Default:
     * every point.
     */
    buckets?: number;
    /** Width of the line in pixels, for `line` and `area` (`bar` draws none). Default 2. */
    strokeWidth?: number;
    /** Names the value in the tooltip. Default `value`. Drawn as plain text. */
    label?: string;
    /** Format the tooltip value (default `String`). */
    formatValue?: (value: number) => string;
    /**
     * Bottom of the scale. Default: the lowest value drawn, so each sparkline fills its
     * height; for `bar`, the lower of 0 and the lowest value, since a bar scale that does not
     * start at zero exaggerates the differences. Set the same `min` and `max` on sparklines that
     * are read against each other.
     */
    min?: number;
    /** Top of the scale. Default: the highest value drawn (for `bar`, at least 0). */
    max?: number;
    /**
     * Lines across the plot at a value, such as the level a metric warns at:
     * `{ value, label?, name?, intent?, dashed? }`, as on the other charts. Two differences: they are
     * thin (1 wide, dashed `3 3`) to suit a small chart, and they never move the scale. A line
     * outside the scale (of the values drawn, or the pinned `min` and `max`) is not drawn. There are no
     * bands.
     */
    referenceLines?: ChartReferenceProps['referenceLines'];
    /**
     * List the reference lines in the tooltip, under the value: the name of each, its color and its
     * value through `formatValue`. A line outside the scale is not drawn but is listed. Default off.
     */
    referenceLinesInTooltip?: ChartReferenceProps['referenceLinesInTooltip'];
    /** The texts it writes, over `ChartLabelsProvider`'s `sparkline` and `chart` and the English defaults. */
    labels?: Partial<CommonChartLabels & SparklineLabels>;
  };

export const Sparkline = ({
  data,
  color = SERIES[0],
  variant = 'area',
  buckets,
  strokeWidth = 2,
  label: ownLabel,
  formatValue,
  min,
  max,
  referenceLines,
  referenceLinesInTooltip,
  labels: ownLabels,
  loading,
  ariaLabel,
  children,
  height = 60,
  width,
}: SparklineProps) => {
  const labels = useChartLabels('sparkline', SPARKLINE_LABELS, ownLabels);
  const uid = safeId(useId());
  const label = ownLabel ?? labels.label;
  const marks = referenceMarks({ referenceLines, compact: true, overflow: 'discard' });
  const name = ariaLabel ?? labels.name(label);
  if (loading)
    return <ChartSkeleton ariaLabel={labels.loading(name)} height={height} width={width} />;
  if (hasNoData([{ data }])) {
    return <ChartEmpty message={labels.empty} ariaLabel={name} height={height} width={width} />;
  }
  const references = referenceRows(
    { referenceLines, referenceLinesInTooltip },
    labels.referenceLine,
    formatValue
  );
  const points = averaged(data, buckets);
  if (variant === 'bar') {
    const fillFor = (value: number) => (value < 0 ? ERROR : undefined);
    // One missing value would make both ends of the scale NaN.
    const finite = points.filter(Number.isFinite);
    const hasNegative = points.some((value) => value < 0);
    return (
      <BarChart
        {...frameProps({ height, width, ariaLabel: name, keyboard: false })}
        data={points.map((value, i) => ({ i, value }))}
        margin={{ top: 6, right: 4, bottom: 4, left: 4 }}
        barCategoryGap="20%"
      >
        <XAxis hide dataKey="i" />
        <YAxis hide domain={[min ?? Math.min(0, ...finite), max ?? Math.max(0, ...finite)]} />
        <Tooltip
          content={
            <ChartTooltip
              format={formatValue}
              hideTitle
              colorOf={fillFor}
              references={references}
            />
          }
          cursor={{ fill: BORDER, fillOpacity: 0.35 }}
          offset={12}
          allowEscapeViewBox={{ x: true, y: true }}
          animationDuration={100}
        />
        <Bar
          name={label}
          dataKey="value"
          fill={color}
          maxBarSize={14}
          shape={roundedBarShape({ layout: 'horizontal', radius: 2, dataKey: 'value', fillFor })}
          {...ANIMATION}
        />
        {hasNegative && (
          <ReferenceLine y={0} stroke={BORDER} strokeDasharray="3 3" ifOverflow="hidden" />
        )}
        {marks}
        {children}
      </BarChart>
    );
  }
  return (
    <AreaChart
      // A sparkline is an image: the tooltip follows the pointer, and Tab skips it.
      {...frameProps({ height, width, ariaLabel: name, keyboard: false })}
      data={points.map((value, i) => ({ i, value }))}
      margin={{ top: 6, right: 4, bottom: 4, left: 4 }}
    >
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.32} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* The scale fits the data unless pinned. */}
      <YAxis hide domain={[min ?? 'dataMin', max ?? 'dataMax']} />
      <Tooltip
        content={<ChartTooltip format={formatValue} hideTitle references={references} />}
        cursor={false}
        offset={12}
        allowEscapeViewBox={{ x: true, y: true }}
        animationDuration={100}
      />
      <Area
        name={label}
        dataKey="value"
        type="monotone"
        stroke={color}
        strokeWidth={strokeWidth}
        fill={variant === 'area' ? `url(#${uid})` : 'none'}
        dot={false}
        activeDot={{ r: 4, fill: PANEL, stroke: color, strokeWidth: 2 }}
        {...ANIMATION}
      />
      {marks}
      {children}
    </AreaChart>
  );
};
