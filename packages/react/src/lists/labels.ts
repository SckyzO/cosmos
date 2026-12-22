// The English the list components write, their part of `CosmosLabels` (`englishLabels`).

export type ChecklistLabels = {
  /** Name of the list of the steps left, when the host gives no `aria-label`. Default `Steps`. */
  list: string;
  /** Read before the facts of the steps done. Default `Done:`. */
  done: string;
  /** Read before the title of a step left, from its number and its state. Default `Step 2, next:`. */
  step: (step: number, state: string) => string;
  /** The state of the `active` step. Default `next`. */
  active: string;
  /** The state of a `pending` step. Default `to do`. */
  pending: string;
  /** The state of a `running` step. Default `running`. */
  running: string;
  /** The state of a `failed` step. Default `failed`. */
  failed: string;
};

export type FileTileLabels = {
  /** The badge of a shared file, given `shared`. Default `Shared`. */
  shared: string;
  /** Name of the star button, given the file's name. Default `Star report.pdf`. */
  star: (name: string) => string;
};

export type OutcomeListLabels = {
  /** Name of the list, when the host gives no `aria-label`. Default `Results`. */
  list: string;
  /** The state of a `pending` row. Default `Waiting`. */
  pending: string;
  /** The state of a `running` row. Default `Running`. */
  running: string;
  /** The state of a `done` row. Default `Done`. */
  done: string;
  /** The state of a `failed` row. Default `Failed`. */
  failed: string;
  /** Read before the `detail` of a row, from its state. Default `Failed:`. */
  beforeDetail: (state: string) => string;
};

export type StackedListLabels = {
  /** Name of the select-all checkbox of a selection bar (`StackedList.Header`). Default `Select all`. */
  selectAll: string;
  /**
   * The word a row's checkbox is named with, before the title: `Select Ana Ruiz`. When the box
   * does something else than pick the row, say it (`Mark done:` for a task). Default `Select`.
   */
  select: string;
  /** Read before the title of an unread row. Default `Unread:`. */
  unread: string;
  /** The word a row's star is named with, before the title: `Star Ana Ruiz`. Default `Star`. */
  star: string;
  /** Name of the menu a phone folds the row's actions into. Default `More actions`. */
  moreActions: string;
};

export const CHECKLIST_LABELS: ChecklistLabels = {
  list: 'Steps',
  done: 'Done:',
  step: (step, state) => `Step ${step}, ${state}:`,
  active: 'next',
  pending: 'to do',
  running: 'running',
  failed: 'failed',
};

export const FILE_TILE_LABELS: FileTileLabels = {
  shared: 'Shared',
  star: (name) => `Star ${name}`,
};

export const OUTCOME_LIST_LABELS: OutcomeListLabels = {
  list: 'Results',
  pending: 'Waiting',
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  beforeDetail: (state) => `${state}:`,
};

export const STACKED_LIST_LABELS: StackedListLabels = {
  selectAll: 'Select all',
  select: 'Select',
  unread: 'Unread:',
  star: 'Star',
  moreActions: 'More actions',
};
