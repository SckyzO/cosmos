import type { CSSProperties } from 'react';
import { MUTED, TRACK } from './colors';
import type { ChartSize } from '../types';

type FrameOptions = ChartSize & {
  ariaLabel: string;
  /**
   * Tab reaches the chart and the arrow keys walk its points (default). Off,
   * the chart is an image out of the tab order: right for a single value.
   */
  keyboard?: boolean;
};

/**
 * What every Recharts chart takes on its root, spread onto it: it fills the
 * width it is given (`width` default `100%`) at `height`, and is named by
 * `ariaLabel`. With `accessibilityLayer`, Recharts makes the chart an
 * `application` in the tab order, and the arrow keys move the tooltip from
 * point to point.
 */
export const frameProps = ({
  height,
  width = '100%',
  ariaLabel,
  keyboard = true,
}: FrameOptions) => ({
  responsive: true,
  accessibilityLayer: keyboard,
  ...(keyboard ? {} : { role: 'img' }),
  'aria-label': ariaLabel,
  // `maxWidth`: a chart wider than its parent would widen the page. `direction`: a chart keeps
  // its left-to-right axes under `dir="rtl"`; left alone, the SVG's `text-anchor` would read
  // `start` and `end` from the page and put the labels on the wrong side of their marks.
  style: { width, height, maxWidth: '100%', direction: 'ltr' } satisfies CSSProperties,
});

type EmptyProps = ChartSize & {
  /** Plain text. An empty string draws nothing. */
  message: string;
  ariaLabel: string;
};

/** What a chart with no data draws in place of its plot: the message, centered, and nothing around it. */
export const ChartEmpty = ({ message, ariaLabel, height, width = '100%' }: EmptyProps) => (
  <div
    role="group"
    aria-label={ariaLabel}
    data-chart-empty=""
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width,
      height,
      maxWidth: '100%',
      color: MUTED,
      fontSize: 'var(--text-sm, 0.875rem)',
      textAlign: 'center',
    }}
  >
    {message}
  </div>
);

type SkeletonProps = ChartSize & {
  /** What names the skeleton: the chart's name with the word "loading" (`labels.loading(name)`). */
  ariaLabel: string;
};

/**
 * What a chart draws in place of its plot while `loading`: a block of the chart's
 * size in the theme's track gray. A busy group named by the chart and its state, so a screen
 * reader says what is on its way; it pulses where motion is welcome
 * (`motion-safe`, a Tailwind class like the legend's focus ring, which the
 * consumer's `@source` generates) and holds still under `prefers-reduced-motion`.
 */
export const ChartSkeleton = ({ ariaLabel, height, width = '100%' }: SkeletonProps) => (
  <div
    role="group"
    aria-label={ariaLabel}
    aria-busy="true"
    data-chart-loading=""
    className="motion-safe:animate-pulse"
    style={{
      width,
      height,
      maxWidth: '100%',
      background: TRACK,
      borderRadius: 'var(--radius-xl, 0.75rem)',
    }}
  />
);
