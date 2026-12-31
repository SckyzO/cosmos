import { clsx } from 'clsx';
import { Check } from 'lucide-react';
import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from 'react';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { STEPPER_LABELS, type StepperLabels } from './labels';

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepperSize = 'sm' | 'md';
export type StepStatus = 'done' | 'active' | 'pending';
/**
 * Visual variant. `indicators` (default, existing): numbered circles with a
 * horizontal connector. `bars` (TUI "Simple"): coloured top bar above each
 * column with a label/description below — no circle indicator. `panels`
 * (TUI "Panels"): row of bordered panels separated by `>` chevrons, each
 * panel hosting a circle indicator + label.
 *
 * `bars` and `panels` are horizontal-only. Default falls back to existing
 * `indicators` rendering for full backward compat.
 */
export type StepperVariant = 'indicators' | 'bars' | 'panels';

// ── Step ─────────────────────────────────────────────────────────────────────

export type StepperStepProps = {
  /** Step label (the headline). */
  children: ReactNode;
  /** Optional secondary text shown under the label. */
  description?: string;
  /** Optional icon shown inside the step indicator. Overridden by a Check when status is `done`. */
  icon?: ComponentType<{ className?: string }>;
  /** Disable user interaction for this step (only meaningful when the parent is `clickable`). */
  disabled?: boolean;

  // Internal — set by the parent <Stepper> via cloneElement.
  /** @internal */
  __index?: number;
  /** @internal */
  __status?: StepStatus;
  /** @internal */
  __orientation?: StepperOrientation;
  /** @internal */
  __size?: StepperSize;
  /** @internal */
  __variant?: StepperVariant;
  /** @internal */
  __clickable?: boolean;
  /** @internal */
  __onClick?: (index: number) => void;
  /** @internal */
  __isLast?: boolean;
  /** @internal */
  __labels?: StepperLabels;
};

const INDICATOR_SIZE: Record<StepperSize, string> = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-sm',
};

const STATUS_INDICATOR: Record<StepStatus, string> = {
  done: 'border-brand-500 bg-brand-500 text-white',
  active:
    'border-brand-500 text-brand-600 bg-white ring-4 ring-brand-500/15 dark:bg-gray-900 dark:text-brand-400',
  pending:
    'border-gray-300 bg-white text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400',
};

// The fill of a connector: the track is gray, and the fill grows along it toward the next step when
// the step completes, and shrinks back when the stepper goes back.
const CONNECTOR_FILL =
  'absolute bg-brand-500 duration-(--cosmos-motion-slow) ease-(--cosmos-ease-in-out)';

const STATUS_LABEL: Record<StepStatus, string> = {
  done: 'text-gray-700 dark:text-gray-200',
  active: 'text-gray-900 dark:text-white font-semibold',
  pending: 'text-gray-500 dark:text-gray-400',
};

const StepperStep = ({
  children,
  description,
  icon: Icon,
  disabled,
  __index = 0,
  __status = 'pending',
  __orientation = 'horizontal',
  __size = 'md',
  __variant = 'indicators',
  __clickable = false,
  __onClick,
  __isLast = false,
  __labels = STEPPER_LABELS,
}: StepperStepProps) => {
  const interactive = __clickable && !disabled;
  const renderAsButton = __clickable;
  const handleClick = () => {
    if (interactive && __onClick) __onClick(__index);
  };

  // ── Variant: bars (TUI "Simple") ─────────────────────────────────────────
  // <li class="md:flex-1">
  //   <a class="group flex flex-col border-l-4 border-brand-500 py-2 pl-4
  //             hover:border-brand-700 md:border-t-4 md:border-l-0 md:pt-4 md:pb-0 md:pl-0">
  //     <span class="text-sm font-medium text-brand-600">Step N</span>
  //     <span class="text-sm font-medium">{label}</span>
  //   </a>
  // </li>
  if (__variant === 'bars') {
    const barColor =
      __status === 'done'
        ? 'border-brand-500'
        : __status === 'active'
          ? 'border-brand-500'
          : 'border-gray-200 dark:border-white/10';
    const stepLabel =
      __status === 'done' || __status === 'active'
        ? 'text-brand-600 dark:text-brand-400'
        : 'text-gray-500 dark:text-gray-400';
    return (
      <li className="md:flex-1">
        <div
          aria-current={__status === 'active' ? 'step' : undefined}
          className={clsx(
            'group flex flex-col border-s-4 py-2 ps-4 md:border-s-0 md:border-t-4 md:ps-0 md:pt-4 md:pb-0',
            barColor
          )}
        >
          <span className={clsx('text-sm font-medium', stepLabel)}>
            <bdi>{__labels.step(__index + 1)}</bdi>
          </span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">{children}</span>
          {description && (
            <span className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{description}</span>
          )}
        </div>
      </li>
    );
  }

  // ── Variant: panels (TUI "Panels") ───────────────────────────────────────
  // <li class="relative flex md:flex-1">
  //   <span class="flex items-center px-6 py-4 text-sm">
  //     <span class="flex size-10 items-center justify-center rounded-full {indicator}">…</span>
  //     <span class="ml-4 text-sm font-medium">{label}</span>
  //   </span>
  //   <ChevronRight class="absolute top-0 right-0 hidden md:block" />
  // </li>
  if (__variant === 'panels') {
    const dotColor =
      __status === 'done'
        ? 'bg-brand-500 text-white border-transparent'
        : __status === 'active'
          ? 'border-brand-500 text-brand-600 dark:text-brand-400'
          : 'border-gray-300 text-gray-500 dark:border-white/10 dark:text-gray-400';
    const labelColor =
      __status === 'active'
        ? 'text-brand-600 dark:text-brand-400'
        : 'text-gray-900 dark:text-white';
    return (
      <li className="relative md:flex md:flex-1">
        <div
          aria-current={__status === 'active' ? 'step' : undefined}
          className="group flex w-full items-center"
        >
          <span className="flex items-center px-6 py-4 text-sm font-medium">
            <span
              className={clsx(
                'flex size-10 shrink-0 items-center justify-center rounded-full border-2',
                dotColor
              )}
            >
              {__status === 'done' ? (
                <Check className="size-5" aria-hidden />
              ) : (
                <span>{String(__index + 1).padStart(2, '0')}</span>
              )}
            </span>
            <span className={clsx('ms-4 text-sm font-medium', labelColor)}>{children}</span>
          </span>
        </div>
        {!__isLast && (
          <div className="inset-e-0 absolute top-0 hidden h-full w-5 md:block" aria-hidden>
            <svg
              className="size-full text-gray-200 rtl:-scale-x-100 dark:text-white/10"
              viewBox="0 0 22 80"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M0 -2L20 40L0 82"
                vectorEffect="non-scaling-stroke"
                stroke="currentColor"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </li>
    );
  }

  // A step that has completed shows a check in place of its number or icon. Both are always
  // there and cross-fade, so a change of status plays and a first render has nothing to play: the
  // check comes in once the connector toward the next step has filled, and goes with no wait.
  const done = __status === 'done';
  const markSize = __size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const swap =
    'col-start-1 row-start-1 transition-[opacity,scale] duration-(--cosmos-motion-fast) ease-(--cosmos-ease-out)';
  const indicator = (
    <span
      className={clsx(
        'relative z-10 grid shrink-0 place-items-center rounded-full border-2 font-semibold transition-colors duration-(--cosmos-motion-fast)',
        INDICATOR_SIZE[__size],
        STATUS_INDICATOR[__status]
      )}
    >
      <span
        aria-hidden={done ? true : undefined}
        className={clsx(swap, done ? 'scale-50 opacity-0' : 'scale-100 opacity-100')}
      >
        {Icon ? <Icon className={markSize} /> : <span>{__index + 1}</span>}
      </span>
      <Check
        className={clsx(
          swap,
          markSize,
          done
            ? clsx('scale-100 opacity-100', !__isLast && 'delay-(--cosmos-motion-slow)')
            : 'scale-50 opacity-0'
        )}
        aria-hidden
      />
    </span>
  );

  const labelBlock = (
    <div className={clsx(__orientation === 'horizontal' ? 'mt-2 text-center' : 'flex-1')}>
      <p className={clsx('text-sm', STATUS_LABEL[__status])}>{children}</p>
      {description && (
        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{description}</p>
      )}
    </div>
  );

  const content = (
    <>
      {indicator}
      {labelBlock}
    </>
  );

  // Horizontal: indicator + label stacked, connector to the right of indicator.
  if (__orientation === 'horizontal') {
    return (
      <li className="relative flex-1">
        {/* Connector to the next step (drawn from this step's center to the next). */}
        {!__isLast && (
          <span
            aria-hidden
            className={clsx(
              'inset-s-1/2 absolute top-0 h-0.5 w-full bg-gray-200 dark:bg-gray-700',
              __size === 'sm' ? 'mt-[14px]' : 'mt-[18px]'
            )}
          >
            {/* Fills from the start of the line, so it runs from the right in right to left. */}
            <span
              className={clsx(
                CONNECTOR_FILL,
                'inset-s-0 inset-y-0 transition-[width]',
                done ? 'w-full' : 'w-0'
              )}
            />
          </span>
        )}
        {renderAsButton ? (
          <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            aria-current={__status === 'active' ? 'step' : undefined}
            className="focus-visible:focus-indicator relative flex w-full flex-col items-center focus-visible:rounded-md disabled:cursor-not-allowed disabled:opacity-50"
          >
            {content}
          </button>
        ) : (
          <div
            aria-current={__status === 'active' ? 'step' : undefined}
            className="flex flex-col items-center"
          >
            {content}
          </div>
        )}
      </li>
    );
  }

  // Vertical: indicator on the left, label on the right, connector below indicator.
  return (
    <li className="relative flex gap-3 pb-6 last:pb-0">
      {!__isLast && (
        <span
          aria-hidden
          className={clsx(
            'absolute h-full w-0.5 -translate-x-1/2 bg-gray-200 rtl:translate-x-1/2 dark:bg-gray-700',
            __size === 'sm' ? 'inset-s-[13px] top-7' : 'inset-s-[17px] top-9'
          )}
        >
          <span
            className={clsx(
              CONNECTOR_FILL,
              'inset-x-0 top-0 transition-[height]',
              done ? 'h-full' : 'h-0'
            )}
          />
        </span>
      )}
      {renderAsButton ? (
        <button
          type="button"
          onClick={handleClick}
          disabled={disabled}
          aria-current={__status === 'active' ? 'step' : undefined}
          className="focus-visible:focus-indicator flex w-full items-start gap-3 text-start focus-visible:rounded-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          {content}
        </button>
      ) : (
        <div
          aria-current={__status === 'active' ? 'step' : undefined}
          className="flex w-full items-start gap-3"
        >
          {content}
        </div>
      )}
    </li>
  );
};

// ── Stepper root ─────────────────────────────────────────────────────────────

export type StepperProps = {
  /**
   * Current step (0-indexed), when controlled. Steps before are `done`, equal is `active`,
   * after are `pending`.
   */
  current?: number;
  /** First current step, when uncontrolled. Default `0`. A click on a step moves to it. */
  defaultCurrent?: number;
  /**
   * Which way the steps run. Only `indicators` reads it: `bars` and `panels` are always horizontal.
   */
  orientation?: StepperOrientation;
  /** Size of the circles: `sm` 28px, `md` 36px. Only `indicators` reads it. */
  size?: StepperSize;
  /**
   * `indicators` is numbered circles on a line, `bars` a colored bar over each step, `panels` a
   * framed row with a chevron between two steps.
   */
  variant?: StepperVariant;
  /** Makes every step a button that moves to it, the ones ahead included. A `disabled` step stays out. */
  clickable?: boolean;
  /** Called with the index of the step clicked, the step to move to. */
  onStepClick?: (index: number) => void;
  /** The texts it writes, over `LabelsProvider`'s `stepper` and the English defaults. */
  labels?: Partial<StepperLabels>;
  className?: string;
  /** The steps: `Stepper.Step`. */
  children: ReactNode;
};

export const StepperRoot = ({
  current: currentProp,
  defaultCurrent = 0,
  orientation = 'horizontal',
  size = 'md',
  variant = 'indicators',
  clickable = false,
  onStepClick,
  labels: ownLabels,
  className,
  children,
}: StepperProps) => {
  const labels = useLabels('stepper', STEPPER_LABELS, ownLabels);
  const [current, setCurrent] = useControllableState({
    value: currentProp,
    defaultValue: defaultCurrent,
    onChange: onStepClick,
    name: 'Stepper.current',
  });
  const steps = Children.toArray(children).filter(
    isValidElement
  ) as ReactElement<StepperStepProps>[];

  // 'bars' and 'panels' are horizontal-only; force the orientation.
  const effectiveOrientation: StepperOrientation =
    variant === 'indicators' ? orientation : 'horizontal';

  // Panels: dividers only when stacked; side by side, each panel's chevron
  // separates it from the next, and a divider would sit right after it.
  const rootClass =
    variant === 'panels'
      ? 'divide-y divide-gray-200 overflow-hidden rounded-md border border-gray-300 md:flex md:divide-y-0 dark:divide-white/10 dark:border-white/10'
      : variant === 'bars'
        ? 'space-y-4 md:flex md:space-y-0 md:space-x-8'
        : effectiveOrientation === 'horizontal'
          ? 'flex w-full items-start'
          : 'flex flex-col';

  return (
    <ol className={clsx(rootClass, className)} aria-label={labels.progress}>
      {steps.map((step, i) => {
        const status: StepStatus = i < current ? 'done' : i === current ? 'active' : 'pending';
        return cloneElement(step, {
          key: step.key ?? i,
          __index: i,
          __status: status,
          __orientation: effectiveOrientation,
          __size: size,
          __variant: variant,
          __clickable: clickable,
          __onClick: setCurrent,
          __isLast: i === steps.length - 1,
          __labels: labels,
        });
      })}
    </ol>
  );
};

export const Stepper = Object.assign(StepperRoot, { Step: StepperStep });
