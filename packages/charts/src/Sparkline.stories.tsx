import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReferenceLine } from 'recharts';
import { expect, waitFor } from 'storybook/test';
import { Sparkline } from './Sparkline';
import {
  closeTooltip,
  expectAccessibleChart,
  expectEmptyMessage,
  expectNoInjectedImage,
  HOSTILE,
  linePixel,
  openTooltip,
  referenceLineEls,
  surface,
  tooltipCard,
  tooltipRows,
} from './storybook-recharts';
import { ChartLabelsProvider } from './ChartLabelsProvider';
import { frenchChartLabels } from './locales/fr';

const REQUESTS = [10, 22, 18, 25, 30, 28, 35, 31, 29, 36, 32, 40];
const SERVICES = [
  {
    name: 'api-gateway',
    rate: '2.3k req/s',
    trend: [1900, 1960, 2010, 2050, 2120, 2160, 2210, 2240, 2280, 2300],
  },
  {
    name: 'auth-service',
    rate: '840 req/s',
    trend: [790, 800, 805, 812, 818, 825, 829, 834, 838, 840],
  },
  {
    name: 'checkout-service',
    rate: '312 req/s',
    trend: [280, 290, 305, 330, 352, 340, 326, 318, 314, 312],
    color: '#f59e0b',
  },
  {
    name: 'payment-service',
    rate: '96 req/s',
    trend: [160, 152, 147, 139, 128, 117, 109, 102, 98, 96],
    color: '#ef4444',
  },
];

const FLAT = [60, 62, 61, 63, 62, 64, 63, 62];
const NODES = [
  { name: 'node-01', cpu: [58, 61, 60, 63, 62, 64, 63, 62] },
  { name: 'node-02', cpu: [12, 15, 11, 14, 13, 12, 16, 14] },
  { name: 'node-03', cpu: [30, 52, 71, 88, 64, 41, 77, 93] },
];
const ms = (v: number) => `${v} ms`;
const percent = (v: number) => `${v}%`;
// A memory trend that crosses its warning level of 85%.
const MEMORY = [62, 66, 71, 69, 75, 80, 84, 88, 91, 87, 83, 86];
const WARN_85 = [{ value: 85, intent: 'warning', dashed: true }] as const;

// Half an hour of a temperature sampled every 5 seconds: a slow swing under a sensor's noise.
const TEMPERATURE = Array.from(
  { length: 360 },
  (_, i) => 58 + 9 * Math.sin(i / 70) + 3 * Math.sin(i * 12.9898) + 2 * Math.sin(i * 78.233)
);
const celsius = (v: number) => `${v.toFixed(1)} °C`;

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <p className="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-gray-400">
      {title}
    </p>
    {children}
  </div>
);

const meta = {
  title: 'Charts/Sparkline',
  component: Sparkline,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { data: REQUESTS },
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

// ── Stories ──────────────────────────────────────────────────────────────────

/** No axes, no grid: the shape of the trend, in the accent by default. */
export const Area: Story = {
  render: (args) => (
    <Card title="Requests/s">
      <Sparkline {...args} />
    </Card>
  ),
};

export const Line: Story = {
  args: { variant: 'line', data: [120, 130, 110, 150, 160, 170, 165, 184, 176, 168, 181, 179] },
  render: (args) => (
    <Card title="Latency p95">
      <Sparkline {...args} />
    </Card>
  ),
};

/** `color` overrides the accent, for a metric with a status. */
export const CustomColor: Story = {
  args: { color: '#ef4444', data: [3, 5, 4, 8, 6, 9, 7, 11, 8, 12, 10, 14] },
  render: (args) => (
    <Card title="Errors/min">
      <Sparkline {...args} />
    </Card>
  ),
};

/** With no data, the chart draws `labels.empty` (default "No data") in place of the plot. */
export const Empty: Story = {
  args: { data: [] },
  render: (args) => (
    <Card title="Requests/s">
      <Sparkline {...args} />
    </Card>
  ),
};

export const EmptyChecks: Story = {
  ...Empty,
  tags: ['!dev', '!autodocs'],
  play: expectEmptyMessage('No data'),
};

/** `width` and `height` shrink a line sparkline into a table cell. */
export const InTable: Story = {
  render: () => (
    <Card title="Traffic by service">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-500 dark:text-gray-400">
            <th className="pb-2 font-medium">Service</th>
            <th className="pb-2 font-medium">Rate</th>
            <th className="pb-2 font-medium">Last 10 min</th>
          </tr>
        </thead>
        <tbody>
          {SERVICES.map((s) => (
            <tr key={s.name} className="border-t border-gray-100 dark:border-gray-800">
              <td className="py-2 font-mono text-xs text-gray-900 dark:text-white">{s.name}</td>
              <td className="py-2 text-gray-700 dark:text-gray-300">{s.rate}</td>
              <td className="py-2">
                <Sparkline data={s.trend} color={s.color} variant="line" width={120} height={32} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  ),
};

/**
 * `label` names the value in the tooltip and `formatValue` formats it: hover the
 * line to read `Latency p95: 181 ms`.
 */
export const TooltipLabelAndFormat: Story = {
  args: {
    variant: 'line',
    data: [120, 130, 110, 150, 160, 170, 165, 184, 176, 168, 181, 179],
    label: 'Latency p95',
    formatValue: ms,
  },
  render: (args) => (
    <Card title="Latency p95">
      <Sparkline {...args} />
    </Card>
  ),
};

/**
 * A sparkline fits its own data: a node at 60–63% reads as steep as one that
 * swings from 5 to 95%. `min` and `max` give the rows of a table one scale, so
 * they read against each other.
 */
export const InTableSharedScale: Story = {
  render: () => (
    <Card title="CPU by node">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-500 dark:text-gray-400">
            <th className="pb-2 font-medium">Node</th>
            <th className="pb-2 font-medium">Fits its data</th>
            <th className="pb-2 font-medium">0–100%</th>
          </tr>
        </thead>
        <tbody>
          {NODES.map((node) => (
            <tr key={node.name} className="border-t border-gray-100 dark:border-gray-800">
              <td className="py-2 font-mono text-xs text-gray-900 dark:text-white">{node.name}</td>
              <td className="py-2">
                <Sparkline data={node.cpu} variant="line" width={120} height={32} />
              </td>
              <td className="py-2">
                <Sparkline
                  data={node.cpu}
                  variant="line"
                  width={120}
                  height={32}
                  min={0}
                  max={100}
                  label="CPU"
                  formatValue={percent}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  ),
};

/** The tooltip names the value with `label` and writes it with `formatValue`. */
export const TooltipShowsLabelAndFormattedValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...TooltipLabelAndFormat.args },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.99);
    const card = tooltipCard(canvasElement) as HTMLElement;
    await expect(card.querySelector('li')).toHaveTextContent('Latency p95');
    await expect(card.querySelector('li')).toHaveTextContent('179 ms');
    // A sparkline has no axis to read a category from: no title.
    await expect(card.querySelector('p')).toBeNull();
    await closeTooltip(canvasElement);
  },
};

/** The tooltip is React text: the label shows as written. */
export const HtmlInLabelsRendersAsText: Story = {
  tags: ['!dev', '!autodocs'],
  args: { label: HOSTILE, variant: 'line' },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.5);
    await expect(tooltipCard(canvasElement)).toHaveTextContent(HOSTILE);
    await expectNoInjectedImage(canvasElement);
    await closeTooltip(canvasElement);
  },
};

// The vertical extent of the line, as a share of the height of the chart.
const lineSpread = (root: HTMLElement) => {
  const line = root.querySelector<SVGGraphicsElement>('.recharts-area-curve');
  const svg = surface(root);
  return line && svg ? line.getBBox().height / svg.getBoundingClientRect().height : NaN;
};

/**
 * Without `min` and `max` a flat series fills the height of its chart; pinned
 * to 0–100, the same series is a flat line.
 */
export const ScaleCanBePinned: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <div data-testid="fit">
        <Sparkline data={FLAT} variant="line" height={80} />
      </div>
      <div data-testid="pinned">
        <Sparkline data={FLAT} variant="line" height={80} min={0} max={100} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const spread = (id: string) =>
      lineSpread(canvasElement.querySelector<HTMLElement>(`[data-testid="${id}"]`)!);
    await waitFor(() => expect(spread('fit')).toBeGreaterThan(0.6));
    await waitFor(() => expect(spread('pinned')).toBeLessThan(0.15));
  },
};

/** `children` takes Recharts elements: here a `ReferenceLine` at the level to stay under. */
export const ReferenceLineInChildren: Story = {
  args: { variant: 'line', data: [120, 130, 110, 150, 160, 170, 165, 184, 176, 168, 181, 179] },
  render: (args) => (
    <Card title="Latency p95">
      <Sparkline {...args} height={80}>
        <ReferenceLine y={150} stroke="var(--color-status-warn)" strokeDasharray="4 3" />
      </Sparkline>
    </Card>
  ),
};

export const ReferenceLineInChildrenChecks: Story = {
  ...ReferenceLineInChildren,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('.recharts-reference-line')).not.toBeNull()
    );
  },
};

/**
 * `referenceLines` draws a thin dashed line at a value, here the level a memory tile warns at.
 * It never moves the scale: pinned to 0–100, a line outside that range is not drawn.
 */
export const Threshold: Story = {
  args: {
    variant: 'line',
    data: MEMORY,
    min: 0,
    max: 100,
    height: 34,
    label: 'Memory',
    formatValue: percent,
    referenceLines: [...WARN_85],
  },
  render: (args) => (
    <Card title="Memory">
      <Sparkline {...args} />
    </Card>
  ),
};

// The margins of a sparkline's plot, in pixels: 6 above and 4 below.
const plotY = (height: number, value: number, min: number, max: number) =>
  6 + (1 - (value - min) / (max - min)) * (height - 10);

export const ThresholdChecks: Story = {
  ...Threshold,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(referenceLineEls(canvasElement)).toHaveLength(1));
    const [line] = referenceLineEls(canvasElement);
    await expect(linePixel(line, 'yAxis')).toBeCloseTo(plotY(34, 85, 0, 100), 0);
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-status-warn, #f59e0b)';
    document.body.append(probe);
    const warn = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(line).stroke).toBe(warn);
    await expect(line.getAttribute('stroke-width')).toBe('1');
    await expect(line.getAttribute('stroke-dasharray')).toBe('3 3');
  },
};

/**
 * `referenceLinesInTooltip` lists the thresholds under the value, each with its `name`: a small
 * chart has no room to write them beside their lines.
 */
export const ThresholdsInTooltip: Story = {
  ...Threshold,
  args: {
    ...Threshold.args,
    referenceLines: [
      { value: 90, name: 'Warning', intent: 'warning', dashed: true },
      { value: 95, name: 'Critical', intent: 'danger', dashed: true },
    ],
    referenceLinesInTooltip: true,
  },
};

export const ThresholdsInTooltipChecks: Story = {
  ...ThresholdsInTooltip,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.99);
    await expect(tooltipRows(canvasElement)).toEqual(['Memory86%', 'Warning90%', 'Critical95%']);
    await expect(canvasElement.querySelector('.recharts-reference-label')).toBeNull();
    await closeTooltip(canvasElement);
  },
};

/** A line outside the scale is not drawn, and the tooltip still gives its value. The bars do the same. */
export const ThresholdOutsideTheScaleIsInTheTooltip: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...ThresholdsInTooltip.args, max: 92 },
  render: (args) => (
    <>
      <div data-testid="line">
        <Sparkline {...args} />
      </div>
      <div data-testid="bar">
        <Sparkline {...args} variant="bar" />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const id of ['line', 'bar']) {
      const chart = canvasElement.querySelector(`[data-testid="${id}"]`) as HTMLElement;
      await openTooltip(chart, 0.99);
      await expect(tooltipRows(chart)).toEqual(['Memory86%', 'Warning90%', 'Critical95%']);
      await expect(referenceLineEls(chart)).toHaveLength(1);
      await closeTooltip(chart);
    }
  },
};

/** The line is a plain `ReferenceLine` of Recharts, so it takes the label like the other charts. */
export const ThresholdWithLabel: Story = {
  ...Threshold,
  args: { ...Threshold.args, referenceLines: [{ ...WARN_85[0], label: 'Warn 85%' }], height: 60 },
};

export const ThresholdWithLabelChecks: Story = {
  ...ThresholdWithLabel,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('.recharts-reference-label')).toHaveTextContent('Warn 85%')
    );
  },
};

/** A line outside the pinned scale is not drawn, and the scale does not move to reach it. */
export const ThresholdOutsideTheScaleIsNotDrawn: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <div data-testid="without">
        <Sparkline data={FLAT} variant="line" height={34} min={0} max={100} />
      </div>
      <div data-testid="with">
        <Sparkline
          data={FLAT}
          variant="line"
          height={34}
          min={0}
          max={100}
          referenceLines={[{ value: 250, intent: 'danger' }]}
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const part = (id: string) => canvasElement.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
    const curveTop = (id: string) =>
      part(id).querySelector<SVGGraphicsElement>('.recharts-area-curve')?.getBBox().y ?? NaN;
    await waitFor(() => expect(curveTop('with')).not.toBeNaN());
    await expect(referenceLineEls(part('with'))).toHaveLength(0);
    await expect(curveTop('with')).toBeCloseTo(curveTop('without'), 1);
  },
};

/** Fitted to its data, a line above the data is not drawn either. */
export const ThresholdOutsideTheDataIsNotDrawn: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'line', data: FLAT, referenceLines: [{ value: 90 }] },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.recharts-area-curve')).not.toBeNull());
    await expect(referenceLineEls(canvasElement)).toHaveLength(0);
    await expect(lineSpread(canvasElement)).toBeGreaterThan(0.6);
  },
};

export const ThresholdWithoutLinesDrawsNone: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'line', data: MEMORY, min: 0, max: 100 },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.recharts-area-curve')).not.toBeNull());
    await expect(referenceLineEls(canvasElement)).toHaveLength(0);
  },
};

/**
 * A metric sampled every 5 seconds gives 360 points in half an hour: too many for a small tile,
 * where they read as noise. `buckets` averages them into at most that many points. The last point
 * is an average too: write the newest sample beside the line from your own data.
 */
export const LongSeries: Story = {
  args: {
    variant: 'line',
    data: TEMPERATURE,
    height: 34,
    label: 'Temperature',
    formatValue: celsius,
  },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-2">
      <Card title="Every sample">
        <Sparkline {...args} />
      </Card>
      <Card title="buckets={30}">
        <Sparkline {...args} buckets={30} />
      </Card>
    </div>
  ),
};

/** `strokeWidth` thins the line of a small chart, or thickens it on a large one. Default 2. */
export const StrokeWidth: Story = {
  args: { data: REQUESTS, height: 34 },
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      {[1, 1.5, 2].map((width) => (
        <Card key={width} title={`strokeWidth={${width}}`}>
          <div className="space-y-3">
            <Sparkline {...args} variant="line" strokeWidth={width} />
            <Sparkline {...args} variant="area" strokeWidth={width} />
          </div>
        </Card>
      ))}
    </div>
  ),
};

const curve = (root: HTMLElement) => root.querySelector<SVGPathElement>('.recharts-area-curve');

export const StrokeWidthChecks: Story = {
  ...StrokeWidth,
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <>
      <div data-testid="default">
        <Sparkline {...args} variant="line" />
      </div>
      <div data-testid="line">
        <Sparkline {...args} variant="line" strokeWidth={1} />
      </div>
      <div data-testid="area">
        <Sparkline {...args} variant="area" strokeWidth={1.5} />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const width = (id: string) => {
      const line = curve(canvasElement.querySelector<HTMLElement>(`[data-testid="${id}"]`)!);
      return line && getComputedStyle(line).strokeWidth;
    };
    await waitFor(() => expect(width('default')).toBe('2px'));
    await expect(width('line')).toBe('1px');
    await expect(width('area')).toBe('1.5px');
  },
};

/** The line, the scale and the tooltip all follow the averages; without `buckets` every point is drawn. */
export const BucketsAverageTheSeries: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <div data-testid="all">
        <Sparkline data={TEMPERATURE} variant="line" />
      </div>
      <div data-testid="averaged">
        {/* Averages 20 and 60: fitted to the samples, 0 to 100, the line would span 40% of the plot. */}
        <Sparkline data={[0, 40, 20, 100]} buckets={2} variant="line" formatValue={ms} />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const part = (id: string) => canvasElement.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
    // Between two points the smooth curve is one `C` command, or a straight `L` when there are only two.
    const points = (id: string) =>
      1 + (curve(part(id))?.getAttribute('d')?.match(/[CL]/g)?.length ?? NaN);
    await waitFor(() => expect(points('all')).toBe(360));
    await waitFor(() => expect(points('averaged')).toBe(2));
    await expect(lineSpread(part('averaged'))).toBeGreaterThan(0.6);
    await openTooltip(part('averaged'), 0.99);
    await expect(tooltipCard(part('averaged'))?.querySelector('li')).toHaveTextContent('60 ms');
    await closeTooltip(part('averaged'));
  },
};

/** A sparkline is an image: screen readers read `ariaLabel`, and it stays out of the tab order. */
export const NamedImage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ariaLabel: 'Requests per second, last hour' },
  play: expectAccessibleChart({ keyboard: false }),
};

// ── Bar variant ──────────────────────────────────────────────────────────────

const MIXED = [3, 5, -2, 4, -4, 6, 2, -1, 5, 7, -3, 4];

/** Narrow columns in the accent, on a scale that starts at zero. */
export const Bar: Story = {
  args: { variant: 'bar', data: REQUESTS },
  render: (args) => (
    <Card title="Requests/s">
      <Sparkline {...args} />
    </Card>
  ),
};

/** Values below zero hang under a dashed zero line, in the danger color. */
export const BarWithNegatives: Story = {
  args: { variant: 'bar', data: MIXED, label: 'Net change' },
  render: (args) => (
    <Card title="Net change">
      <Sparkline {...args} height={80} />
    </Card>
  ),
};

/** `min` and `max` pin the scale, as for the other variants. */
export const BarPinnedScale: Story = {
  args: { variant: 'bar', data: FLAT, min: 0, max: 100 },
  render: (args) => (
    <Card title="CPU">
      <Sparkline {...args} label="CPU" formatValue={percent} />
    </Card>
  ),
};

const barRects = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<SVGPathElement>('.recharts-bar-rectangle path'));
const tallestBar = (root: HTMLElement) =>
  Math.max(...barRects(root).map((path) => path.getBBox().height));

/** A bar scale starts at zero: the shortest of positive values is not stretched to nothing. */
export const BarScaleStartsAtZero: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', data: [60, 62, 61, 63], height: 80 },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(barRects(canvasElement)).toHaveLength(4));
    const plot = surface(canvasElement)!.getBoundingClientRect().height;
    // Past the grow-in animation, the tallest bar fills most of the plot.
    await waitFor(() =>
      expect(Math.max(...barRects(canvasElement).map((p) => p.getBBox().height))).toBeGreaterThan(
        plot * 0.7
      )
    );
    const heights = barRects(canvasElement).map((p) => p.getBBox().height);
    // On a fitted scale the lowest bar would be about a tenth of the tallest.
    await expect(Math.min(...heights) / Math.max(...heights)).toBeGreaterThan(0.9);
  },
};

export const BarNegativesAreDangerBelowAZeroLine: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', data: MIXED, height: 80 },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(barRects(canvasElement)).toHaveLength(MIXED.length));
    const zero = canvasElement.querySelector<SVGLineElement>('.recharts-reference-line line');
    await expect(zero).not.toBeNull();
    await expect(zero!.getAttribute('stroke-dasharray')).toBe('3 3');
    // Past the grow-in animation.
    await waitFor(() =>
      expect(Math.max(...barRects(canvasElement).map((p) => p.getBBox().height))).toBeGreaterThan(
        20
      )
    );
    const zeroY = zero!.getBoundingClientRect().top;
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-error-500, #f04438)';
    document.body.append(probe);
    const danger = getComputedStyle(probe).color;
    probe.remove();
    for (const [i, path] of barRects(canvasElement).entries()) {
      const box = path.getBoundingClientRect();
      if (MIXED[i] < 0) {
        await expect(box.top).toBeGreaterThanOrEqual(zeroY - 1);
        await expect(getComputedStyle(path).fill).toBe(danger);
      } else {
        await expect(box.bottom).toBeLessThanOrEqual(zeroY + 1);
        await expect(getComputedStyle(path).fill).not.toBe(danger);
      }
    }
  },
};

/** The bar variant draws the same thin line over the columns. */
export const BarThreshold: Story = {
  args: {
    variant: 'bar',
    data: MEMORY,
    min: 0,
    max: 100,
    height: 34,
    referenceLines: [...WARN_85],
  },
  render: (args) => (
    <Card title="Memory">
      <Sparkline {...args} />
    </Card>
  ),
};

export const BarThresholdChecks: Story = {
  ...BarThreshold,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(referenceLineEls(canvasElement)).toHaveLength(1));
    const [line] = referenceLineEls(canvasElement);
    await expect(linePixel(line, 'yAxis')).toBeCloseTo(plotY(34, 85, 0, 100), 0);
    await expect(line.getAttribute('stroke-width')).toBe('1');
    await expect(line.getAttribute('stroke-dasharray')).toBe('3 3');
  },
};

/**
 * Averaged columns: a value below zero lost in its average draws no zero line, and the scale is the
 * averages' (0 to 6), not the samples' (-1 to 8).
 */
export const BarBuckets: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', data: [5, -1, 6, 2, 8, 4], buckets: 3 },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(barRects(canvasElement)).toHaveLength(3));
    await expect(canvasElement.querySelector('.recharts-reference-line')).toBeNull();
    // The tallest fills the plot: the 60px of the chart less its margins, 6 above and 4 below.
    await waitFor(() => expect(tallestBar(canvasElement)).toBeCloseTo(50, 0));
  },
};

/** A group of samples that are all missing leaves its place empty; the scale still starts at zero. */
export const BarBucketsWithAMissingGroup: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', data: [NaN, NaN, 50, 50, 60, 60], buckets: 3 },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(tallestBar(canvasElement)).toBeCloseTo(50, 0));
    const heights = barRects(canvasElement).map((p) => p.getBBox().height);
    await expect(heights.some((h) => Math.abs(h - (50 * 50) / 60) < 1)).toBe(true);
  },
};

export const BarWithoutNegativesHasNoZeroLine: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', data: REQUESTS },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(barRects(canvasElement)).toHaveLength(REQUESTS.length));
    await expect(canvasElement.querySelector('.recharts-reference-line')).toBeNull();
  },
};

export const BarTooltipShowsLabelAndFormattedValue: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', data: REQUESTS, label: 'Latency p95', formatValue: ms },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.99);
    const card = tooltipCard(canvasElement) as HTMLElement;
    await expect(card.querySelector('li')).toHaveTextContent('Latency p95');
    await expect(card.querySelector('li')).toHaveTextContent('40 ms');
    await closeTooltip(canvasElement);
  },
};

export const BarEmpty: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', data: [] },
  render: (args) => <Sparkline {...args} />,
  play: expectEmptyMessage('No data'),
};

export const BarHtmlInLabelsRendersAsText: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', label: HOSTILE },
  render: (args) => <Sparkline {...args} />,
  play: async ({ canvasElement }) => {
    await openTooltip(canvasElement, 0.5);
    await expect(tooltipCard(canvasElement)).toHaveTextContent(HOSTILE);
    await expectNoInjectedImage(canvasElement);
    await closeTooltip(canvasElement);
  },
};

export const BarNamedImage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { variant: 'bar', ariaLabel: 'Orders per hour' },
  play: expectAccessibleChart({ keyboard: false }),
};

/** The provider writes the name and the value's name; the chart's own `labels` win over it, and the `label` the app gives over both. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <ChartLabelsProvider labels={frenchChartLabels}>
      <div data-testid="provider">
        <Sparkline {...args} />
      </div>
      <div data-testid="own">
        <Sparkline {...args} labels={{ label: 'trafic' }} />
      </div>
      <div data-testid="label">
        <Sparkline {...args} label="CPU" labels={{ label: 'trafic' }} />
      </div>
    </ChartLabelsProvider>
  ),
  play: async ({ canvasElement }) => {
    const chart = (id: string) =>
      canvasElement.querySelector(`[data-testid="${id}"]`) as HTMLElement;
    await waitFor(() => {
      expect(surface(chart('provider'))).toHaveAttribute('aria-label', 'Tendance de valeur');
      expect(surface(chart('own'))).toHaveAttribute('aria-label', 'Tendance de trafic');
      expect(surface(chart('label'))).toHaveAttribute('aria-label', 'Tendance de CPU');
    });
    await openTooltip(chart('provider'));
    await expect(tooltipCard(chart('provider'))?.querySelector('li')).toHaveTextContent('valeur');
    await closeTooltip(chart('provider'));
  },
};
