import { useId, type SVGProps } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
  type DotItemDotProps,
} from 'recharts';
import { ANIMATION } from './core/animation';
import { useKeptRows, useMarkSelect } from './core/barSelect';
import { GRID_PROPS, useAxis, xAxisTitle, yAxisTitle } from './core/axes';
import { ChartTooltip } from './core/ChartTooltip';
import { legendProps, useHiddenSeries } from './core/ChartLegend';
import { useLegendRoom } from './core/legendRoom';
import { BORDER, PANEL, seriesColor } from './core/colors';
import { hasNoData, safeId, seriesKey, toRows } from './core/data';
import { ChartEmpty, ChartSkeleton, frameProps } from './core/frame';
import {
  LINE_AREA_CHART_LABELS,
  type LineAreaChartLabels,
  type CommonChartLabels,
} from './core/labels';
import { useChartLabels } from './core/labelsContext';
import { POINT_RADIUS, PointColumns } from './core/PointColumns';
import type { PointSelection } from './core/pointSelect';
import { referenceMarks, referenceRows } from './core/reference';
import type {
  ChartAxisTitleProps,
  ChartHeightProps,
  ChartLegendProps,
  ChartLegendValue,
  ChartLoadingProps,
  ChartProps,
  ChartReferenceProps,
} from './types';

export type { PointSelection } from './core/pointSelect';
export type LineAreaChartVariant = 'area' | 'line';

/** How a series is drawn: a `solid` smooth curve, a `dashed` one, or a `step` line that jumps from value to value. */
export type LineAreaChartSeriesStyle = 'solid' | 'dashed' | 'step';

// The dash of a `dashed` series, as the reference lines have it.
const DASH = '6 4';

const markerPaint = (color: string) => ({ fill: PANEL, stroke: color, strokeWidth: 2 });

export type LineAreaChartSeries = {
  /** The name of the series, in the legend and the tooltip. */
  name: string;
  /** One value per category, in the order of `categories`. */
  data: number[];
  /** `solid` (default), `dashed` or `step`: a line that jumps from one value to the next, such as a quota or a replica count. */
  style?: LineAreaChartSeriesStyle;
};

export type LineAreaChartProps = ChartProps &
  ChartLoadingProps &
  ChartHeightProps &
  ChartLegendProps &
  ChartAxisTitleProps &
  ChartReferenceProps & {
    /** The lines, each with its `name` and its `data`. */
    series: LineAreaChartSeries[];
    /** The labels of the horizontal axis, one per value of each series. */
    categories: (string | number)[];
    /**
     * The categories the horizontal axis labels, such as every round 5 minutes of a time series.
     * Default: the axis labels the ones that fit. Either way, a label that would overlap the one
     * after it is left out.
     */
    xTicks?: (string | number)[];
    /** Write the horizontal axis labels, such as a time without its seconds. The tooltip keeps the category as it is. */
    formatXTick?: (category: string | number) => string;
    /** Override the default Cosmos palette. */
    colors?: string[];
    /** Format the y-axis labels and the tooltip values. */
    formatValue?: (value: number) => string;
    /** Show the legend (auto-true when 2+ series). */
    showLegend?: boolean;
    /**
     * Write a text after the name of each series in the legend, such as its last value: called with
     * the series and its index, it returns the text, or `{ text, intent }` to color it. Nothing is
     * written for `undefined` or an empty text. With the legend on the left or the right the texts
     * reach its right edge. Default: the names alone.
     */
    legendValue?: (
      series: LineAreaChartSeries,
      index: number
    ) => string | ChartLegendValue | undefined;
    /** `area` (default) fills under each line with a gradient; `line` draws the lines alone. */
    variant?: LineAreaChartVariant;
    /** Pile the series on each other, so the top line is the sum: the share of each in a total. */
    stacked?: boolean;
    /** Mark every data point with a dot. Default off: a dot appears under the pointer only. */
    markers?: boolean;
    /** Bottom of the y axis. Default 0. A value below it stretches the axis to show it. */
    min?: number;
    /** Top of the y axis. Default: from the data. A value above it stretches the axis to show it, so no point is drawn off the chart. */
    max?: number;
    /**
     * Makes each point a button, and is called with the one chosen by a click, Enter or Space:
     * `seriesIndex` is its rank in `series`, also with a series hidden from the legend, and
     * `categoryIndex` its rank in `categories`. A click anywhere in the plot chooses in the
     * category nearest to it the series nearest in height, or with `stacked` the one whose band
     * holds the click, so an element of `children` in the plot hears no click. The points are one
     * Tab stop: Left and Right change the category, Up and Down the series, Home and End go to the
     * ends of the series. A missing value has no point; a 0 has one. Each point is an element of
     * its own, which shows with a lot of them: with 1000 categories and 3 series the chart takes
     * about 4 times as long to draw, and a key or a click about 0.1 s.
     */
    onPointSelect?: (point: PointSelection) => void;
    /** The texts it writes, over `ChartLabelsProvider`'s `lineAreaChart` and `chart` and the English defaults. */
    labels?: Partial<CommonChartLabels & LineAreaChartLabels>;
  };

export const LineAreaChart = ({
  series,
  categories,
  xTicks,
  formatXTick,
  colors,
  formatValue,
  xTitle,
  yTitle,
  referenceLines,
  referenceLinesInTooltip,
  referenceBands,
  labels: ownLabels,
  loading,
  ariaLabel,
  children,
  height = 280,
  width,
  showLegend,
  legendValue,
  legendPosition = 'top',
  heightOf = 'chart',
  variant = 'area',
  stacked = false,
  markers = false,
  min,
  max,
  onPointSelect,
}: LineAreaChartProps) => {
  const labels = useChartLabels('lineAreaChart', LINE_AREA_CHART_LABELS, ownLabels);
  const uid = safeId(useId());
  const hidden = useHiddenSeries();
  const { room, chartWidth, inRoom } = useLegendRoom({
    heightOf,
    width,
    position: legendPosition,
  });
  const [axis, fontLoads] = useAxis();
  const {
    ref: marksRef,
    propsFor,
    choose,
    tooltip,
  } = useMarkSelect({
    onSelect: onPointSelect,
    attribute: 'data-point',
    // 1 where there is a point to choose, and 0 where the value is missing. While loading there is
    // none.
    bars: series.map((s, i) =>
      loading || hidden.hidden.has(seriesKey(i))
        ? []
        : categories.map((_, c) => (Number.isFinite(s.data[c]) ? 1 : 0))
    ),
    categories: categories.length,
    horizontal: false,
    nameOf: ({ seriesIndex, categoryIndex }) => {
      const { name: seriesName, data } = series[seriesIndex]!;
      return labels.pointName(
        seriesName,
        String(categories[categoryIndex]),
        (formatValue ?? String)(data[categoryIndex]!)
      );
    },
  });
  const rows = useKeptRows(toRows(categories, series), onPointSelect !== undefined);
  const name = ariaLabel ?? labels.name(series.map((s) => s.name).join(', '));
  if (loading)
    return <ChartSkeleton ariaLabel={labels.loading(name)} height={height} width={width} />;
  if (hasNoData(series)) {
    return <ChartEmpty message={labels.empty} ariaLabel={name} height={height} width={width} />;
  }
  const references = referenceRows(
    { referenceLines, referenceLinesInTooltip },
    labels.referenceLine,
    formatValue
  );
  const legendVisible = showLegend ?? series.length > 1;
  // By key, not by place: an element of `children` can have an entry between those of the series.
  const legendDetail =
    legendValue &&
    ((_: number, key: string) => {
      const index = series.findIndex((_, i) => seriesKey(i) === key);
      const value = index < 0 ? undefined : legendValue(series[index], index);
      const { text, intent } = typeof value === 'object' ? value : { text: value };
      return text ? { value: text, intent } : undefined;
    });
  // With points to choose, each category of a series has its mark: a button where there is a
  // value, drawn over the marker of `markers`.
  const pointDot = (seriesIndex: number, color: string) => {
    return ({ cx, cy, index: categoryIndex }: DotItemDotProps) => {
      const id = `${seriesIndex}:${categoryIndex}`;
      if (!Number.isFinite(series[seriesIndex]!.data[categoryIndex])) {
        return <circle key={id} data-gap={id} cx={cx} cy={0} r={1} fill="none" />;
      }
      return (
        <g key={id}>
          {markers && <circle data-marker="" cx={cx} cy={cy} r={3.5} {...markerPaint(color)} />}
          <circle
            cx={cx}
            cy={cy}
            // Wide enough for its focus ring to show around the dot under the keyboard.
            r={POINT_RADIUS}
            fill="transparent"
            {...(propsFor?.({ seriesIndex, categoryIndex }) as SVGProps<SVGCircleElement>)}
            // The pointer has the whole column (`PointColumns`), not this circle.
            style={{ outline: 'none', pointerEvents: 'none' }}
          />
        </g>
      );
    };
  };
  return inRoom(
    <AreaChart
      ref={marksRef}
      // With points to choose, the keyboard is theirs and not the chart's.
      {...frameProps({ height, width: chartWidth, ariaLabel: name, keyboard: !onPointSelect })}
      // Not the `img` of a chart with no keyboard, which would hide the buttons in it.
      {...(onPointSelect ? { role: 'group' } : {})}
      data={rows}
      // With points to choose, room for the focus ring of one in a corner of the plot.
      margin={
        onPointSelect
          ? { top: POINT_RADIUS + 2, right: POINT_RADIUS + 2, bottom: 0, left: 0 }
          : { top: 4, right: 8, bottom: 0, left: 0 }
      }
    >
      {variant === 'area' && (
        <defs>
          {series.map((_, i) => (
            <linearGradient key={seriesKey(i)} id={`${uid}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={seriesColor(i, colors)} stopOpacity={0.32} />
              <stop offset="100%" stopColor={seriesColor(i, colors)} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
      )}
      <CartesianGrid {...GRID_PROPS} />
      <XAxis
        key={`x${fontLoads}`}
        dataKey="category"
        ticks={xTicks}
        tickFormatter={formatXTick}
        {...axis}
        {...xAxisTitle(xTitle)}
      />
      <YAxis
        key={`y${fontLoads}`}
        domain={[min ?? 0, max ?? 'auto']}
        width="auto"
        tickFormatter={formatValue}
        {...axis}
        {...yAxisTitle(yTitle)}
      />
      {legendVisible && room !== null && (
        <Legend {...legendProps(legendPosition, hidden, legendDetail, room)} />
      )}
      <Tooltip
        content={<ChartTooltip format={formatValue} references={references} />}
        cursor={{ stroke: BORDER, strokeDasharray: '4 4' }}
        animationDuration={150}
        {...tooltip}
      />
      {series.map((s, i) => {
        const color = seriesColor(i, colors);
        return (
          <Area
            key={seriesKey(i)}
            name={s.name}
            dataKey={seriesKey(i)}
            type={s.style === 'step' ? 'step' : 'monotone'}
            stroke={color}
            strokeWidth={2.25}
            strokeDasharray={s.style === 'dashed' ? DASH : undefined}
            stackId={stacked ? 'stack' : undefined}
            fill={variant === 'area' ? `url(#${uid}-${i})` : 'none'}
            dot={
              onPointSelect
                ? pointDot(i, color)
                : markers
                  ? { r: 3.5, ...markerPaint(color) }
                  : false
            }
            activeDot={{ r: 5, fill: PANEL, stroke: color, strokeWidth: 2.5 }}
            hide={hidden.hidden.has(seriesKey(i))}
            {...ANIMATION}
          />
        );
      })}
      {referenceMarks({ referenceLines, referenceBands })}
      {children}
      {onPointSelect && <PointColumns stacked={stacked} onPick={choose!} />}
    </AreaChart>
  );
};
