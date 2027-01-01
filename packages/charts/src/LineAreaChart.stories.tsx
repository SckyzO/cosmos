import { Profiler, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Area, ReferenceLine } from 'recharts';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { BumpChart } from './BumpChart';
import { ChartLabelsProvider } from './ChartLabelsProvider';
import { SERIES_FALLBACKS } from './core/colors';
import { LineAreaChart, type PointSelection } from './LineAreaChart';
import { frenchChartLabels } from './locales/fr';
import {
  axisTitles,
  bandSpan,
  closeTooltip,
  expectAccessibleChart,
  expectEmptyMessage,
  expectFitsNarrowBox,
  expectLegendsOnTheirSide,
  expectLineIntentColor,
  expectNoInjectedImage,
  expectReferenceLabelsFollowTextSize,
  expectRepaintsWithTheme,
  expectTextFollowsTextSize,
  HOSTILE,
  LegendSides,
  legendTexts,
  linePixel,
  loadLateFont,
  NarrowBox,
  openTooltip,
  pixelOnAxis,
  referenceBandEls,
  referenceLabels,
  referenceLineEls,
  resolveColor,
  seriesStrokes,
  surface,
  tickTexts,
  tooltipCard,
  tooltipRows,
  hoverPlot,
} from './storybook-recharts';
import { seriesColor } from './theme';

const HOURS = ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '21h', '24h'];
const WEEKS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'];
const HOURLY = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`);
const STATUS_COLORS = ['#10b981', '#ef4444'];
const ms = (v: number) => `${v} ms`;

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
    {children}
  </div>
);

const meta = {
  title: 'Charts/Line & Area',
  component: LineAreaChart,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Wrap>
        <Story />
      </Wrap>
    ),
  ],
} satisfies Meta<typeof LineAreaChart>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── Stories ──────────────────────────────────────────────────────────────────

/** One series on a category axis: smooth line, gradient fill. */
export const Basic: Story = {
  args: {
    series: [{ name: 'CPU', data: [12, 19, 23, 31, 22, 18, 25, 33, 30] }],
    categories: HOURS,
  },
};

/**
 * Several series overlap, drawn in palette order. With two or more series the
 * legend shows above the plot; `showLegend` forces it on or off.
 */
export const MultiSeries: Story = {
  args: {
    series: [
      { name: 'p50 latency (ms)', data: [42, 45, 48, 61, 58, 52, 55, 63, 50] },
      { name: 'p95 latency (ms)', data: [118, 124, 131, 172, 160, 141, 150, 184, 137] },
      { name: 'p99 latency (ms)', data: [210, 226, 240, 318, 296, 262, 281, 342, 251] },
    ],
    categories: HOURS,
  },
};

/**
 * `legendValue` writes a text after each name: here the last value. An `intent` colors it, and
 * the text says what the color means.
 */
export const LegendValues: Story = {
  args: {
    ariaLabel: 'GPU temperature',
    formatValue: (v) => `${v} °C`,
    legendValue: ({ data }) => {
      const last = data.at(-1);
      if (last === undefined) return 'no sample';
      return last > 85 ? { text: `${last} °C, above 85 °C`, intent: 'warning' } : `${last} °C`;
    },
    series: [
      { name: 'GPU 0', data: [61, 63, 66, 71, 70, 68, 69, 72, 71] },
      { name: 'GPU 1', data: [64, 68, 74, 79, 83, 82, 85, 88, 91] },
      { name: 'GPU 2', data: [] },
    ],
    referenceLines: [{ value: 85, intent: 'warning', dashed: true }],
    categories: HOURS,
  },
};

const EIGHT_GPUS = Array.from({ length: 8 }, (_, gpu) => ({
  name: `GPU ${gpu}`,
  data: HOURS.map((_, i) => 60 + ((gpu * 7 + i * 3) % 20)),
}));

/**
 * `heightOf="plot"` makes `height` the height of the plot and its axes: the legend takes more lines
 * in the narrow card, and the lines are as high in both.
 */
export const HeightOfThePlot: Story = {
  args: {
    ariaLabel: 'GPU temperature',
    height: 180,
    heightOf: 'plot',
    formatValue: (v) => `${v} °C`,
    legendValue: ({ data }) => `${data.at(-1)} °C`,
    series: EIGHT_GPUS,
    categories: HOURS,
  },
  render: (args) => (
    <div className="flex flex-wrap items-start gap-6">
      <div className="w-full max-w-75" data-card="narrow">
        <LineAreaChart {...args} />
      </div>
      <div className="w-full max-w-150" data-card="wide">
        <LineAreaChart {...args} />
      </div>
    </div>
  ),
};

/** The fill runs from the line to zero, below the axis too. */
export const NegativeValues: Story = {
  args: {
    series: [
      {
        name: 'Error budget left (%)',
        data: [100, 92, 85, 79, 70, 58, 41, 22, 6, -8, -15, -4],
      },
    ],
    categories: WEEKS,
  },
};

/**
 * A day of hourly samples. There is no datetime axis: the timestamps are
 * categories, and the axis skips the labels that don't fit.
 */
export const HourlySamples: Story = {
  args: {
    series: [
      {
        name: 'Requests/s',
        data: [
          820, 640, 510, 460, 450, 520, 780, 1240, 1810, 2240, 2460, 2580, 2610, 2550, 2490, 2420,
          2380, 2290, 2050, 1760, 1480, 1260, 1050, 910,
        ],
      },
    ],
    categories: HOURLY,
  },
};

/** `height` fits the chart in a dashboard tile. */
export const CompactHeight: Story = {
  args: {
    height: 160,
    series: [{ name: 'Memory (%)', data: [61, 63, 62, 66, 70, 68, 72, 74, 71] }],
    categories: HOURS,
  },
};

/** `colors` overrides the palette, here with the status colors. */
export const CustomColors: Story = {
  args: {
    colors: STATUS_COLORS,
    series: [
      { name: 'Healthy nodes', data: [118, 120, 119, 112, 109, 114, 117, 120, 121] },
      { name: 'Failed nodes', data: [4, 2, 3, 10, 13, 8, 5, 2, 1] },
    ],
    categories: HOURS,
  },
};

/** `formatValue` formats the y-axis labels and the tooltip values. */
export const FormattedValues: Story = {
  args: {
    formatValue: ms,
    series: [{ name: 'p95 latency', data: [118, 124, 131, 172, 160, 141, 150, 184, 137] }],
    categories: HOURS,
  },
};

/** `xTitle` and `yTitle` name the axes, so the tick labels need no unit. */
export const AxisTitles: Story = {
  args: { ...Basic.args, xTitle: 'Hour of day', yTitle: 'CPU usage (%)' },
};

export const AxisTitlesChecks: Story = {
  ...AxisTitles,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(axisTitles(canvasElement)).toEqual({ x: ['Hour of day'], y: ['CPU usage (%)'] })
    );
  },
};

/**
 * The axis labels, the axis titles, the legend and the tooltip are drawn at the
 * size of the text size setting, as the page's text is: a larger setting makes
 * the chart text larger.
 */
export const TextFollowsTheTextSize: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...Basic.args,
    xTitle: 'Hour of day',
    series: [
      { name: 'CPU', data: [31, 40, 28, 51, 42, 109, 100, 120, 130] },
      { name: 'Memory', data: [11, 32, 45, 32, 34, 52, 41, 60, 66] },
    ],
  },
  play: ({ canvasElement }) => expectTextFollowsTextSize(canvasElement),
};

/** With no data, the chart draws `labels.empty` (default "No data") in place of the plot. */
export const Empty: Story = {
  args: { series: [], categories: [] },
};

export const EmptyChecks: Story = {
  ...Empty,
  tags: ['!dev', '!autodocs'],
  play: expectEmptyMessage('No data'),
};

/** A chart with no data draws its message without the axis titles. */
export const EmptyDrawsNoAxisTitles: Story = {
  tags: ['!dev', '!autodocs'],
  args: { series: [], categories: [], xTitle: 'Hour of day', yTitle: 'CPU usage (%)' },
  play: async (context) => {
    await expectEmptyMessage('No data')(context);
    await expect(axisTitles(context.canvasElement)).toEqual({ x: [], y: [] });
  },
};

/** `labels.empty` says why there is nothing to draw. */
export const EmptyWithMessage: Story = {
  args: {
    series: [{ name: 'CPU', data: [] }],
    categories: [],
    labels: { empty: 'No samples in the last hour' },
  },
};

export const EmptyWithMessageChecks: Story = {
  ...EmptyWithMessage,
  tags: ['!dev', '!autodocs'],
  play: expectEmptyMessage('No samples in the last hour'),
};

/**
 * `children` takes Recharts elements, drawn inside the chart after the ones it
 * builds: here a `ReferenceLine` for a threshold, in the units of the series.
 * Colors are CSS variables, so the line follows the theme.
 */
export const ReferenceLineInChildren: Story = {
  args: {
    series: [{ name: 'CPU', data: [12, 19, 23, 31, 22, 18, 25, 33, 30] }],
    categories: HOURS,
    yTitle: 'CPU usage (%)',
    children: (
      <ReferenceLine
        y={28}
        stroke="var(--color-status-warn)"
        strokeDasharray="6 4"
        label={{ value: 'WARN 28%', position: 'insideTopLeft', fill: 'var(--color-text-muted)' }}
      />
    ),
  },
};

export const ReferenceLineInChildrenChecks: Story = {
  ...ReferenceLineInChildren,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const line = canvasElement.querySelector('.recharts-reference-line line');
      expect(line).not.toBeNull();
      expect(resolveColor(getComputedStyle(line as Element).stroke)).toBe(
        resolveColor(
          getComputedStyle(document.documentElement).getPropertyValue('--color-status-warn')
        )
      );
      // The label is drawn in a layer of its own, above the series.
      expect(canvasElement.textContent).toContain('WARN 28%');
    });
  },
};

// The point a series curve ends on, from its path: the last pair of numbers.
const curveEnd = (curve: SVGPathElement) => {
  const numbers = (curve.getAttribute('d') ?? '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  return { x: numbers[numbers.length - 2], y: numbers[numbers.length - 1] };
};

const SERIES_COUNT = 3;

const curves = (root: HTMLElement) => [
  ...root.querySelectorAll<SVGPathElement>('.recharts-area-curve'),
];

/** `variant="line"` draws the lines alone, with no fill under them. */
export const LineVariant: Story = {
  args: { ...MultiSeries.args, variant: 'line' },
};

export const LineVariantChecks: Story = {
  ...LineVariant,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(SERIES_COUNT));
    // No gradient, and the area under each line has no fill.
    await expect(canvasElement.querySelectorAll('linearGradient')).toHaveLength(0);
    for (const area of canvasElement.querySelectorAll('.recharts-area-area')) {
      await expect(getComputedStyle(area).fill).toBe('none');
    }
  },
};

/** The default is still the area, with a gradient fill under each line. */
export const AreaIsTheDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: MultiSeries.args,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(SERIES_COUNT));
    await expect(canvasElement.querySelectorAll('linearGradient')).toHaveLength(SERIES_COUNT);
    for (const area of canvasElement.querySelectorAll('.recharts-area-area')) {
      await expect(getComputedStyle(area).fill).toMatch(/^url\(/);
    }
  },
};

/**
 * `stacked` piles the series on each other, so the top line is their sum: the
 * share of each in a total.
 */
export const Stacked: Story = {
  args: {
    categories: HOURS,
    stacked: true,
    yTitle: 'Requests / s',
    series: [
      { name: 'Reads', data: [120, 90, 160, 210, 180, 240, 200, 170, 130] },
      { name: 'Writes', data: [40, 30, 70, 90, 80, 110, 90, 60, 50] },
      { name: 'Other', data: [20, 25, 15, 30, 35, 25, 40, 30, 20] },
    ],
  },
};

export const StackedChecks: Story = {
  ...Stacked,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(3));
    // The last point of the top line sits at the sum 130 + 50 + 20 = 200.
    await waitFor(() => {
      const top = curves(canvasElement)[2];
      expect(curveEnd(top).y).toBeCloseTo(pixelOnAxis(canvasElement, 'yAxis', 200), 0);
    });
  },
};

/** Without `stacked`, the same series are drawn each from zero. */
export const NotStackedByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Stacked.args, stacked: false },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(3));
    await waitFor(() => {
      const top = curves(canvasElement)[2];
      expect(curveEnd(top).y).toBeCloseTo(pixelOnAxis(canvasElement, 'yAxis', 20), 0);
    });
  },
};

/** `markers` draws a dot on every point. */
export const Markers: Story = {
  args: { ...MultiSeries.args, variant: 'line', markers: true },
};

export const MarkersChecks: Story = {
  ...Markers,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('.recharts-area-dot')).toHaveLength(
        SERIES_COUNT * HOURS.length
      )
    );
  },
};

/** No dot is drawn by default. */
export const NoMarkersByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: MultiSeries.args,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(SERIES_COUNT));
    await expect(canvasElement.querySelectorAll('.recharts-area-dot')).toHaveLength(0);
  },
};

/**
 * A series `style` is `solid` (the default smooth curve), `dashed`, or `step`,
 * a line that jumps from one value to the next: a quota, a replica count.
 */
export const SeriesStyles: Story = {
  args: {
    categories: HOURS,
    variant: 'line',
    yTitle: 'Pods',
    series: [
      { name: 'Used', data: [12, 19, 23, 31, 22, 18, 25, 33, 30] },
      { name: 'Forecast', style: 'dashed', data: [14, 18, 24, 29, 25, 21, 24, 30, 32] },
      { name: 'Quota', style: 'step', data: [20, 20, 25, 25, 30, 30, 35, 35, 40] },
    ],
  },
};

export const SeriesStylesChecks: Story = {
  ...SeriesStyles,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(3));
    const [solid, dashed, step] = curves(canvasElement);
    await expect(solid.getAttribute('stroke-dasharray')).toBeNull();
    await expect(dashed.getAttribute('stroke-dasharray')).toBe('6 4');
    // A step line has square corners only; the others are smooth curves.
    await expect(step.getAttribute('d')).not.toContain('C');
    await expect(solid.getAttribute('d')).toContain('C');
    await expect(dashed.getAttribute('d')).toContain('C');
  },
};

/**
 * `referenceLinesInTooltip` lists the reference lines under the values of the point: hover the
 * chart to read the memory in use, then each threshold with its color and its value, written by
 * `formatValue` like the axis. `name` names a line in the tooltip when its `label` says more, or
 * when it has none.
 */
export const ReferenceLinesInTooltip: Story = {
  args: {
    series: [{ name: 'Memory used', data: [71, 74, 78, 83, 88, 92, 93, 90, 86] }],
    categories: HOURS,
    min: 60,
    max: 100,
    formatValue: (v) => `${v} %`,
    referenceLines: [
      { value: 90, name: 'Warning', label: 'Warning 90 %', intent: 'warning', dashed: true },
      { value: 95, name: 'Critical', label: 'Critical 95 %', intent: 'danger', dashed: true },
    ],
    referenceLinesInTooltip: true,
  },
};

export const ReferenceLinesInTooltipChecks: Story = {
  ...ReferenceLinesInTooltip,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.99);
    await expect(tooltipRows(canvasElement)).toEqual([
      'Memory used86 %',
      'Warning90 %',
      'Critical95 %',
    ]);
    // The chip of a threshold is a stroke in the color of its line, the series' one a disc.
    const chips = [...(tooltipCard(canvasElement)?.querySelectorAll('li > [aria-hidden]') ?? [])];
    const colors = referenceLineEls(canvasElement).map((line) => getComputedStyle(line).stroke);
    await expect(chips.map((chip) => getComputedStyle(chip).height)).toEqual([
      '10px',
      '2px',
      '2px',
    ]);
    await expect(getComputedStyle(chips[1]).backgroundImage).toContain(colors[0]);
    await expect(getComputedStyle(chips[2]).backgroundImage).toContain(colors[1]);
    await expect(colors[0]).not.toBe(colors[1]);
    await closeTooltip(canvasElement);
  },
};

/** Off by default: the tooltip of a chart with reference lines lists its series alone. */
export const ReferenceLinesStayOutOfTheTooltipByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...ReferenceLinesInTooltip.args, referenceLinesInTooltip: undefined },
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.99);
    await expect(tooltipRows(canvasElement)).toEqual(['Memory used86 %']);
    await closeTooltip(canvasElement);
  },
};

/** A line takes its `label` when it has no `name`, and a generic name, a label, when it has neither. */
export const ReferenceLinesInTooltipWithoutAName: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...ReferenceLinesInTooltip.args,
    referenceLines: [{ value: 80, label: 'Budget' }, { value: 90 }],
  },
  render: (args) => (
    <>
      <div data-testid="english">
        <LineAreaChart {...args} />
      </div>
      <ChartLabelsProvider labels={frenchChartLabels}>
        <div data-testid="french">
          <LineAreaChart {...args} />
        </div>
      </ChartLabelsProvider>
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const [id, fallback] of [
      ['english', 'Reference line'],
      ['french', 'Ligne de référence'],
    ]) {
      const chart = within(canvasElement).getByTestId(id);
      await openTooltip(chart, 0.99);
      await expect(tooltipRows(chart)).toEqual([
        'Memory used86 %',
        'Budget80 %',
        `${fallback}90 %`,
      ]);
      await closeTooltip(chart);
    }
  },
};

/**
 * A point where no series has a value has no tooltip, thresholds or not; one where a series lacks
 * its value lists the others, then the thresholds.
 */
export const ReferenceLinesInTooltipWithMissingValues: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...ReferenceLinesInTooltip.args,
    series: [
      { name: 'cn001', data: [71, 74, 78, 83, 88, 92, 93, 90] },
      { name: 'cn002', data: [70, 72, 75, 79] },
    ],
  },
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.55);
    await expect(tooltipRows(canvasElement)).toEqual(['cn00188 %', 'Warning90 %', 'Critical95 %']);
    await waitFor(() => {
      hoverPlot(canvasElement, 0.99);
      expect(tooltipCard(canvasElement)).toBeNull();
    });
    await closeTooltip(canvasElement);
  },
};

/**
 * `referenceLines` draws a line at a value of the vertical axis, `intent`
 * picks its color from the theme (`neutral` by default), `dashed` dashes it and
 * `label` names it. A line the data does not reach makes the axis reach it.
 */
export const ReferenceLines: Story = {
  args: {
    series: [{ name: 'CPU', data: [12, 19, 23, 31, 22, 18, 25, 33, 30] }],
    categories: HOURS,
    yTitle: 'CPU usage (%)',
    referenceLines: [
      { value: 40, label: 'Critical 40%', intent: 'danger' },
      { value: 28, label: 'Warning 28%', intent: 'warning', dashed: true },
      { value: 15, label: 'Baseline', dashed: true },
      { value: 8, label: 'Floor', intent: 'success' },
    ],
  },
};

export const ReferenceLinesChecks: Story = {
  ...ReferenceLines,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(referenceLineEls(canvasElement)).toHaveLength(4));
    await waitFor(() =>
      expect(referenceLabels(canvasElement)).toEqual([
        'Baseline',
        'Critical 40%',
        'Floor',
        'Warning 28%',
      ])
    );
    const lines = referenceLineEls(canvasElement);
    // Only the lines asked to be dashed are.
    await expect(lines.map((line) => line.getAttribute('stroke-dasharray'))).toEqual([
      null,
      '6 4',
      '6 4',
      null,
    ]);
  },
};

/** Each intent takes its color from the theme, and follows a theme switch. */
export const ReferenceLineIntentsFollowTheTheme: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...ReferenceLines.args,
    referenceLines: [
      { value: 8, intent: 'success' },
      { value: 28, intent: 'warning' },
      { value: 40, intent: 'danger' },
      { value: 15 },
    ],
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(referenceLineEls(canvasElement)).toHaveLength(4));
    await expectLineIntentColor(canvasElement, 0, '--color-status-ok');
    await expectLineIntentColor(canvasElement, 1, '--color-status-warn');
    await expectLineIntentColor(canvasElement, 2, '--color-status-crit');
    await expectLineIntentColor(canvasElement, 3, '--color-text-muted');
  },
};

/** A line sits at the pixel its value has on the axis: the ticks and the line share one scale. */
export const ReferenceLinesSitAtTheirValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...Basic.args,
    referenceLines: [{ value: 10 }, { value: 22.5 }, { value: 30 }],
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const lines = referenceLineEls(canvasElement);
      expect(lines).toHaveLength(3);
      [10, 22.5, 30].forEach((value, i) =>
        expect(linePixel(lines[i], 'yAxis')).toBeCloseTo(
          pixelOnAxis(canvasElement, 'yAxis', value),
          0
        )
      );
    });
  },
};

/** A line beyond the data stretches the axis to reach it, instead of vanishing. */
export const ReferenceLineBeyondTheDataExtendsTheAxis: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Basic.args, referenceLines: [{ value: 80, label: 'Limit 80%', intent: 'danger' }] },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const [line] = referenceLineEls(canvasElement);
      expect(line).toBeDefined();
      const ticks = tickTexts(canvasElement, 'yAxis').map(Number);
      expect(Math.max(...ticks)).toBeGreaterThanOrEqual(80);
      expect(linePixel(line, 'yAxis')).toBeCloseTo(pixelOnAxis(canvasElement, 'yAxis', 80), 0);
    });
  },
};

/**
 * `referenceBands` shades the plot between two values, behind the series, in
 * the color of its `intent`.
 */
export const ReferenceBands: Story = {
  args: {
    series: [
      { name: 'CPU', data: [12, 19, 23, 31, 22, 18, 25, 33, 30] },
      { name: 'Memory', data: [34, 36, 41, 39, 44, 47, 43, 49, 52] },
    ],
    categories: HOURS,
    yTitle: 'Usage (%)',
    referenceBands: [
      { from: 0, to: 20, label: 'Idle', intent: 'success' },
      { from: 20, to: 40, label: 'Busy' },
      { from: 40, to: 60, label: 'Saturated', intent: 'danger' },
    ],
    referenceLines: [{ value: 40, label: 'Alert at 40%', intent: 'warning', dashed: true }],
  },
};

export const ReferenceBandsChecks: Story = {
  ...ReferenceBands,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(referenceBandEls(canvasElement)).toHaveLength(3));
    await waitFor(() =>
      expect(referenceLabels(canvasElement)).toEqual(['Alert at 40%', 'Busy', 'Idle', 'Saturated'])
    );
    // A band covers its values on the axis, from the lower to the higher.
    const bands = referenceBandEls(canvasElement);
    [
      [0, 20],
      [20, 40],
      [40, 60],
    ].forEach(([from, to], i) => {
      const [top, bottom] = bandSpan(bands[i], 'yAxis');
      expect(top).toBeCloseTo(pixelOnAxis(canvasElement, 'yAxis', to), 0);
      expect(bottom).toBeCloseTo(pixelOnAxis(canvasElement, 'yAxis', from), 0);
    });
    // The band sits behind the series: the area is drawn after it.
    const order = [...canvasElement.querySelectorAll('.recharts-reference-area, .recharts-area')];
    const isBand = order.map((el) => el.classList.contains('recharts-reference-area'));
    await expect(isBand.indexOf(false)).toBeGreaterThan(isBand.lastIndexOf(true));
  },
};

/** The text of a label follows the text size setting, as the axes do. */
export const ReferenceLabelsFollowTheTextSize: Story = {
  tags: ['!dev', '!autodocs'],
  args: ReferenceBands.args,
  play: ({ canvasElement }) => expectReferenceLabelsFollowTextSize(canvasElement),
};

/** Labels do not widen the page on a narrow screen. */
export const ReferenceLabelsFitNarrowBox: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...ReferenceBands.args, width: 900 },
  render: (args) => (
    <NarrowBox>
      <LineAreaChart {...args} />
    </NarrowBox>
  ),
  play: expectFitsNarrowBox,
};

// ── Interaction tests ────────────────────────────────────────────────────────

/** A multi-series chart shows one legend entry per series, in order. */
export const LegendListsEverySeries: Story = {
  tags: ['!dev', '!autodocs'],
  args: MultiSeries.args,
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(legendTexts(canvasElement)).toEqual([
        'p50 latency (ms)',
        'p95 latency (ms)',
        'p99 latency (ms)',
      ])
    );
  },
};

/** A single series has nothing to tell apart: no legend unless forced. */
export const SingleSeriesHasNoLegend: Story = {
  tags: ['!dev', '!autodocs'],
  args: Basic.args,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.recharts-area')).not.toBeNull());
    await expect(legendTexts(canvasElement)).toEqual([]);
  },
};

/** A click on a legend entry hides its series and shows it again; the keyboard does the same. */
export const LegendTogglesSeries: Story = {
  tags: ['!dev', '!autodocs'],
  args: MultiSeries.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const curves = () => canvasElement.querySelectorAll('.recharts-area-curve').length;
    await waitFor(() => expect(curves()).toBe(3));
    const p95 = canvas.getByRole('button', { name: 'p95 latency (ms)' });
    await expect(p95).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(p95);
    await waitFor(() => expect(curves()).toBe(2));
    await expect(p95).toHaveAttribute('aria-pressed', 'false');
    // Series keep their order and their color when one is hidden.
    await expect(legendTexts(canvasElement)).toEqual([
      'p50 latency (ms)',
      'p95 latency (ms)',
      'p99 latency (ms)',
    ]);
    p95.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(curves()).toBe(3));
    await expect(p95).toHaveAttribute('aria-pressed', 'true');
  },
};

/** Each series line takes the color of its index in `colors`. */
export const ColorsOverridePalette: Story = {
  tags: ['!dev', '!autodocs'],
  args: CustomColors.args,
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(seriesStrokes(canvasElement).map(resolveColor)).toEqual(
        STATUS_COLORS.map(resolveColor)
      )
    );
  },
};

/** A clock time, `HH:MM:SS`, `seconds` after midnight. */
const clockOf = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');

// Half an hour of samples every 5 seconds from 10:47:35, as a monitoring page draws it.
const HALF_HOUR = Array.from({ length: 360 }, (_, i) => clockOf(38_855 + i * 5));
const ON_THE_FIVE = HALF_HOUR.filter((c) => c.endsWith(':00') && Number(c.slice(3, 5)) % 5 === 0);

/**
 * `xTicks` picks the categories the time axis labels, here every round 5 minutes, and
 * `formatXTick` writes them without their seconds. The tooltip still names a point by its full
 * category.
 */
export const TimeTicks: Story = {
  args: {
    series: [
      { name: 'Load', data: HALF_HOUR.map((_, i) => Math.round(40 + 12 * Math.sin(i / 18))) },
    ],
    categories: HALF_HOUR,
    xTicks: ON_THE_FIVE,
    formatXTick: (category) => String(category).slice(0, 5),
    xTitle: 'Time (UTC)',
  },
};

export const TimeTicksChecks: Story = {
  ...TimeTicks,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(tickTexts(canvasElement, 'xAxis')).toEqual([
        '10:50',
        '10:55',
        '11:00',
        '11:05',
        '11:10',
        '11:15',
      ])
    );
    await openTooltip(canvasElement, 0.5);
    // The card's title is the full category, seconds included.
    await expect(tooltipCard(canvasElement)?.textContent).toMatch(/^\d\d:\d\d:\d\d(?!\d)/);
    await closeTooltip(canvasElement);
  },
};

/** `formatValue` formats the y-axis labels and the tooltip values. */
export const FormatValueFormatsLabels: Story = {
  tags: ['!dev', '!autodocs'],
  args: FormattedValues.args,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(tickTexts(canvasElement, 'yAxis').length).toBeGreaterThan(1));
    for (const label of tickTexts(canvasElement, 'yAxis')) expect(label).toMatch(/^\d+ ms$/);
    await openTooltip(canvasElement, 0.07);
    await expect(tooltipCard(canvasElement)).toHaveTextContent('118 ms');
    await closeTooltip(canvasElement);
  },
};

/**
 * The legend and the tooltip are React text: a series name, a category or an
 * axis title with markup shows as written, and nothing is injected.
 */
export const HtmlInLabelsRendersAsText: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    xTitle: HOSTILE,
    yTitle: HOSTILE,
    series: [
      { name: HOSTILE, data: [3, 5, 2] },
      { name: 'B', data: [1, 2, 4] },
    ],
    categories: [HOSTILE, 'B', 'C'],
    referenceLines: [{ value: 4, label: HOSTILE }],
    referenceBands: [{ from: 1, to: 2, label: HOSTILE }],
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(legendTexts(canvasElement)).toContain(HOSTILE));
    await waitFor(() => expect(referenceLabels(canvasElement)).toEqual([HOSTILE, HOSTILE]));
    await expectNoInjectedImage(canvasElement);
    await waitFor(() => expect(axisTitles(canvasElement)).toEqual({ x: [HOSTILE], y: [HOSTILE] }));
    await openTooltip(canvasElement, 0.07);
    const card = tooltipCard(canvasElement) as HTMLElement;
    // The title is the category, and the first row is the first series' name.
    await expect(card.querySelector('p')).toHaveTextContent(HOSTILE);
    await expect(card.querySelector('li')).toHaveTextContent(HOSTILE);
    await expectNoInjectedImage(canvasElement);
    await closeTooltip(canvasElement);
  },
};

/** The tooltip is a card in the colors of the theme, a live region for screen readers. */
export const TooltipCardShowsTheSeries: Story = {
  tags: ['!dev', '!autodocs'],
  args: { categories: HOURS, series: [{ name: 'CPU', data: [3, 5, 2, 6, 4, 7, 5, 6, 4] }] },
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.07);
    const card = tooltipCard(canvasElement) as HTMLElement;
    await expect(card).toHaveAttribute('aria-live', 'polite');
    await expect(card).toHaveTextContent('00h');
    await expect(card).toHaveTextContent('CPU');
    await expect(card).toHaveTextContent('3');
    await closeTooltip(canvasElement);
  },
};

/**
 * Colors are CSS variables handed to the SVG: a theme or accent switch on
 * `<html>` repaints the chart with no observer and no redraw.
 */
export const RepaintsWithTheme: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  args: Basic.args,
  play: ({ canvasElement }) => expectRepaintsWithTheme(canvasElement),
};

/** The lines take the default palette of the theme: the accent, then the hues after it. */
export const PaletteFromTheme: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    categories: ['A', 'B', 'C'],
    series: ['a', 'b', 'c', 'd', 'e'].map((name) => ({ name, data: [3, 5, 4] })),
  },
  play: async ({ canvasElement }) => {
    const tokens = [
      '--color-brand-500',
      '--color-chart-2',
      '--color-chart-3',
      '--color-chart-4',
      '--color-chart-5',
    ];
    const css = (token: string) =>
      resolveColor(getComputedStyle(document.documentElement).getPropertyValue(token).trim());
    await waitFor(() =>
      expect(seriesStrokes(canvasElement).map(resolveColor)).toEqual(tokens.map(css))
    );
  },
};

/**
 * The hex a series color falls back to is what the theme gives in the default
 * accent: the fallback is a safety net that looks the same.
 */
export const PaletteFallbacksMatchTheTheme: Story = {
  tags: ['!dev', '!autodocs'],
  args: Basic.args,
  play: async () => {
    const tokens = [
      '--color-brand-500',
      ...SERIES_FALLBACKS.slice(1).map((_, i) => `--color-chart-${i + 2}`),
    ];
    const html = document.documentElement;
    const previous = html.getAttribute('data-accent');
    html.removeAttribute('data-accent');
    try {
      for (const [i, token] of tokens.entries()) {
        await expect(
          resolveColor(getComputedStyle(html).getPropertyValue(token).trim()),
          token
        ).toBe(resolveColor(SERIES_FALLBACKS[i]));
      }
    } finally {
      if (previous !== null) html.setAttribute('data-accent', previous);
    }
  },
};

/** An accent that looks like a palette hue takes its place: the teal accent has no teal series. */
export const PaletteSkipsTheAccentHue: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    categories: ['A', 'B', 'C'],
    series: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((name) => ({ name, data: [3, 5, 4] })),
  },
  play: async ({ canvasElement }) => {
    const html = document.documentElement;
    const previous = html.getAttribute('data-accent');
    html.setAttribute('data-accent', 'teal');
    try {
      await waitFor(() => {
        const strokes = seriesStrokes(canvasElement).map(resolveColor);
        expect(strokes).toHaveLength(8);
        expect(strokes[0]).toBe(resolveColor('#038378'));
        // The default palette's teal (#14b8a6) is gone; the reserve (#d946ef) is in.
        expect(strokes).not.toContain(resolveColor('#14b8a6'));
        expect(strokes).toContain(resolveColor('#d946ef'));
      });
    } finally {
      if (previous === null) html.removeAttribute('data-accent');
      else html.setAttribute('data-accent', previous);
    }
  },
};

/** A mark of the app painted with `seriesColor(1)` has the color of the second line, whatever the accent. */
export const SeriesColorMatchesTheLines: Story = {
  tags: ['!dev', '!autodocs'],
  args: MultiSeries.args,
  render: (args) => (
    <>
      <LineAreaChart {...args} />
      <span
        data-testid="mark"
        style={{ display: 'block', width: 12, height: 12, background: seriesColor(1) }}
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const mark = within(canvasElement).getByTestId('mark');
    const colors = () => ({
      mark: resolveColor(getComputedStyle(mark).backgroundColor),
      line: resolveColor(seriesStrokes(canvasElement)[1]),
    });
    const html = document.documentElement;
    const previous = html.getAttribute('data-accent');
    const seen: string[] = [];
    try {
      // The second hue is cyan, which the cyan accent leaves out.
      for (const accent of [null, 'cyan']) {
        if (accent === null) html.removeAttribute('data-accent');
        else html.setAttribute('data-accent', accent);
        await waitFor(() => {
          expect(seriesStrokes(canvasElement)).toHaveLength(3);
          expect(colors().mark).toBe(colors().line);
        });
        seen.push(colors().mark);
      }
      await expect(seen[0]).not.toBe(seen[1]);
    } finally {
      if (previous === null) html.removeAttribute('data-accent');
      else html.setAttribute('data-accent', previous);
    }
  },
};

/** `legendPosition` puts the legend on each side of the plot. */
export const LegendOnEachSide: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    categories: ['A', 'B', 'C'],
    series: [
      { name: 'a', data: [3, 5, 4] },
      { name: 'b', data: [4, 2, 5] },
    ],
  },
  render: (args) => (
    <LegendSides>
      {(legendPosition) => <LineAreaChart {...args} legendPosition={legendPosition} />}
    </LegendSides>
  ),
  play: expectLegendsOnTheirSide,
};

const LEGEND_TEXTS = ['GPU 071 °C', 'GPU 191 °C, above 85 °C', 'GPU 2no sample'];

/** The values follow the names on each side of the plot, and reach the right edge of a column. */
export const LegendValuesOnEachSide: Story = {
  tags: ['!dev', '!autodocs'],
  args: LegendValues.args,
  render: (args) => (
    <LegendSides>
      {(legendPosition) => <LineAreaChart {...args} legendPosition={legendPosition} />}
    </LegendSides>
  ),
  play: async (context) => {
    await expectLegendsOnTheirSide(context);
    const chart = (side: string) =>
      context.canvasElement.querySelector(`[data-side="${side}"]`) as HTMLElement;
    const values = (side: string) =>
      [...chart(side).querySelectorAll('.recharts-legend-wrapper button')].map(
        (button) => button.lastElementChild as HTMLElement
      );
    await waitFor(() => {
      for (const side of ['top', 'right', 'bottom', 'left'])
        expect(legendTexts(chart(side)), side).toEqual(LEGEND_TEXTS);
      for (const side of ['left', 'right']) {
        const edges = values(side).map((el) => el.getBoundingClientRect().right);
        expect(Math.max(...edges) - Math.min(...edges), side).toBeLessThan(1);
      }
    });
  },
};

/** An entry with no value keeps its name on the line of the others. */
export const LegendValueOfSomeSeries: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...LegendValues.args,
    legendPosition: 'right',
    legendValue: ({ name }, index) =>
      name === 'GPU 0' ? `first, ${index}` : name === 'GPU 1' ? '' : undefined,
  },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(legendTexts(canvasElement)).toEqual(['GPU 0first, 0', 'GPU 1', 'GPU 2'])
    );
    const names = [...canvasElement.querySelectorAll('.recharts-legend-wrapper button')].map(
      (button) => button.children[1].getBoundingClientRect().left
    );
    await expect(Math.max(...names) - Math.min(...names)).toBeLessThan(1);
  },
};

/** The value is part of the button's name, and stays when a click hides the series. */
export const LegendValueNamesTheButton: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...LegendValues.args, series: LegendValues.args?.series?.slice(0, 2) },
  play: async ({ canvasElement }) => {
    const button = () =>
      within(canvasElement).getByRole('button', { name: 'GPU 1 91 °C, above 85 °C' });
    await waitFor(() => expect(seriesStrokes(canvasElement)).toHaveLength(2));
    await expect(button()).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button());
    await waitFor(() => expect(seriesStrokes(canvasElement)).toHaveLength(1));
    await expect(button()).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button());
    await waitFor(() => expect(seriesStrokes(canvasElement)).toHaveLength(2));
  },
};

const INTENTS = ['neutral', 'success', 'warning', 'danger'] as const;

/** Each intent has a color of its own; the contrast pass reads the four of them in every theme. */
export const LegendValueIntents: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    categories: ['A', 'B'],
    series: INTENTS.map((name, i) => ({ name, data: [i + 1, i + 2] })),
    legendValue: ({ name }) => ({ text: '12', intent: INTENTS.find((intent) => intent === name) }),
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(legendTexts(canvasElement)).toEqual(INTENTS.map((i) => `${i}12`)));
    const colors = [...canvasElement.querySelectorAll('.recharts-legend-wrapper button')].map(
      (button) => getComputedStyle(button.lastElementChild as Element).color
    );
    await expect(new Set(colors).size).toBe(4);
    await expect(resolveColor(colors[0])).toBe(
      resolveColor(
        getComputedStyle(document.documentElement).getPropertyValue('--color-text-primary').trim()
      )
    );
  },
};

/** A value goes with its series, also after a series joins a chart whose `children` have an entry of their own. */
export const LegendValuesFollowTheirSeries: Story = {
  tags: ['!dev', '!autodocs'],
  args: LegendValues.args,
  render: function Render(args) {
    const [count, setCount] = useState(1);
    return (
      <>
        <button type="button" onClick={() => setCount(2)}>
          Add a series
        </button>
        <LineAreaChart {...args} showLegend series={args.series.slice(0, count)}>
          <Area dataKey="category" name="extra" />
        </LineAreaChart>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const sorted = () => legendTexts(canvasElement).sort();
    await waitFor(() => expect(sorted()).toEqual(['GPU 071 °C', 'extra']));
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add a series' }));
    await waitFor(() =>
      expect(sorted()).toEqual(['GPU 071 °C', 'GPU 191 °C, above 85 °C', 'extra'])
    );
  },
};

/** Markup in a value shows as written. */
export const HtmlInLegendValueRendersAsText: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...LegendValues.args, legendValue: () => HOSTILE },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(legendTexts(canvasElement)[0]).toBe(`GPU 0${HOSTILE}`));
    await expectNoInjectedImage(canvasElement);
  },
};

/** At the width of a phone the values wrap, on each side of the plot, and nothing scrolls sideways. */
export const LegendValuesFitNarrowBox: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...LegendValues.args, width: 900 },
  render: (args) => (
    <NarrowBox>
      {(['top', 'right', 'bottom', 'left'] as const).map((legendPosition) => (
        <div key={legendPosition} data-side={legendPosition}>
          <LineAreaChart {...args} legendPosition={legendPosition} />
        </div>
      ))}
    </NarrowBox>
  ),
  play: async (context) => {
    await expectFitsNarrowBox(context);
    const box = within(context.canvasElement).getByTestId('box').getBoundingClientRect();
    await waitFor(() => {
      const buttons = [
        ...context.canvasElement.querySelectorAll('.recharts-legend-wrapper button'),
      ].map((el) => el.getBoundingClientRect());
      expect(buttons).toHaveLength(12);
      for (const { left, right } of buttons) {
        expect(left).toBeGreaterThanOrEqual(box.left - 1);
        expect(right).toBeLessThanOrEqual(box.right + 1);
      }
    });
  },
};

/** A chart wider than its box is cut to it, so a narrow screen never scrolls sideways. */
export const NoHorizontalOverflow: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...MultiSeries.args, width: 900 },
  render: (args) => (
    <div data-testid="box" style={{ width: 375, maxWidth: '100%' }}>
      <LineAreaChart {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement;
    await waitFor(() => expect(surface(canvasElement)).not.toBeNull());
    await waitFor(() => {
      expect(box.scrollWidth, 'the box scrolls sideways').toBeLessThanOrEqual(box.clientWidth);
      expect(surface(canvasElement)?.getBoundingClientRect().width).toBeLessThanOrEqual(375);
    });
    const root = document.documentElement;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
};

/** Screen readers read `ariaLabel` as the chart's name; Tab and the arrow keys walk its points. */
export const NamedAndKeyboardReachable: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...Basic.args, ariaLabel: 'CPU usage per hour' },
  play: expectAccessibleChart({ keyboard: true }),
};

/** A power chart on a fixed axis, from 0 to the 10 kW the supply can give. */
export const Domain: Story = {
  args: {
    series: [{ name: 'Power', data: [2, 3.5, 5, 7, 6, 4.5, 3, 2.5, 4] }],
    categories: HOURS,
    min: 0,
    max: 10,
    formatValue: (v) => `${v} kW`,
    yTitle: 'Power (kW)',
  },
};

/** The axis ends at `min` and `max`; a value past one stretches the axis to show it. */
export const DomainChecks: Story = {
  ...Domain,
  tags: ['!dev', '!autodocs'],
  args: { ...Domain.args, formatValue: undefined },
  render: (args) => (
    <>
      <div data-testid="fixed">
        <LineAreaChart {...args} />
      </div>
      <div data-testid="over">
        <LineAreaChart
          {...args}
          series={[{ name: 'Power', data: [2, 12, 5, 7, 6, 4.5, 3, 2.5, 4] }]}
        />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const ticks = (testid: string) => {
      const root = canvasElement.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
      return tickTexts(root as HTMLElement, 'yAxis').map(Number);
    };
    await waitFor(() => {
      const fixed = ticks('fixed');
      expect(fixed.length).toBeGreaterThan(1);
      expect(fixed[0]).toBe(0);
      expect(fixed[fixed.length - 1]).toBe(10);
    });
    await waitFor(() => {
      const over = ticks('over');
      expect(over.length).toBeGreaterThan(1);
      expect(Math.max(...over)).toBeGreaterThanOrEqual(12);
    });
  },
};

const LATE_FAMILY = 'CosmosLateTickFont';

/** 60 times 20 s apart from `hour`: h; the digits of both fonts are of one width, whatever they are. */
const times = (hour: string) =>
  Array.from(
    { length: 60 },
    (_, i) =>
      `${hour}:${String(Math.floor(i / 3)).padStart(2, '0')}:${String((i % 3) * 20).padStart(2, '0')}`
  );
const EARLY = times('08');
const FRESH = times('19');
const CHARTS = ['line', 'bump'] as const;

/** The two charts whose x axis leaves labels out; BumpChart draws no y axis beside it. */
const timeCharts = (id: string, categories: string[]) => (
  <div style={{ width: 390 }}>
    <div data-testid={`line-${id}`}>
      <LineAreaChart
        categories={categories}
        series={[{ name: 'Power', data: categories.map((_, i) => 40 + (i % 7)) }]}
        height={160}
      />
    </div>
    <div data-testid={`bump-${id}`}>
      <BumpChart
        series={[{ name: 'c1', data: categories.map((x) => ({ x, rank: 1 })) }]}
        height={160}
      />
    </div>
  </div>
);

/** Charts drawn before the font, then more on demand; the first are one element, so only the font redraws them. */
const LateFontTimeCharts = () => {
  const [step, setStep] = useState(0);
  const [early] = useState(() => timeCharts('early', EARLY));
  return (
    <div>
      <button type="button" onClick={() => setStep((n) => n + 1)}>
        Mount the next charts
      </button>
      {step > 0 && early}
      {step > 1 && timeCharts('same-labels', EARLY)}
      {step > 1 && timeCharts('fresh-labels', FRESH)}
    </div>
  );
};

/**
 * Recharts keeps the width of every label it measured, and leaves labels out by
 * those widths. Once a web font has loaded, a chart drawn before it, and one
 * drawn after it with the same labels, keep the labels a chart that never saw
 * the fallback font keeps.
 */
export const TickLabelsFollowALateFont: Story = {
  tags: ['!dev', '!autodocs'],
  args: Basic.args,
  render: () => <LateFontTimeCharts />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = () => userEvent.click(canvas.getByRole('button'));
    const shown = (id: string, categories: string[]) => {
      const root = canvasElement.querySelector<HTMLElement>(`[data-testid="${id}"]`);
      return tickTexts(root as HTMLElement, 'xAxis').map((text) => categories.indexOf(text ?? ''));
    };
    const settled = async (id: string, categories: string[]) => {
      await waitFor(() => {
        for (const chart of CHARTS)
          expect(shown(`${chart}-${id}`, categories).length, chart).toBeGreaterThan(1);
      });
      return {
        line: shown(`line-${id}`, categories),
        bump: shown(`bump-${id}`, categories),
      };
    };
    // Recharts measures in the font of the page, not of the chart.
    const { body } = document;
    const previous = body.style.fontFamily;
    body.style.fontFamily = `${LATE_FAMILY}, sans-serif`;
    let unload = () => {};
    try {
      await next();
      const inFallback = await settled('early', EARLY);
      // A monospace font, much wider than the fallback: fewer labels fit.
      const remove = await loadLateFont(LATE_FAMILY, 'JetBrains Mono');
      unload = () => void remove();
      await next();
      const inWebFont = await settled('fresh-labels', FRESH);
      for (const chart of CHARTS) {
        await expect(inWebFont[chart], chart).not.toEqual(inFallback[chart]);
        for (const id of ['early', 'same-labels'])
          await waitFor(() => expect(shown(`${chart}-${id}`, EARLY), id).toEqual(inWebFont[chart]));
      }
    } finally {
      unload();
      body.style.fontFamily = previous;
    }
  },
};

let plotRenders = 0;

/** The plot has its height from the first drawing on: the legend does not make it draw again. */
export const HeightOfThePlotIsDrawnOnce: Story = {
  tags: ['!dev', '!autodocs'],
  args: HeightOfThePlot.args,
  render: (args) => {
    const [shown, setShown] = useState(false);
    return (
      <div style={{ width: 300 }} data-card="">
        <button type="button" onClick={() => setShown(true)}>
          Draw
        </button>
        {shown && (
          <Profiler id="plot" onRender={() => (plotRenders += 1)}>
            <LineAreaChart {...args} />
          </Profiler>
        )}
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    plotRenders = 0;
    const seen = new Set<number>();
    const look = () => {
      const grid = canvasElement.querySelector('.recharts-cartesian-grid');
      if (grid) seen.add(Math.round(grid.getBoundingClientRect().height));
    };
    const observer = new MutationObserver(look);
    observer.observe(canvasElement, { attributes: true, childList: true, subtree: true });
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Draw' }));
      await waitFor(() => expect(legendTexts(canvasElement)).toHaveLength(8));
      await waitFor(() => expect(tickTexts(canvasElement, 'xAxis').length).toBeGreaterThan(1));
      await new Promise((done) => setTimeout(done, 300));
    } finally {
      observer.disconnect();
    }
    // All of `height` but the margin (4px) and the axis (30px).
    await expect([...seen], 'the heights the plot was drawn at').toEqual([146]);
    // At rest once its lines are drawn: the legend and the plot do not answer each other.
    await waitFor(async () => {
      const before = plotRenders;
      await new Promise((done) => setTimeout(done, 200));
      expect(plotRenders, 'renders at rest').toBe(before);
    });
    await expect(plotRenders).toBeGreaterThan(0);
    // A series hidden from its legend, out of the chart now, still goes.
    await userEvent.click(canvas.getByRole('button', { name: /GPU 0/ }));
    await waitFor(() => expect(seriesStrokes(canvasElement)).toHaveLength(7));
  },
};

// ── Selectable points ────────────────────────────────────────────────────────

const SELECTABLE = {
  categories: ['Mon', 'Tue', 'Wed'],
  series: [
    { name: 'Done', data: [40, 0, 60] },
    { name: 'Failed', data: [20, 30, 10] },
  ],
};

const SelectedPoint = (args: React.ComponentProps<typeof LineAreaChart>) => {
  const [point, setPoint] = useState<PointSelection>();
  return (
    <>
      <p className="mb-3 text-sm text-gray-700 dark:text-gray-300">
        {point
          ? `${args.series[point.seriesIndex]?.name}, ${args.categories[point.categoryIndex]}`
          : 'Choose a point.'}
      </p>
      <LineAreaChart
        {...args}
        onPointSelect={(chosen) => {
          setPoint(chosen);
          args.onPointSelect?.(chosen);
        }}
      />
    </>
  );
};

/**
 * With `onPointSelect` each point is a button: click anywhere in the column of a category, which
 * chooses the point nearest in height, or reach the chart with Tab, walk the points with the
 * arrows and press Enter or Space.
 */
export const SelectablePoints: Story = {
  args: SELECTABLE,
  render: (args) => <SelectedPoint {...args} />,
};

// The point named `name`, once it is drawn.
const pointButton = (root: HTMLElement, name: string) =>
  within(root).findByRole('button', { name });

// The real pointer goes to what is on top at a place of the window: `dx` and `dy` from the point
// named `name`.
const clickNear = async (root: HTMLElement, name: string, dx = 0, dy = 0) => {
  await document.fonts.ready;
  const box = (await pointButton(root, name)).getBoundingClientRect();
  const coords = { clientX: box.x + box.width / 2 + dx, clientY: box.y + box.height / 2 + dy };
  const target = document.elementFromPoint(coords.clientX, coords.clientY)!;
  await userEvent.pointer({ keys: '[MouseLeft]', target, coords });
};

const tabToThePoints = async () => {
  for (let i = 0; i < 6 && !document.activeElement?.hasAttribute('data-point'); i++)
    await userEvent.tab();
};

const walkPoints = async (root: HTMLElement, steps: [key: string, name: string][]) => {
  for (const [key, name] of steps) {
    await document.fonts.ready;
    await pointButton(root, name);
    await userEvent.keyboard(key);
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName(name));
  }
  await expect(root.querySelectorAll('[data-point][tabindex="0"]')).toHaveLength(1);
};

export const SelectablePointsByPointer: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...SELECTABLE, onPointSelect: fn() },
  play: async ({ canvasElement, args }) => {
    // Well beside the point and under it: still the column of Tue, and its nearest series.
    await clickNear(canvasElement, 'Failed, Tue: 30', 30, 8);
    await expect(args.onPointSelect).toHaveBeenCalledTimes(1);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 1, categoryIndex: 1 });
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName('Failed, Tue: 30'));
    await expect(surface(canvasElement)).toHaveAttribute('role', 'group');
    await expect(canvasElement.querySelector('[data-point][stroke-width]')).toBeNull();
    // A value of 0 is a point.
    await clickNear(canvasElement, 'Done, Tue: 0', -20, -4);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 0, categoryIndex: 1 });
    // The first point and the 0 lie on the edges of the plot: the whole of their mark is a target.
    await clickNear(canvasElement, 'Done, Mon: 40', -6, 0);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 0, categoryIndex: 0 });
    await clickNear(canvasElement, 'Done, Tue: 0', 0, 6);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 0, categoryIndex: 1 });
    await clickNear(canvasElement, 'Done, Wed: 60', 6, 0);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 0, categoryIndex: 2 });
    // The legend hides its series and chooses nothing.
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Done' }));
    await expect(args.onPointSelect).toHaveBeenCalledTimes(5);
  },
};

export const SelectablePointsByKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...SELECTABLE, onPointSelect: fn() },
  play: async ({ canvasElement, args }) => {
    await pointButton(canvasElement, 'Done, Mon: 40');
    await tabToThePoints();
    await expect(document.activeElement).toHaveAccessibleName('Done, Mon: 40');
    await expect(document.activeElement).toHaveAttribute('stroke-width', '2.5');
    await waitFor(() => expect(tooltipCard(canvasElement)).toHaveTextContent('Mon'));
    await walkPoints(canvasElement, [
      ['{ArrowRight}', 'Done, Tue: 0'],
      ['{ArrowRight}', 'Done, Wed: 60'],
      ['{ArrowRight}', 'Done, Wed: 60'],
      ['{ArrowUp}', 'Failed, Wed: 10'],
      ['{ArrowLeft}', 'Failed, Tue: 30'],
      ['{Home}', 'Failed, Mon: 20'],
      ['{End}', 'Failed, Wed: 10'],
      ['{ArrowDown}', 'Done, Wed: 60'],
    ]);
    await waitFor(() => expect(tooltipCard(canvasElement)).toHaveTextContent('Wed'));
    await userEvent.keyboard('{Enter}');
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 0, categoryIndex: 2 });
    await userEvent.keyboard(' ');
    await expect(args.onPointSelect).toHaveBeenCalledTimes(2);
    await userEvent.tab();
    await waitFor(() => expect(tooltipCard(canvasElement)).toBeNull());
  },
};

export const SelectableStackedPoints: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...SELECTABLE, stacked: true, onPointSelect: fn() },
  play: async ({ canvasElement, args }) => {
    // Mon: Done goes up to 40 and Failed from 40 to 60. Just above the top of Done is Failed's band,
    // though Done's point is the nearest.
    await clickNear(canvasElement, 'Done, Mon: 40', 0, -6);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 1, categoryIndex: 0 });
    await clickNear(canvasElement, 'Done, Mon: 40', 0, 6);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 0, categoryIndex: 0 });
    // Above the whole stack: the top series.
    await clickNear(canvasElement, 'Failed, Mon: 20', 0, -12);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 1, categoryIndex: 0 });
    await userEvent.tab();
  },
};

export const SelectablePointsWithAHiddenSeries: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...SELECTABLE, onPointSelect: fn() },
  play: async ({ canvasElement, args }) => {
    await pointButton(canvasElement, 'Done, Mon: 40');
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Done' }));
    await waitFor(() =>
      expect(within(canvasElement).queryByRole('button', { name: /^Done, / })).toBeNull()
    );
    await clickNear(canvasElement, 'Failed, Wed: 10', 0, -40);
    // The rank in `series`, not among the series shown.
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 1, categoryIndex: 2 });
    await expect(canvasElement.querySelectorAll('[data-point][tabindex="0"]')).toHaveLength(1);
  },
};

export const SelectablePointsWithMissingValues: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    categories: ['Mon', 'Tue', 'Wed', 'Thu'],
    series: [
      { name: 'Done', data: [40, Number.NaN, Number.NaN, 60] },
      { name: 'Failed', data: [20, 30, Number.NaN, 10] },
    ],
    onPointSelect: fn(),
  },
  play: async ({ canvasElement, args }) => {
    await pointButton(canvasElement, 'Done, Mon: 40');
    await expect(canvasElement.querySelectorAll('[data-point]')).toHaveLength(5);
    await tabToThePoints();
    await walkPoints(canvasElement, [['{ArrowRight}', 'Done, Thu: 60']]);
    // Tue has no Done: a click high in it takes Failed, the value that is there.
    const done = (await pointButton(canvasElement, 'Done, Mon: 40')).getBoundingClientRect();
    const failed = (await pointButton(canvasElement, 'Failed, Tue: 30')).getBoundingClientRect();
    await clickNear(canvasElement, 'Failed, Tue: 30', 0, done.y - failed.y);
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 1, categoryIndex: 1 });
    // Wed has no value at all: nothing, and not its neighbour's.
    const step = failed.x - done.x;
    await clickNear(canvasElement, 'Failed, Tue: 30', step, 0);
    await expect(args.onPointSelect).toHaveBeenCalledTimes(1);
    await userEvent.tab();
  },
};

export const SelectablePointsWithMarkers: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...SELECTABLE, variant: 'line', markers: true, onPointSelect: fn() },
  play: async ({ canvasElement, args }) => {
    await clickNear(canvasElement, 'Done, Wed: 60');
    await expect(args.onPointSelect).toHaveBeenLastCalledWith({ seriesIndex: 0, categoryIndex: 2 });
    await expect(canvasElement.querySelectorAll('[data-marker]')).toHaveLength(6);
    await userEvent.tab();
  },
};

export const PointsAreNotButtonsByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: SELECTABLE,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(seriesStrokes(canvasElement)).toHaveLength(2));
    await expect(surface(canvasElement)).toHaveAttribute('role', 'application');
    await expect(
      canvasElement.querySelector('[data-point], [data-gap], [data-columns]')
    ).toBeNull();
    await expect(canvasElement.querySelector('.recharts-area-dots')).toBeNull();
  },
};

const NewPointData = () => {
  const [count, setCount] = useState(1);
  return (
    <LineAreaChart
      categories={['Mon', 'Tue']}
      // Written in place, as a host often does: a new array at every render.
      series={[{ name: 'Done', data: [count, 5] }]}
      onPointSelect={() => setCount((value) => value + 1)}
    />
  );
};

/** New data draws the points again: the focus stays on its point. */
export const SelectablePointsKeepTheFocusOnNewData: Story = {
  tags: ['!dev', '!autodocs'],
  args: SELECTABLE,
  render: () => <NewPointData />,
  play: async ({ canvasElement }) => {
    await pointButton(canvasElement, 'Done, Mon: 1');
    await tabToThePoints();
    for (const count of [2, 3]) {
      await userEvent.keyboard('{Enter}');
      await waitFor(() =>
        expect(document.activeElement).toHaveAccessibleName(`Done, Mon: ${count}`)
      );
    }
    await userEvent.tab();
  },
};

/** The ring of a point in the top right corner of the plot shows whole. */
export const SelectablePointsRingAtTheCorner: Story = {
  tags: ['!dev', '!autodocs'],
  args: { categories: ['Mon', 'Tue'], series: [{ name: 'Done', data: [10, 60] }] },
  render: (args) => <LineAreaChart {...args} onPointSelect={() => {}} />,
  play: async ({ canvasElement }) => {
    await pointButton(canvasElement, 'Done, Tue: 60');
    await tabToThePoints();
    await walkPoints(canvasElement, [['{End}', 'Done, Tue: 60']]);
    const ring = document.activeElement!.getBoundingClientRect();
    const chart = surface(canvasElement)!.getBoundingClientRect();
    // The stroke is drawn on both sides of the circle.
    const half = Number(document.activeElement!.getAttribute('stroke-width')) / 2;
    await expect(ring.right + half).toBeLessThanOrEqual(chart.right);
    await expect(ring.top - half).toBeGreaterThanOrEqual(chart.top);
    await userEvent.tab();
  },
};
