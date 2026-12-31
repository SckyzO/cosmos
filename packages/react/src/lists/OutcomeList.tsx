import { clsx } from 'clsx';
import { CircleCheck, CircleDashed, CircleX } from 'lucide-react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import type { StepMarkStatus } from '../navigation/StepMark';
import { Spinner } from '../ui/Spinner';
import { OUTCOME_LIST_LABELS, type OutcomeListLabels } from './labels';

/** Where an item is: not started, being worked on, or how it ended. */
export type OutcomeStatus = Exclude<StepMarkStatus, 'active'>;

export type OutcomeListItem = {
  /** Tells the items apart from one render to the next. */
  id: string;
  /** What the action ran on: a server, a user, a file. */
  name: ReactNode;
  /** Where the item is: its mark, and the word a screen reader hears. */
  status: OutcomeStatus;
  /** The state a screen reader hears, in place of the status's own word: "Skipped" on a `done` row. */
  statusLabel?: string;
  /** What came out of it, why it failed (then in red), or when it starts. */
  detail?: ReactNode;
  /** A control at the end of the row, a Retry on a failed one. Name it after the item: "Retry web-03". */
  action?: ReactNode;
};

export type OutcomeListProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
  /** One row each, in order. With none, nothing is drawn. */
  items: OutcomeListItem[];
  /** The texts it writes, over `LabelsProvider`'s `outcomeList` and the English defaults. */
  labels?: Partial<OutcomeListLabels>;
};

// The rows share the columns of the list (subgrid): the marks line up whatever the names. The width
// is the list's own, not the screen's: it often sits in a dialog.
const LIST =
  'grid grid-cols-[fit-content(70%)_1rem_minmax(0,1fr)_auto] gap-x-2 divide-y divide-(--color-border) @min-[24rem]:grid-cols-[fit-content(40%)_1rem_minmax(0,1fr)_auto]';
// `relative` holds the hidden words of the row: without it a long list stretches what is around the
// box it scrolls in.
const ROW = 'relative col-span-full grid grid-cols-subgrid items-center gap-y-0.5 py-row-6 text-sm';
// A pasted URL breaks rather than widening the page.
const TEXT = 'min-w-0 [overflow-wrap:anywhere]';
const DETAIL =
  'col-span-full row-start-2 @min-[24rem]:col-span-1 @min-[24rem]:col-start-3 @min-[24rem]:row-start-1';

const Mark = ({ status }: { status: OutcomeStatus }) => {
  switch (status) {
    case 'done':
      // green-700, not 600: the ring holds 3:1 on a sand page.
      return <CircleCheck aria-hidden className="size-4 text-green-700 dark:text-green-400" />;
    case 'failed':
      return <CircleX aria-hidden className="size-4 text-red-600 dark:text-red-400" />;
    case 'running':
      return <Spinner size="xs" decorative />;
    case 'pending':
      return <CircleDashed aria-hidden className="size-4 text-gray-500 dark:text-gray-400" />;
  }
};

/**
 * What an action did, one row per item it ran on: the name, a mark (a tick, a cross, a spinner while
 * it runs), what came out of it and a control, such as Retry on a row that failed.
 *
 * The host keeps the state and gives each item its `status`. The list announces nothing as the rows
 * change: write one line in a `role="status"` once all of them ended ("11 of 12 done").
 *
 * For files on their way up, with a size and a progress, use `UploadQueue`; for steps to work
 * through, `Checklist`.
 */
export const OutcomeList = ({
  items,
  labels: ownLabels,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...rest
}: OutcomeListProps) => {
  const labels = useLabels('outcomeList', OUTCOME_LIST_LABELS, ownLabels);
  if (items.length === 0) return null;
  return (
    <div className={clsx('@container', className)} {...rest}>
      <ul
        role="list"
        aria-label={labelledBy ? undefined : (ariaLabel ?? labels.list)}
        aria-labelledby={labelledBy}
        className={LIST}
      >
        {items.map(({ id, name, status, statusLabel = labels[status], detail, action }) => (
          <li key={id} data-status={status} className={ROW}>
            <div className={clsx(TEXT, 'text-(--color-text-primary)')}>
              <bdi>{name}</bdi>
            </div>
            <div className="grid size-4 place-items-center">
              <Mark status={status} />
            </div>
            <div
              className={clsx(
                TEXT,
                DETAIL,
                status === 'failed'
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-(--color-text-secondary)'
              )}
            >
              {detail ? (
                <>
                  <span className="sr-only">{labels.beforeDetail(statusLabel)} </span>
                  <bdi>{detail}</bdi>
                </>
              ) : (
                <span className="sr-only">{statusLabel}</span>
              )}
            </div>
            {action && <div className="col-start-4 row-start-1">{action}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
};
