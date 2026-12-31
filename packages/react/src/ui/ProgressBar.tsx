import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import type { Intent } from './intent';
import { PROGRESS_BAR_LABELS, type ProgressBarLabels } from './labels';
import { fitSegments, fitSteps } from './progress';

export type ProgressBarSize = 'xs' | 'sm' | 'md' | 'lg';
export type ProgressBarIntent = Extract<
  Intent,
  'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger'
>;
export type ProgressBarLabel = 'none' | 'inside' | 'outside';

type ProgressBarBaseProps = {
  /** What a full bar stands for. */
  max?: number;
  /** Height of the bar: `xs` 4px, `sm` 8px, `md` 12px, `lg` 20px. */
  size?: ProgressBarSize;
  /** Replace the auto-computed label (the %, or the count of `steps`) with custom content. */
  labelContent?: ReactNode;
  /**
   * Accessible name of the bar: what is progressing ("Storage used"). The bar
   * has no text of its own, so without this or `aria-labelledby` a screen
   * reader announces a bare percentage. The `label` text does not name it.
   */
  'aria-label'?: string;
  /** Id of the element that names the bar, when a visible label already says it. */
  'aria-labelledby'?: string;
  className?: string;
};

/** One part of a segmented bar. */
export type ProgressBarSegment = {
  /** Its share of the track, in the unit of `max`. */
  value: number;
  /** Colour of the part. The host picks it, so the meaning stays explicit. Default `brand`. */
  intent?: ProgressBarIntent;
  /**
   * A CSS color for a part that is no status, in place of `intent`: the color of its series in a
   * chart, as `seriesColor(index)` of `@sckyzo/cosmos-charts` gives it. Its legend mark takes it
   * too. Keep it 3:1 or more against the track.
   */
  color?: string;
  /** What the part is ("Documents"): the legend and the accessible text. */
  label: string;
  /** The value as the legend and the accessible text say it ("40 GB"). Default: the number. */
  valueLabel?: string;
};

/** One value in one colour. */
export type SingleProgressBarProps = ProgressBarBaseProps & {
  /** How far it got, from 0 to `max`; beyond, it is held there. Not read with `indeterminate`. */
  value?: number;
  /**
   * Color of the fill. `brand` (default) is the accent; `info`, `success`, `warning` and `danger`
   * carry a meaning; `neutral` is gray, for a gauge with none (space used, a quota).
   */
  intent?: ProgressBarIntent;
  /** Where to render the % label. `inside` requires `lg` size. Default `none`. */
  label?: ProgressBarLabel;
  /** Animated diagonal stripes pattern over the filled bar. */
  striped?: boolean;
  /** Loop a small bar across the container when total progress is unknown. */
  indeterminate?: boolean;
  segments?: undefined;
  legend?: undefined;
  free?: undefined;
  steps?: undefined;
  minSegmentWidth?: undefined;
};

/** A bar split in parts that share the track, in order, 2px apart. */
export type SegmentedProgressBarProps = ProgressBarBaseProps & {
  /**
   * The parts, laid out in order. Their sum is held to `max`: what goes over
   * is cut off, and the host shows the overflow itself ("112%").
   */
  segments: ProgressBarSegment[];
  /**
   * The least width of a part that is not zero, in pixels: one node down out of 9,856 is less than a
   * pixel and vanishes, `minSegmentWidth={4}` keeps it in sight. The room comes from the other parts,
   * so the bar stays full and is no longer in exact proportion. When the track has no room for that
   * many, the parts share it equally. Default `0`: in proportion.
   */
  minSegmentWidth?: number;
  /** Where to render the total %. Default `none`. */
  label?: Exclude<ProgressBarLabel, 'inside'>;
  /** A row of swatch, label and value under the bar, with what is left on the track. Default `false`. */
  legend?: boolean;
  /**
   * The entry of the legend and of the accessible text for what is left on the track. `label`
   * defaults to `labels.free`, 'Free'.
   */
  free?: { label?: string; valueLabel?: string };
  /** The texts it writes, over `LabelsProvider`'s `progressBar` and the English defaults. */
  labels?: Partial<ProgressBarLabels>;
  value?: undefined;
  intent?: undefined;
  striped?: undefined;
  indeterminate?: undefined;
  steps?: undefined;
};

/** A run of equal steps, the ones done filled. */
export type SteppedProgressBarProps = Omit<ProgressBarBaseProps, 'max'> & {
  /**
   * How many steps the run has: the bar draws as many equal parts, 2px apart. For a run short
   * enough to count, a dozen at most; past that, use `value` and `max`.
   */
  steps: number;
  /** How many steps are done: the first ones are filled. Held between 0 and `steps`. Default `0`. */
  value?: number;
  /** Color of the steps done. Default `brand`. */
  intent?: ProgressBarIntent;
  /** Where to write the count, "2 of 6". Default `none`. */
  label?: Exclude<ProgressBarLabel, 'inside'>;
  /** The texts it writes, over `LabelsProvider`'s `progressBar` and the English defaults. */
  labels?: Partial<ProgressBarLabels>;
  max?: undefined;
  segments?: undefined;
  striped?: undefined;
  indeterminate?: undefined;
  legend?: undefined;
  free?: undefined;
  minSegmentWidth?: undefined;
};

export type ProgressBarProps =
  SingleProgressBarProps | SegmentedProgressBarProps | SteppedProgressBarProps;

const SIZE_TRACK: Record<ProgressBarSize, string> = {
  xs: 'h-1',
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-5',
};

const INTENT_BG: Record<ProgressBarIntent, string> = {
  // A gauge that means nothing (space used, a quota) has no color to carry: gray on the gray track.
  neutral: 'bg-gray-500 dark:bg-gray-400',
  brand: 'bg-brand-500',
  info: 'bg-blue-500',
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
};

// The label inside a `lg` fill is white, except on the neutral one: gray-400 in dark is too light
// for white text (2.5:1), so it takes the dark text there. So does `info`: white is 3.7:1 on blue-500.
const INTENT_LABEL: Record<ProgressBarIntent, string> = {
  neutral: 'text-white dark:text-gray-900',
  brand: 'text-white',
  info: 'text-gray-900',
  success: 'text-white',
  warning: 'text-white',
  danger: 'text-white',
};

// The paint of a part and of its legend mark: its own color, or its intent's class.
const segmentPaint = ({ intent = 'brand', color }: ProgressBarSegment) =>
  color === undefined
    ? { className: INTENT_BG[intent], style: undefined }
    : { className: undefined, style: { backgroundColor: color } };

const SingleProgressBar = ({
  value = 0,
  max = 100,
  size = 'md',
  intent = 'brand',
  label = 'none',
  labelContent,
  striped = false,
  indeterminate = false,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  className,
}: SingleProgressBarProps) => {
  const pct = indeterminate ? 100 : Math.max(0, Math.min(100, (value / max) * 100));
  const labelText = labelContent ?? `${Math.round(pct)}%`;
  // Inside label only fits in lg size (h-5 = 20px) — fall back to outside otherwise.
  const effectiveLabel: ProgressBarLabel = label === 'inside' && size !== 'lg' ? 'outside' : label;
  const showInsideLabel = effectiveLabel === 'inside' && !indeterminate;
  const showOutsideLabel = effectiveLabel === 'outside';
  return (
    <div className={clsx('block', className)}>
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuenow={indeterminate ? undefined : Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-busy={indeterminate || undefined}
          className={clsx(
            'relative flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800',
            SIZE_TRACK[size]
          )}
        >
          {indeterminate ? (
            <div
              className={clsx(
                'absolute h-full w-1/3 rounded-full motion-safe:animate-[progressIndeterminate_1.4s_ease-in-out_infinite]',
                INTENT_BG[intent],
                striped && 'bg-gradient-to-r bg-[length:1rem_1rem]'
              )}
              style={{
                backgroundImage: striped
                  ? 'linear-gradient(45deg, rgba(255,255,255,.18) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.18) 50%, rgba(255,255,255,.18) 75%, transparent 75%, transparent)'
                  : undefined,
                backgroundSize: striped ? '1rem 1rem' : undefined,
              }}
            />
          ) : (
            <div
              style={{
                width: `${pct}%`,
                backgroundImage: striped
                  ? 'linear-gradient(45deg, rgba(255,255,255,.18) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.18) 50%, rgba(255,255,255,.18) 75%, transparent 75%, transparent)'
                  : undefined,
                backgroundSize: striped ? '1rem 1rem' : undefined,
              }}
              className={clsx(
                'flex h-full items-center justify-center rounded-full transition-[width] duration-300 ease-out',
                INTENT_BG[intent],
                striped &&
                  'motion-safe:animate-[progressStripes_1s_linear_infinite] motion-safe:rtl:animate-[progressStripesRtl_1s_linear_infinite]'
              )}
            >
              {showInsideLabel && (
                <span
                  className={clsx('text-3xs px-2 leading-none font-bold', INTENT_LABEL[intent])}
                >
                  <bdi>{labelText}</bdi>
                </span>
              )}
            </div>
          )}
        </div>
        {showOutsideLabel && (
          <span
            aria-live="polite"
            className="shrink-0 text-xs font-medium text-gray-700 tabular-nums dark:text-gray-300"
          >
            <bdi>{labelText}</bdi>
          </span>
        )}
      </div>
      {/* Inline keyframes — local to ProgressBar so consumers don't need to register them globally.
          The bar and the stripes travel toward the end of the line, which `rtl:` turns around. */}
      <style>{`
        @keyframes progressIndeterminate {
          0% { inset-inline-start: -33%; }
          100% { inset-inline-start: 100%; }
        }
        @keyframes progressStripes {
          0% { background-position: 0 0; }
          100% { background-position: 1rem 0; }
        }
        @keyframes progressStripesRtl {
          0% { background-position: 0 0; }
          100% { background-position: -1rem 0; }
        }
      `}</style>
    </div>
  );
};

const SegmentedProgressBar = ({
  segments,
  max = 100,
  size = 'md',
  minSegmentWidth = 0,
  label = 'none',
  labelContent,
  legend = false,
  free,
  labels: ownLabels,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  className,
}: SegmentedProgressBarProps) => {
  const labels = useLabels('progressBar', PROGRESS_BAR_LABELS, ownLabels);
  const fit = fitSegments(
    segments.map((s) => s.value),
    max
  );
  // Held to an equal share of the track less its 2px gaps, or the parts would run past its end.
  const drawn = fit.segments.filter(({ value }) => value > 0).length;
  const gaps = drawn - 1 + (fit.rest > 0 ? 1 : 0);
  const minWidth =
    minSegmentWidth > 0
      ? `min(${minSegmentWidth}px, (100% - ${gaps} * 0.125rem) / ${drawn})`
      : undefined;
  const freeLabel = free?.label ?? labels.free;
  const freeText = free?.valueLabel ?? String(fit.rest);
  const showFree = fit.rest > 0;
  // What a screen reader gets in place of a bare percentage: every part, and what is left.
  const valueText = [
    ...segments.map((s, i) => `${s.label} ${s.valueLabel ?? fit.segments[i].value}`),
    ...(showFree ? [`${freeLabel} ${freeText}`] : []),
  ].join(', ');
  const labelText = labelContent ?? `${Math.round(fit.percent)}%`;
  return (
    <div className={clsx('block', className)}>
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuenow={Math.round(fit.percent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={valueText}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          className={clsx(
            'relative flex flex-1 gap-0.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800',
            SIZE_TRACK[size]
          )}
        >
          {/* The parts share the track by flex-grow: the gaps come out of the room first, so the widths stay proportional and never overflow. */}
          {fit.segments.map(({ index, value }) =>
            value > 0 ? (
              <div
                key={index}
                data-segment=""
                style={{
                  flexGrow: value,
                  flexBasis: 0,
                  minWidth,
                  ...segmentPaint(segments[index]).style,
                }}
                className={clsx(
                  'h-full min-w-0 transition-[flex-grow] duration-300 ease-out',
                  segmentPaint(segments[index]).className
                )}
              />
            ) : null
          )}
          {fit.rest > 0 && <div style={{ flexGrow: fit.rest, flexBasis: 0 }} className="min-w-0" />}
        </div>
        {label === 'outside' && (
          <span
            aria-live="polite"
            className="shrink-0 text-xs font-medium text-gray-700 tabular-nums dark:text-gray-300"
          >
            {labelText}
          </span>
        )}
      </div>
      {legend && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {segments.map((s, i) => (
            <li key={i} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                style={segmentPaint(s).style}
                className={clsx('size-2.5 shrink-0 rounded-[3px]', segmentPaint(s).className)}
              />
              <span className="text-[var(--color-text-muted)]">
                <bdi>{s.label}</bdi>
              </span>
              <span className="font-semibold text-[var(--color-text-primary)] tabular-nums">
                <bdi>{s.valueLabel ?? fit.segments[i].value}</bdi>
              </span>
            </li>
          ))}
          {showFree && (
            <li className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-[3px] bg-gray-100 ring-1 ring-[var(--color-border)] ring-inset dark:bg-gray-800"
              />
              <span className="text-[var(--color-text-muted)]">
                <bdi>{freeLabel}</bdi>
              </span>
              <span className="font-semibold text-[var(--color-text-primary)] tabular-nums">
                <bdi>{freeText}</bdi>
              </span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

const SteppedProgressBar = ({
  steps,
  value = 0,
  size = 'md',
  intent = 'brand',
  label = 'none',
  labelContent,
  labels: ownLabels,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  className,
}: SteppedProgressBarProps) => {
  const labels = useLabels('progressBar', PROGRESS_BAR_LABELS, ownLabels);
  const { done, total } = fitSteps(value, steps);
  const count = labels.steps(done, total);
  return (
    <div className={clsx('block', className)}>
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuetext={count}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          className={clsx('flex flex-1 gap-0.5', SIZE_TRACK[size])}
        >
          {Array.from({ length: total }, (_, i) => (
            <div
              key={i}
              data-step={i < done ? 'done' : 'left'}
              className={clsx(
                'h-full min-w-0 flex-1 rounded-full transition-colors duration-(--cosmos-motion-base)',
                // One shade past the track of the other bars: the steps left are there to be counted.
                i < done ? INTENT_BG[intent] : 'bg-gray-200 dark:bg-gray-700'
              )}
            />
          ))}
        </div>
        {label === 'outside' && (
          <span
            aria-live="polite"
            className="shrink-0 text-xs font-medium text-gray-700 tabular-nums dark:text-gray-300"
          >
            <bdi>{labelContent ?? count}</bdi>
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * How far something has come: one `value` out of `max`, several `segments` that share the track, or
 * a run of equal `steps`.
 */
export const ProgressBar = (props: ProgressBarProps) => {
  if (props.segments) return <SegmentedProgressBar {...props} />;
  if (props.steps !== undefined) return <SteppedProgressBar {...props} />;
  return <SingleProgressBar {...props} />;
};
