import { clsx } from 'clsx';
import { Check, Loader2 } from 'lucide-react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { StepStatus } from './Stepper';

/**
 * What the mark says of its step: the three of `Stepper` (`done`, `active` for the next one to do,
 * `pending`), plus `running` while it is being done and `failed`.
 */
export type StepMarkStatus = StepStatus | 'running' | 'failed';

export type StepMarkProps = Omit<ComponentPropsWithRef<'span'>, 'children' | 'aria-hidden'> & {
  /** Default `pending`. */
  status?: StepMarkStatus;
  /**
   * The step's number, or an icon of 14px (`size-3.5`). A `done` step draws a tick in its place,
   * and a `running` one a spinner.
   */
  children?: ReactNode;
};

const PENDING = 'border-gray-300 text-(--color-text-secondary) dark:border-gray-600';

const STATUS_CLASS: Record<StepMarkStatus, string> = {
  // green-700, not 600: the ring holds 3:1 on a sand page.
  done: 'border-green-700 bg-green-100 text-green-700 dark:border-green-400 dark:bg-green-500/15 dark:text-green-400',
  active: 'border-brand-500 bg-brand-500 text-white',
  pending: PENDING,
  running: PENDING,
  failed: 'border-red-600 text-red-700 dark:border-red-400 dark:text-red-400',
};

/**
 * The mark of one step in a list: a 24px circle with the step's number, a green tick once it is
 * done, filled with the accent for the next step, red for a failure.
 *
 * `Stepper` draws a line of steps done in order. This is the mark alone, for steps done in any
 * order; `Checklist` draws one on each of its steps.
 *
 * It is hidden from assistive technology: write the state in the text beside it.
 */
export const StepMark = ({ status = 'pending', children, className, ...rest }: StepMarkProps) => (
  <span
    data-status={status}
    {...rest}
    aria-hidden="true"
    className={clsx(
      'inline-grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] text-xs font-semibold tabular-nums',
      STATUS_CLASS[status],
      className
    )}
  >
    {status === 'done' ? (
      <Check className="size-3.5" strokeWidth={2.5} />
    ) : status === 'running' ? (
      // Not a `Spinner`: it is a `<div>`, which a mark in a paragraph cannot hold.
      <Loader2 className="text-brand-600 dark:text-brand-400 size-3.5 motion-safe:animate-spin" />
    ) : (
      children
    )}
  </span>
);
