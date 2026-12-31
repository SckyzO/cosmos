import {
  CartesianGrid,
  Legend,
  Scatter,
  ScatterChart as RechartsScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
  type TooltipContentProps,
} from 'recharts';
import { ANIMATION } from './core/animation';
import { useAxis, xAxisTitle, yAxisTitle } from './core/axes';
import { TooltipCard } from './core/ChartTooltip';
import { legendProps, useHiddenSeries } from './core/ChartLegend';
import { useLegendRoom } from './core/legendRoom';
import { BORDER, GRID, seriesColor } from './core/colors';
import { hasNoData, seriesKey } from './core/data';
import { ChartEmpty, ChartSkeleton, frameProps } from './core/frame';
import {
  BUBBLE_CHART_LABELS,
  SCATTER_CHART_LABELS,
  type BubbleChartLabels,
  type CommonChartLabels,
  type ScatterChartLabels,
} from './core/labels';
import { useChartLabels } from './core/labelsContext';
import { referenceMarks, referenceRows } from './core/reference';
import type {
  ChartHeightProps,
  ChartLegendProps,
  ChartLoadingProps,
  ChartProps,
  ChartReferenceProps,
} from './types';

export type ScatterPoint = {
  /** Where the point sits on the x-axis. */
  x: number;
  /** Where the point sits on the y-axis. */
  y: number;
  /** Names the point in the tooltip title: a node, a host, a rack. */
  label?: string;
};

export type BubblePoint = ScatterPoint & {
  /** Third measure, drawn as the bubble size. */
  z: number;
};

type XYChartProps = ChartProps &
  ChartLoadingProps &
  ChartHeightProps &
  ChartLegendProps &
  ChartReferenceProps & {
    /** Title under the x-axis. Also labels the x value in the tooltip (default `x`). */
    xTitle?: string;
    /** Title beside the y-axis. Also labels the y value in the tooltip (default `y`). */
    yTitle?: string;
    /** Override the default Cosmos palette, one color per series. */
    colors?: string[];
    /** Format the x-axis labels and the tooltip's x value (default: at most two decimals). */
    formatX?: (value: number) => string;
    /** Format the y-axis labels and the tooltip's y value (default: at most two decimals). */
    formatY?: (value: number) => string;
    /** Show the legend (auto-true when 2+ series). */
    showLegend?: boolean;
  };

export type ScatterChartProps = XYChartProps & {
  /** The points of each series, in a color of its own, named in the tooltip and the legend. */
  series: { name: string; data: ScatterPoint[] }[];
  /** The texts it writes, over `ChartLabelsProvider`'s `scatterChart` and `chart` and the English defaults. */
  labels?: Partial<CommonChartLabels & ScatterChartLabels>;
};

export type BubbleChartProps = XYChartProps & {
  /** The bubbles of each series, in a color of its own, named in the tooltip and the legend. */
  series: { name: string; data: BubblePoint[] }[];
  /** Format the size in the tooltip (default: at most two decimals). */
  formatSize?: (value: number) => string;
  /** The texts it writes, over `ChartLabelsProvider`'s `bubbleChart` and `chart` and the English defaults. */
  labels?: Partial<CommonChartLabels & BubbleChartLabels>;
};

/** Drops the float noise of computed values: 33.333333 reads 33.33. */
const formatNumber = (value: number) => String(Number(value.toFixed(2)));

// The area of a point, in px², for the Scatter chart: a disc 9px wide.
const POINT_AREA = 64;
// The areas of the smallest and the largest bubble.
const BUBBLE_AREAS: [number, number] = [60, 1100];

type Bubbles = { sizeTitle: string; formatSize: (value: number) => string };

type XYProps = XYChartProps & {
  series: { name: string; data: (ScatterPoint & { z?: number })[] }[];
  bubbles?: Bubbles;
  /** The texts of the wrapper, resolved. */
  labels: CommonChartLabels & ScatterChartLabels;
};

const XYChart = ({
  series,
  bubbles,
  colors,
  formatX = formatNumber,
  formatY = formatNumber,
  xTitle,
  yTitle,
  referenceLines,
  referenceLinesInTooltip,
  referenceBands,
  showLegend,
  legendPosition = 'top',
  heightOf = 'chart',
  labels,
  loading,
  ariaLabel,
  children,
  height = 320,
  width,
}: XYProps) => {
  const hidden = useHiddenSeries();
  const { room, chartWidth, inRoom } = useLegendRoom({
    heightOf,
    width,
    position: legendPosition,
  });
  const [axis, fontLoads] = useAxis();
  const name = ariaLabel ?? labels.name(series.map((s) => s.name).join(', '));
  if (loading)
    return <ChartSkeleton ariaLabel={labels.loading(name)} height={height} width={width} />;
  if (hasNoData(series)) {
    return <ChartEmpty message={labels.empty} ariaLabel={name} height={height} width={width} />;
  }

  // The card of the point under the pointer: its label, the series, then one
  // row per measure.
  const tooltip = ({ active, payload }: Partial<TooltipContentProps>) => {
    const point = payload?.[0]?.payload as
      (ScatterPoint & { z?: number; series: number }) | undefined;
    if (!active || !point) return null;
    const color = seriesColor(point.series, colors);
    const none = 'transparent';
    return (
      <TooltipCard
        title={point.label}
        rows={[
          { name: series[point.series].name, value: '', color },
          { name: xTitle ?? labels.x, value: formatX(point.x), color: none },
          { name: yTitle ?? labels.y, value: formatY(point.y), color: none },
          ...(bubbles && point.z !== undefined
            ? [{ name: bubbles.sizeTitle, value: bubbles.formatSize(point.z), color: none }]
            : []),
          ...referenceRows(
            { referenceLines, referenceLinesInTooltip },
            labels.referenceLine,
            formatY
          ),
        ]}
      />
    );
  };

  return inRoom(
    <RechartsScatterChart
      {...frameProps({ height, width: chartWidth, ariaLabel: name })}
      margin={{ top: 4, right: bubbles ? 24 : 12, bottom: 0, left: 0 }}
    >
      <CartesianGrid stroke={GRID} strokeDasharray="4 4" />
      <XAxis
        key={`x${fontLoads}`}
        type="number"
        dataKey="x"
        name={xTitle ?? labels.x}
        domain={['auto', 'auto']}
        tickFormatter={formatX}
        {...axis}
        {...xAxisTitle(xTitle)}
      />
      <YAxis
        key={`y${fontLoads}`}
        type="number"
        dataKey="y"
        name={yTitle ?? labels.y}
        domain={['auto', 'auto']}
        width="auto"
        tickFormatter={formatY}
        {...axis}
        {...yAxisTitle(yTitle)}
      />
      {bubbles ? (
        <ZAxis type="number" dataKey="z" name={bubbles.sizeTitle} range={BUBBLE_AREAS} />
      ) : (
        <ZAxis type="number" range={[POINT_AREA, POINT_AREA]} />
      )}
      {(showLegend ?? series.length > 1) && room !== null && (
        <Legend {...legendProps(legendPosition, hidden, undefined, room)} />
      )}
      <Tooltip
        content={tooltip}
        cursor={{ stroke: BORDER, strokeDasharray: '4 4' }}
        animationDuration={150}
      />
      {series.map((s, index) => {
        const color = seriesColor(index, colors);
        return (
          <Scatter
            key={seriesKey(index)}
            name={s.name}
            dataKey={seriesKey(index)}
            // On the value axis Recharts reads the series' key before the axis' own: the key, which the
            // legend hides by, holds the y.
            data={s.data.map((point) => ({
              ...point,
              series: index,
              [seriesKey(index)]: point.y,
            }))}
            fill={color}
            // Translucent bubbles, outlined in their own color, keep the overlapping ones readable.
            {...(bubbles ? { fillOpacity: 0.6, stroke: color, strokeWidth: 1 } : {})}
            hide={hidden.hidden.has(seriesKey(index))}
            {...ANIMATION}
          />
        );
      })}
      {referenceMarks({ referenceLines, referenceBands })}
      {children}
    </RechartsScatterChart>
  );
};

/** Points on two numeric axes, e.g. latency against load, one point per node. */
export const ScatterChart = ({ labels: ownLabels, ...props }: ScatterChartProps) => {
  const labels = useChartLabels('scatterChart', SCATTER_CHART_LABELS, ownLabels);
  return <XYChart {...props} labels={labels} />;
};

/** A scatter chart whose bubble size carries a third measure (`z`), e.g. request volume. */
export const BubbleChart = ({
  formatSize = formatNumber,
  labels: ownLabels,
  ...props
}: BubbleChartProps) => {
  const labels = useChartLabels('bubbleChart', BUBBLE_CHART_LABELS, ownLabels);
  return <XYChart {...props} labels={labels} bubbles={{ sizeTitle: labels.size, formatSize }} />;
};
