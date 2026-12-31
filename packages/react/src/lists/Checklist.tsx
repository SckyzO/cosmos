import { clsx } from 'clsx';
import { Fragment, type ComponentPropsWithRef, type ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import { StepMark, type StepMarkStatus } from '../navigation/StepMark';
import { CHECKLIST_LABELS, type ChecklistLabels } from './labels';

export type ChecklistStep = {
  /** Tells the steps apart from one render to the next. */
  id: string;
  /** What there is to do. */
  title: ReactNode;
  /**
   * Where the step is. The host picks it: steps may be done in any order, and `active` is the one
   * to do next. Default `pending`.
   */
  status?: StepMarkStatus;
  /**
   * The state a screen reader hears before the title, in place of the status's own word: "blocked"
   * on a `pending` step that waits for another one.
   */
  statusLabel?: string;
  /** A line under the title: what the step asks, why it waits or why it failed (then in red). */
  description?: ReactNode;
  /**
   * What the folded line says of the step once it is done ("Drained 2 h ago"). Default: its
   * `title`. `null`, `false` or an empty string leaves the step out of the line.
   */
  fact?: ReactNode;
  /** The step's button, at the end of the row; under the text when the list is narrow. */
  action?: ReactNode;
  /** Takes the place of the step's mark: a `StepMark` of your own, to draw another status. */
  mark?: ReactNode;
};

export type ChecklistProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  /** Every step, done or not, in order: a step keeps its number as others are done. */
  steps: ChecklistStep[];
  /** A control at the end of the line of the steps done. Shown only with that line. */
  doneAction?: ReactNode;
  /** The texts it writes, over `LabelsProvider`'s `checklist` and the English defaults. */
  labels?: Partial<ChecklistLabels>;
};

// The mark, the text, and the action: under the text in a narrow list, at the end of the row from
// 40rem up. The width is the list's own, not the screen's: it often sits in a card.
const ROW =
  'py-row-8 grid grid-cols-[1.5rem_minmax(0,1fr)] items-start gap-x-2.5 @min-[40rem]:grid-cols-[1.5rem_minmax(0,1fr)_auto] @min-[40rem]:items-center';
// A pasted URL breaks rather than widening the page.
const TEXT = 'min-w-0 [overflow-wrap:anywhere]';
const ACTION =
  'col-start-2 mt-2 @min-[40rem]:col-start-3 @min-[40rem]:row-start-1 @min-[40rem]:mt-0';

// What React draws as nothing: a fact written `at !== null && <>…</>` leaves no separator behind.
const isEmpty = (node: ReactNode) =>
  node === null || node === undefined || typeof node === 'boolean' || node === '';

/**
 * Steps to work through, in any order. The ones done fold into one line, a tick and their `fact`s;
 * under it, the steps left are an ordered list, each with its number among all the steps, its
 * state, a line of description and an action.
 *
 * The host keeps the state: it gives each step its `status`. For steps done strictly in order, use
 * `Stepper`; for a list of tasks to tick, a `StackedList` with `checked`.
 */
export const Checklist = ({
  steps,
  doneAction,
  labels: ownLabels,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...rest
}: ChecklistProps) => {
  const labels = useLabels('checklist', CHECKLIST_LABELS, ownLabels);
  const facts = steps
    .filter((step) => step.status === 'done')
    .map(({ id, title, fact = title }) => ({ id, fact }))
    .filter(({ fact }) => !isEmpty(fact));
  const anyDone = steps.some((step) => step.status === 'done');
  const anyLeft = steps.some((step) => step.status !== 'done');
  const hasLine = facts.length > 0 || (anyDone && Boolean(doneAction));
  return (
    <div className={clsx('@container', className)} {...rest}>
      {hasLine && (
        <div
          className={clsx(ROW, anyLeft && 'border-b border-gray-100 dark:border-white/5')}
          data-checklist-done=""
        >
          <StepMark status="done" />
          <div className={clsx(TEXT, 'text-sm text-(--color-text-secondary)')}>
            {facts.length > 0 && <span className="sr-only">{labels.done} </span>}
            {facts.map(({ id, fact }, i) => (
              <Fragment key={id}>
                {i > 0 && ' · '}
                <bdi>{fact}</bdi>
              </Fragment>
            ))}
          </div>
          {doneAction && <div className={ACTION}>{doneAction}</div>}
        </div>
      )}
      {anyLeft && (
        <ol
          role="list"
          aria-label={labelledBy ? undefined : (ariaLabel ?? labels.list)}
          aria-labelledby={labelledBy}
          className="divide-y divide-gray-100 dark:divide-white/5"
        >
          {steps.map(
            ({ id, title, status = 'pending', statusLabel, description, action, mark }, i) =>
              status === 'done' ? null : (
                <li key={id} className={ROW}>
                  {mark ?? <StepMark status={status}>{i + 1}</StepMark>}
                  <div
                    className={clsx(
                      TEXT,
                      '@min-[64rem]:flex @min-[64rem]:flex-wrap @min-[64rem]:items-baseline @min-[64rem]:gap-x-2'
                    )}
                  >
                    <div className="text-sm text-(--color-text-primary)">
                      <span className="sr-only">
                        {labels.step(i + 1, statusLabel ?? labels[status])}{' '}
                      </span>
                      <bdi>{title}</bdi>
                    </div>
                    {description && (
                      <div
                        className={clsx(
                          'mt-0.5 text-xs @min-[64rem]:mt-0',
                          status === 'failed'
                            ? 'text-red-700 dark:text-red-400'
                            : 'text-(--color-text-secondary)'
                        )}
                      >
                        <bdi>{description}</bdi>
                      </div>
                    )}
                  </div>
                  {action && <div className={ACTION}>{action}</div>}
                </li>
              )
          )}
        </ol>
      )}
    </div>
  );
};
