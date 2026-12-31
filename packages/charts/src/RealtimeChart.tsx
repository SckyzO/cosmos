import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';
import { GRID_PROPS, TEXT_SIZE, useAxis, xAxisTitle, yAxisTitle } from './core/axes';
import { TooltipCard } from './core/ChartTooltip';
import { BORDER, PANEL, SERIES, STATUS_CRIT, STATUS_WARN, TEXT } from './core/colors';
import { frameProps } from './core/frame';
import {
  REALTIME_CHART_LABELS,
  type CommonChartLabels,
  type RealtimeChartLabels,
} from './core/labels';
import { useChartLabels } from './core/labelsContext';
import type { ChartAxisTitleProps, ChartProps } from './types';

export type RealtimeChartProps = ChartProps &
  ChartAxisTitleProps & {
    /** Called at each interval for the next sample. Default: a random walk from 50, between 20 and 95. */
    generator?: () => number;
    /** Interval in ms — defaults to 2000. */
    intervalMs?: number;
    /** How many samples the chart shows: a new one pushes the oldest out. */
    windowSize?: number;
    /** Bottom of the y axis. Default 0. */
    min?: number;
    /** Top of the y axis, above `min`. Default 100. */
    max?: number;
    /** Where the warning line sits, in the units of the y axis. `labels.warn` is written on it. */
    warnThreshold?: number;
    /** Where the critical line sits, in the units of the y axis. `labels.crit` is written on it. */
    critThreshold?: number;
    /**
     * Label the x axis with the time of each sample (`14:03:25`, in local time), and the
     * tooltip with it, and `xTitle` has an axis to name. Default off: no x axis.
     */
    showTimeAxis?: boolean;
    /** Format the y-axis labels and the tooltip values. */
    formatValue?: (value: number) => string;
    /** The texts it writes, over `ChartLabelsProvider`'s `realtimeChart` and `chart` and the English defaults. */
    labels?: Partial<CommonChartLabels & RealtimeChartLabels>;
  };

type Sample = { time: number; value: number };

// The time axis reads as a clock.
const CLOCK = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const clock = (timestamp: number) => CLOCK.format(timestamp);

/** A threshold: a line in its status color, and a label on it unless `label` is empty. */
const Threshold = ({ y, label, color }: { y: number; label: string; color: string }) => (
  <ReferenceLine
    y={y}
    stroke={color}
    strokeWidth={1.5}
    strokeDasharray="6 4"
    label={
      label === ''
        ? undefined
        : {
            value: label,
            position: 'insideTopRight',
            offset: 4,
            // Text on the card, whatever the status color: it reads on every theme.
            fill: TEXT,
            style: { fill: TEXT, fontSize: TEXT_SIZE, fontWeight: 600 },
          }
    }
  />
);

// One walk per chart: a module-level one made every instance continue the last.
const createDefaultGenerator = () => {
  let last = 50;
  return () => {
    last += (Math.random() - 0.5) * 8;
    last = Math.max(20, Math.min(95, last));
    return Math.round(last);
  };
};

export const RealtimeChart = ({
  generator,
  intervalMs = 2000,
  windowSize = 30,
  min = 0,
  max = 100,
  warnThreshold = 70,
  critThreshold = 85,
  showTimeAxis = false,
  xTitle,
  yTitle,
  formatValue,
  labels: ownLabels,
  ariaLabel,
  children,
  height = 240,
  width,
}: RealtimeChartProps) => {
  const labels = useChartLabels('realtimeChart', REALTIME_CHART_LABELS, ownLabels);
  const [axis, fontLoads] = useAxis();
  const [defaultGenerator] = useState(createDefaultGenerator);
  const generate = generator ?? defaultGenerator;
  // Each sample with the time it was taken, for the time axis. A window that
  // starts full is dated as if it had been filled at the sampling pace.
  const [mountedAt] = useState(Date.now);
  const [samples, setSamples] = useState<Sample[]>(() =>
    Array.from({ length: windowSize }, (_, index) => ({
      time: mountedAt - (windowSize - 1 - index) * intervalMs,
      value: generate(),
    }))
  );

  // A new windowSize trims the oldest samples or prepends new ones. Adjusted
  // while rendering, which React redoes at once without painting the old window.
  const [sizedFor, setSizedFor] = useState(windowSize);
  if (sizedFor !== windowSize) {
    setSizedFor(windowSize);
    const missing = windowSize - samples.length;
    const oldest = samples[0]?.time ?? mountedAt;
    setSamples(
      missing <= 0
        ? samples.slice(samples.length - windowSize)
        : [
            ...Array.from({ length: missing }, (_, index) => ({
              time: oldest - (missing - index) * intervalMs,
              value: generate(),
            })),
            ...samples,
          ]
    );
  }

  useEffect(() => {
    const id = setInterval(() => {
      setSamples((current) => [...current.slice(1), { time: Date.now(), value: generate() }]);
    }, intervalMs);
    return () => clearInterval(id);
  }, [generate, intervalMs]);

  const format = formatValue ?? String;

  // The card of the sample under the pointer, with its time when the axis shows it.
  const tooltip = ({ active, payload }: Partial<TooltipContentProps>) => {
    const sample = payload?.[0]?.payload as Sample | undefined;
    if (!active || !sample) return null;
    return (
      <TooltipCard
        title={showTimeAxis ? clock(sample.time) : undefined}
        rows={[{ name: labels.value, value: format(sample.value), color: SERIES[0] }]}
      />
    );
  };

  return (
    <LineChart
      {...frameProps({
        height,
        width,
        ariaLabel: ariaLabel ?? labels.name,
      })}
      data={samples}
      // The label of the lowest value is centred on the bottom edge of the plot: without the time
      // axis under it, the chart keeps room for its lower half, which was cut.
      margin={{ top: 4, right: 12, bottom: showTimeAxis ? 0 : 10, left: 0 }}
    >
      <CartesianGrid {...GRID_PROPS} />
      {/* The samples are not on a scale of their own unless the axis is the clock. */}
      <XAxis
        key={`x${fontLoads}`}
        dataKey="time"
        type="number"
        domain={['dataMin', 'dataMax']}
        hide={!showTimeAxis}
        tickFormatter={clock}
        {...axis}
        {...(showTimeAxis ? xAxisTitle(xTitle) : {})}
      />
      <YAxis
        key={`y${fontLoads}`}
        domain={[min, max]}
        allowDataOverflow
        // The bottom tick is `min`: keep it.
        interval={0}
        width="auto"
        tickFormatter={formatValue}
        {...axis}
        {...yAxisTitle(yTitle)}
      />
      <Threshold y={warnThreshold} label={labels.warn} color={STATUS_WARN} />
      <Threshold y={critThreshold} label={labels.crit} color={STATUS_CRIT} />
      <Tooltip
        content={tooltip}
        cursor={{ stroke: BORDER, strokeDasharray: '4 4' }}
        animationDuration={0}
      />
      <Line
        name={labels.value}
        dataKey="value"
        type="monotone"
        stroke={SERIES[0]}
        strokeWidth={2}
        dot={false}
        activeDot={{ r: 5, fill: PANEL, stroke: SERIES[0], strokeWidth: 2.5 }}
        // A new sample moves the window: no animation, so the line redraws steadily.
        isAnimationActive={false}
      />
      {children}
    </LineChart>
  );
};
