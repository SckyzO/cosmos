import { useState, type ComponentProps } from 'react';
import { Legend, Pie, PieChart, Tooltip } from 'recharts';
import { ANIMATION } from './core/animation';
import { ChartLegend, legendProps, useHiddenSeries } from './core/ChartLegend';
import { useLegendRoom } from './core/legendRoom';
import { ChartTooltip } from './core/ChartTooltip';
import { PANEL, seriesColor } from './core/colors';
import { seriesKey } from './core/data';
import { ChartEmpty, ChartSkeleton, frameProps } from './core/frame';
import { DONUT_CHART_LABELS, type CommonChartLabels, type DonutChartLabels } from './core/labels';
import { useChartLabels } from './core/labelsContext';
import { CenterText } from './core/radial';
import { shares } from './core/shares';
import type { ChartHeightProps, ChartLegendProps, ChartLoadingProps, ChartProps } from './types';

export type DonutChartVariant = 'donut' | 'pie';

export type DonutChartProps = ChartProps &
  ChartLoadingProps &
  ChartHeightProps &
  ChartLegendProps & {
    /** The value of each slice, drawn as its share of their sum. */
    series: number[];
    /** The name of each slice, in the order of `series`. */
    names: string[];
    /** Override the default Cosmos palette. */
    colors?: string[];
    /** Format the slice values in the center and the tooltip, and the total. */
    formatValue?: (value: number) => string;
    /** `donut` (default) leaves a hole with the total in it; `pie` fills the disc, with no center text. */
    variant?: DonutChartVariant;
    /** The small text under the center value, in place of "Total". An empty string draws nothing. Ignored by `pie`. Drawn as plain text. */
    centerLabel?: string;
    /** The center value, in place of the total (which `formatValue` formats). Ignored by `pie`. Drawn as plain text. */
    centerValue?: string;
    /**
     * Write each slice's value (through `formatValue`) and its share of the total in the
     * legend, in whole percents that add up to 100. With the legend on the left or the right
     * the figures sit in columns at the right edge of the legend.
     */
    legendValues?: boolean;
    /** The texts it writes, over `ChartLabelsProvider`'s `donutChart` and `chart` and the English defaults. */
    labels?: Partial<CommonChartLabels & DonutChartLabels>;
  };

// A pie's legend entries all carry the pie's data key: key them by position.
// A component of its own, so the entries are not remounted at every render.
const PieLegend = ({ payload, ...props }: ComponentProps<typeof ChartLegend>) => (
  <ChartLegend
    {...props}
    payload={payload?.map((entry, i) => ({ ...entry, dataKey: seriesKey(i) }))}
  />
);

export const DonutChart = ({
  series,
  names,
  colors,
  formatValue = String,
  variant = 'donut',
  centerLabel,
  centerValue,
  legendValues = false,
  legendPosition = 'bottom',
  heightOf = 'chart',
  labels: ownLabels,
  loading,
  ariaLabel,
  children,
  height = 280,
  width,
}: DonutChartProps) => {
  const labels = useChartLabels('donutChart', DONUT_CHART_LABELS, ownLabels);
  const hidden = useHiddenSeries();
  const { room, chartWidth, inRoom } = useLegendRoom({
    heightOf,
    width,
    position: legendPosition,
  });
  // The slice the pointer is on, shown in the center in place of the total.
  const [active, setActive] = useState<number>();
  const pie = variant === 'pie';
  const name = ariaLabel ?? (pie ? labels.pieName : labels.name)(names.join(', '));
  if (loading)
    return <ChartSkeleton ariaLabel={labels.loading(name)} height={height} width={width} />;
  if (series.length === 0) {
    return <ChartEmpty message={labels.empty} ariaLabel={name} height={height} width={width} />;
  }
  // A hidden slice keeps its place (and its legend entry) at zero.
  const data = names.map((label, i) => ({
    name: label,
    value: hidden.hidden.has(seriesKey(i)) ? 0 : series[i],
    fill: seriesColor(i, colors),
  }));
  const total = data.reduce((sum, slice) => sum + slice.value, 0);
  const slice = active === undefined ? undefined : data[active];
  const legend = legendProps(legendPosition, hidden, undefined, room ?? undefined);
  // The legend figures keep the whole series: hiding a slice does not move the others' share.
  const percents = shares(series);
  const detail = legendValues
    ? (index: number) => ({ value: formatValue(series[index]), share: `${percents[index]}%` })
    : undefined;
  return inRoom(
    <PieChart
      {...frameProps({ height, width: chartWidth, ariaLabel: name })}
      margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
    >
      <Pie
        data={data}
        dataKey="value"
        nameKey="name"
        innerRadius={pie ? 0 : '70%'}
        outerRadius="100%"
        paddingAngle={pie ? 0 : 3}
        cornerRadius={pie ? 0 : 6}
        // A pie has no gap between slices: a line in the color of the card tells them apart.
        stroke={pie ? PANEL : 'none'}
        strokeWidth={pie ? 2 : undefined}
        onMouseEnter={(_, index) => setActive(index)}
        onMouseLeave={() => setActive(undefined)}
        {...ANIMATION}
      />
      {!pie && (
        <CenterText
          value={slice ? formatValue(slice.value) : (centerValue ?? formatValue(total))}
          label={slice ? slice.name : (centerLabel ?? labels.total)}
        />
      )}
      <Tooltip content={<ChartTooltip format={formatValue} hideTitle />} animationDuration={150} />
      {room !== null && (
        <Legend
          {...legend}
          content={
            <PieLegend
              hidden={hidden.hidden}
              onToggle={hidden.toggle}
              column={legendPosition === 'left' || legendPosition === 'right'}
              detail={detail}
            />
          }
        />
      )}
      {children}
    </PieChart>
  );
};
