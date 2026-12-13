import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { expectGraphicContrast, inEachTheme } from '../storybook-helpers';
import { loopStops } from '../storybook-motion';
import { HealthDot } from './HealthDot';
import type { HealthStatus } from './types';

const meta = {
  title: 'Status/Health Dot',
  component: HealthDot,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { status: 'OK' },
} satisfies Meta<typeof HealthDot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ok: Story = { args: { status: 'OK' } };
export const Warn: Story = { args: { status: 'WARN' } };
export const Crit: Story = { args: { status: 'CRIT' } };
export const Pulsing: Story = { args: { status: 'CRIT', pulse: true } };

/** `xs` 6px, `sm` 8px, `md` 10px (the default) and `lg` 12px, the pulse ring included. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-6">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-center gap-2">
          <HealthDot {...args} size={size} />
          <HealthDot {...args} size={size} pulse />
          <span className="text-xs">{size}</span>
        </div>
      ))}
    </div>
  ),
};

const STATUSES: HealthStatus[] = ['OK', 'WARN', 'CRIT', 'INFO', 'UNKNOWN'];

// OK and WARN are the 600 step in the light themes, where the 500 step is under 3:1 on white;
// UNKNOWN is gray-400 in the dark themes, where gray-500 sinks into the surface.
const DOT_FILL: Record<HealthStatus, string> = {
  OK: 'bg-green-600 dark:bg-green-500',
  WARN: 'bg-amber-600 dark:bg-amber-500',
  CRIT: 'bg-red-500',
  INFO: 'bg-blue-500',
  UNKNOWN: 'bg-gray-500 dark:bg-gray-400',
};

// Each dot must paint its step of the theme's palette for its status hue, the one the
// status pills use, not a fixed hex from another Tailwind version.
export const MatchesThemePalette: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex gap-4">
      {STATUSES.map((s) => (
        <div key={s} data-status={s} className="flex items-center gap-2">
          <HealthDot status={s} />
          <span data-probe className={`h-2.5 w-2.5 ${DOT_FILL[s]}`} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const s of STATUSES) {
      const row = canvasElement.querySelector(`[data-status="${s}"]`)!;
      const dot = row.querySelector('.rounded-full')!;
      const probe = row.querySelector('[data-probe]')!;
      await expect(`${s} ${getComputedStyle(dot).backgroundColor}`).toBe(
        `${s} ${getComputedStyle(probe).backgroundColor}`
      );
    }
  },
};

// A status dot is a graphic with no text: WCAG 1.4.11 asks 3:1 against the surface behind it, in
// every theme (axe's color-contrast only reads text).
export const MarksReachContrast: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex gap-4 bg-[var(--color-bg-panel)] p-4">
      {STATUSES.map((s) => (
        <div key={s} data-status={s}>
          <HealthDot status={s} size="lg" />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const dots = STATUSES.map((s) =>
      canvasElement.querySelector(`[data-status="${s}"] .rounded-full`)!
    );
    inEachTheme(() => {
      for (const dot of dots) expectGraphicContrast(dot);
    });
  },
};

export const StaticVsPulse: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-6">
        {STATUSES.map((s) => (
          <div key={s} className="flex items-center gap-2">
            <HealthDot status={s} />
            <span className="text-xs">{s}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        {STATUSES.map((s) => (
          <div key={s} className="flex items-center gap-2">
            <HealthDot status={s} pulse />
            <span className="text-xs">{s} (pulse)</span>
          </div>
        ))}
      </div>
    </div>
  ),
};

// Color alone told sighted users the status; assistive tech got nothing (#151).
export const StatusIsAvailableAsText: Story = {
  tags: ['!dev', '!autodocs'],
  args: { status: 'CRIT' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('CRIT')).toHaveClass('sr-only');
  },
};

export const Labelled: Story = { args: { status: 'CRIT', label: 'Database: critical' } };

// With a label the dot is an image with that name (and no duplicate status
// text); without one, the status text stays the name.
export const LabelNamesTheDot: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex gap-4">
      <HealthDot status="CRIT" label="Database: critical" />
      <HealthDot status="OK" />
    </div>
  ),
  play: async ({ canvas }) => {
    const dot = canvas.getByRole('img', { name: 'Database: critical' });
    await expect(dot.querySelector('.sr-only')).toBeNull();
    await expect(canvas.getAllByRole('img')).toHaveLength(1);
    await expect(canvas.getByText('OK')).toHaveClass('sr-only');
  },
};

/** The wrapper and the dot are 6, 8, 10 and 12px; with no `size` the dot is still 10px. */
export const SizesAreMeasured: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex items-center gap-4">
      <div data-size="xs">
        <HealthDot status="OK" size="xs" pulse />
      </div>
      <div data-size="sm">
        <HealthDot status="OK" size="sm" pulse />
      </div>
      <div data-size="md">
        <HealthDot status="OK" size="md" pulse />
      </div>
      <div data-size="lg">
        <HealthDot status="OK" size="lg" pulse />
      </div>
      <div data-size="default">
        <HealthDot status="OK" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const expected = { xs: 6, sm: 8, md: 10, lg: 12, default: 10 };
    for (const [size, px] of Object.entries(expected)) {
      const box = canvasElement.querySelector(`[data-size="${size}"]`)!;
      const wrapper = box.firstElementChild!.getBoundingClientRect();
      const dot = [...box.querySelectorAll('.rounded-full')].at(-1)!.getBoundingClientRect();
      await expect(`${size} wrapper ${wrapper.width}x${wrapper.height}`).toBe(
        `${size} wrapper ${px}x${px}`
      );
      await expect(`${size} dot ${dot.width}x${dot.height}`).toBe(`${size} dot ${px}x${px}`);
    }
  },
};

/** The ping is a decorative loop: it runs, and stops under reduced motion. */
export const PingStopsUnderReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  args: { status: 'CRIT', pulse: true, label: 'Database: critical' },
  play: async ({ canvas }) => {
    const ping = canvas.getByRole('img').firstElementChild!;
    await expect(loopStops(ping)).toMatchObject({ running: 'ping', reduced: 'none' });
  },
};
