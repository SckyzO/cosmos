import { clsx } from 'clsx';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { RelativeTime } from '../data/RelativeTime';
import type { DateTimeValue } from '../data/time';
import { directionOf } from '../hooks/direction';
import { useScrollFade } from '../hooks/useScrollFade';
import { useLabels } from '../labels/labelsContext';
import { FloatingPanel } from '../ui/FloatingPanel';
import { formatLatency } from './health';
import { HEALTH_MATRIX_LABELS, HEALTH_STATUS_LABELS, type HealthMatrixLabels } from './labels';
import { rowsNeedingAttention } from './matrixAttention';
import { StaleBadge } from './StaleBadge';
import { StatusBadge } from './StatusBadge';
import { STATUS_DOT, type HealthStatus } from './types';

/** What one cell of the matrix says: the status of a service in an environment, a node, a region. */
export type HealthMatrixCell = {
  /** The mark of the cell, and the word said with it. */
  status: HealthStatus;
  /** Why the status is what it is, shown in the cell's popover. */
  message?: string;
  /** Milliseconds. */
  latency?: number;
  /** When the cell was last checked. */
  checkedAt?: Date | number | string;
  /** More for the popover: a link to the checks, an owner, a runbook. */
  detail?: ReactNode;
};

/** A column: an environment, a node, a region. */
export type HealthMatrixColumn = {
  /** Unique among the columns: the key of its cells in each row. */
  id: string;
  /** The header of the column, and the end of the name of its cells. */
  label: string;
};

/** A row: a service. A column with no entry in `cells` is a service that does not run there. */
export type HealthMatrixRow = {
  /** Unique among the rows. */
  id: string;
  /** The name of the row: its first cell, and the start of the name of the others. */
  label: string;
  /** The cells of the row, by column `id`. No entry, or `undefined`: an empty cell. */
  cells: Record<string, HealthMatrixCell | undefined>;
};

/** The marks of the `dots` grid: a shape per status, or a square with a sign. */
export type HealthMatrixMarks = 'shapes' | 'squares';

export type HealthMatrixProps = {
  /** The columns, in the order shown. */
  columns: HealthMatrixColumn[];
  /** The rows, in the order shown. */
  rows: HealthMatrixRow[];
  /**
   * `dots` is the dense variant: one mark per cell, which carries a shape as well as a colour
   * (OK a filled circle, warning a diamond, critical a square, unknown a hollow ring, info a
   * triangle). `pills` writes the status in each cell. Default `dots`.
   */
  variant?: 'dots' | 'pills';
  /**
   * The marks of `dots` and of the legend. `shapes` (default) gives each status a shape of its
   * own. `squares` draws every status as a square: OK plain, and warning, critical, unknown and info
   * with a sign in it (–, !, ?, i), so a status still reads without its colour.
   */
  marks?: HealthMatrixMarks;
  /** Accessible name of the grid. */
  ariaLabel: string;
  /** A visible title, above the grid. */
  title?: ReactNode;
  /**
   * The text of the first header cell, above the row names. Default `labels.rowHeader`, "Service";
   * a cluster says "Rack".
   */
  rowHeader?: ReactNode;
  /**
   * Lists the rows holding a warning or a critical cell in a "Needs attention" strip above the
   * grid, worst first, each with its counts in words. Picking one scrolls its row into view (in
   * the grid's own box when `maxHeight` is set) and moves the focus to its worst cell. The strip
   * scrolls sideways on a phone. Default `false`; no strip when no row has a problem.
   */
  attentionStrip?: boolean;
  /**
   * When the last data came in, for a source that has stopped answering. The header says "Stale
   * · 4 minutes ago", the marks turn grey and each cell is named as stale. The statuses stay
   * those of the last data. Default: fresh.
   */
  stale?: DateTimeValue;
  /** Shows the legend of the shapes. Default: with `dots`, not with `pills`. */
  legend?: boolean;
  /**
   * Height past which the grid scrolls vertically, its column headers staying in view. The grid
   * always scrolls sideways in its own box when the columns do not fit.
   */
  maxHeight?: number | string;
  /** Freezes the "checked" texts of the popovers at this moment. For stories and tests. */
  now?: Date | number;
  /**
   * The texts it writes (the legend, the strip, the names of the cells), over `LabelsProvider`'s
   * `healthMatrix` and the English defaults. The status names are the provider's `healthStatus`.
   */
  labels?: Partial<HealthMatrixLabels>;
  className?: string;
};

// A fifth mark for INFO: the four others are a circle, a diamond, a square and a ring.
const SHAPE: Record<HealthStatus, string> = {
  OK: 'size-3 rounded-full',
  WARN: 'size-[11px] rotate-45',
  CRIT: 'size-3 rounded-[2px]',
  UNKNOWN: 'size-3 rounded-full border-2 border-gray-500 dark:border-gray-400',
  INFO: 'size-3 [clip-path:polygon(50%_0,100%_100%,0_100%)]',
};

// The sign in a square mark, drawn in a 14px box: the mark keeps a meaning without its colour.
const SIGN: Partial<Record<HealthStatus, ReactNode>> = {
  WARN: <path d="M3.5 7h7" />,
  CRIT: (
    <>
      <path d="M7 3.25v4.5" />
      <path d="M7 10.5v.25" />
    </>
  ),
  UNKNOWN: (
    <>
      <path d="M5.1 5.1a2 2 0 1 1 2.7 1.85c-.5.2-.8.6-.8 1.1v.2" />
      <path d="M7 10.5v.25" />
    </>
  ),
  INFO: (
    <>
      <path d="M7 6.5v4" />
      <path d="M7 3.5v.25" />
    </>
  ),
};

// The ink of the sign, 3:1 or more on the fill: dark on amber, and on the light grey of a dark theme.
const SIGN_INK: Record<HealthStatus, string> = {
  OK: '',
  WARN: 'text-gray-900',
  CRIT: 'text-white',
  UNKNOWN: 'text-white dark:text-gray-900',
  INFO: 'text-white',
};

// The mark of a status. Decorative: the text next to it, or the cell's name, says the status.
// Its color is the status, so forced colors leave it alone, the sign in a square included: they
// would paint it in the color of the card.
const Shape = ({ status, marks }: { status: HealthStatus; marks: HealthMatrixMarks }) =>
  marks === 'squares' ? (
    <span
      aria-hidden="true"
      data-mark="square"
      className={clsx(
        'inline-flex size-3.5 shrink-0 items-center justify-center rounded-[2px] forced-color-adjust-none',
        STATUS_DOT[status],
        SIGN_INK[status]
      )}
    >
      {SIGN[status] && (
        <svg
          viewBox="0 0 14 14"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          {SIGN[status]}
        </svg>
      )}
    </span>
  ) : (
    <span
      aria-hidden="true"
      className={clsx(
        'inline-block shrink-0 forced-color-adjust-none',
        SHAPE[status],
        status !== 'UNKNOWN' && STATUS_DOT[status]
      )}
    />
  );

// The legend reads from the good to the bad, as the mockups do.
const LEGEND_ORDER: HealthStatus[] = ['OK', 'WARN', 'CRIT', 'UNKNOWN', 'INFO'];

type Position = { row: number; col: number };

/**
 * HealthMatrix — one status cell per service and per environment, node or region.
 *
 * A `role="grid"` with sticky row and column headers and one tab stop: the arrow keys move
 * between cells, Home and End to the ends of the row. A cell opens its detail in a popover with
 * Enter, Space or a click; Escape closes it and the focus returns to the cell. At a narrow width
 * the grid scrolls in its own box.
 */
export const HealthMatrix = ({
  columns,
  rows,
  variant = 'dots',
  marks = 'shapes',
  ariaLabel,
  title,
  rowHeader,
  attentionStrip = false,
  stale,
  legend,
  maxHeight,
  now,
  labels: ownLabels,
  className,
}: HealthMatrixProps) => {
  const labels = useLabels('healthMatrix', HEALTH_MATRIX_LABELS, ownLabels);
  const names = useLabels('healthStatus', HEALTH_STATUS_LABELS);
  const gridRef = useRef<HTMLTableElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  // The first column is pinned to the start, so only the end edge fades.
  const fade = useScrollFade(scrollerRef, { start: false });
  const triggerRef = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState<Position>({ row: 0, col: 0 });
  const [open, setOpen] = useState<Position | null>(null);
  const showLegend = legend ?? variant === 'dots';
  const isStale = stale !== undefined;
  const attentionId = useId();

  const lastRow = rows.length - 1;
  const lastCol = columns.length - 1;
  const tab: Position = {
    row: Math.min(active.row, Math.max(lastRow, 0)),
    col: Math.min(active.col, Math.max(lastCol, 0)),
  };

  const focusCell = ({ row, col }: Position) => {
    setActive({ row, col });
    gridRef.current
      ?.querySelector<HTMLElement>(`button[data-row="${row}"][data-col="${col}"]`)
      ?.focus();
  };

  // The focus goes to the worst cell of the row: its first critical one, else its first warning.
  const goToRow = (index: number) => {
    const cells = rows[index]!.cells;
    const firstWith = (status: HealthStatus) =>
      columns.findIndex((column) => cells[column.id]?.status === status);
    const crit = firstWith('CRIT');
    const col = crit >= 0 ? crit : firstWith('WARN');
    focusCell({ row: index, col });
    // The focus scrolls too; this settles the row inside the box, under the sticky header.
    gridRef.current
      ?.querySelector<HTMLElement>(`button[data-row="${index}"][data-col="${col}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('button[data-row]');
    if (!cell || event.altKey || event.ctrlKey || event.metaKey) return;
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    // The columns follow the reading direction, so the arrows along them swap in right to left.
    const toEnd = directionOf(gridRef.current) === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const toStart = toEnd === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    const next: Record<string, Position> = {
      [toEnd]: { row, col: Math.min(col + 1, lastCol) },
      [toStart]: { row, col: Math.max(col - 1, 0) },
      ArrowDown: { row: Math.min(row + 1, lastRow), col },
      ArrowUp: { row: Math.max(row - 1, 0), col },
      Home: { row, col: 0 },
      End: { row, col: lastCol },
    };
    const target = next[event.key];
    if (!target) return;
    event.preventDefault();
    focusCell(target);
  };

  const openRow = open ? rows[open.row] : undefined;
  const openCol = open ? columns[open.col] : undefined;
  const openCell = openRow && openCol ? openRow.cells[openCol.id] : undefined;

  const attention = attentionStrip ? rowsNeedingAttention(rows) : [];
  const attentionCrit = attention.reduce((sum, entry) => sum + entry.crit, 0);
  const attentionWarn = attention.reduce((sum, entry) => sum + entry.warn, 0);

  const legendStatuses = LEGEND_ORDER.filter(
    (status) =>
      status !== 'INFO' ||
      rows.some((row) => Object.values(row.cells).some((cell) => cell?.status === 'INFO'))
  );

  return (
    <div
      className={clsx(
        'min-w-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)]',
        className
      )}
    >
      {(title || showLegend || isStale) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--color-border)] px-4 py-3">
          {title && (
            <p className="m-0 text-[0.9375rem] font-semibold text-[var(--color-text-primary)]">
              <bdi>{title}</bdi>
            </p>
          )}
          {isStale && <StaleBadge since={stale} now={now} />}
          {showLegend && (
            <ul
              aria-label={labels.legend}
              className={clsx(
                'm-0 ms-auto flex list-none flex-wrap gap-x-4 gap-y-1 p-0',
                isStale && 'grayscale'
              )}
            >
              {legendStatuses.map((status) => (
                <li
                  key={status}
                  className="flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]"
                >
                  <Shape status={status} marks={marks} />
                  {names[status]}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {attention.length > 0 && (
        <div className="border-b border-[var(--color-border)] px-4 py-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <p
              id={attentionId}
              className="m-0 text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {labels.needsAttention}
            </p>
            <span className="text-sm text-[var(--color-text-secondary)]">
              {[
                labels.attentionRows(attention.length, rows.length),
                attentionCrit > 0 && `${attentionCrit} ${names.CRIT}`,
                attentionWarn > 0 && `${attentionWarn} ${names.WARN}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </div>
          <ul
            aria-labelledby={attentionId}
            className={clsx(
              'm-0 mt-2.5 flex list-none gap-2 overflow-x-auto p-0 sm:flex-wrap sm:overflow-visible',
              isStale && 'grayscale'
            )}
          >
            {attention.map(({ row, index, crit, warn }) => (
              <li key={row.id} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => goToRow(index)}
                  className="focus-visible:focus-indicator h-ctrl-40 inline-flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-panel)] px-3 text-sm whitespace-nowrap text-[var(--color-text-primary)] hover:bg-gray-50 focus-visible:ring-inset dark:hover:bg-gray-800"
                >
                  <bdi className="font-mono font-semibold">{row.label}</bdi>
                  <span className="sr-only">: </span>
                  {crit > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <Shape status="CRIT" marks={marks} />
                      {crit} {names.CRIT}
                    </span>
                  )}
                  {crit > 0 && warn > 0 && <span className="sr-only">, </span>}
                  {warn > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <Shape status="WARN" marks={marks} />
                      {warn} {names.WARN}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div
        ref={scrollerRef}
        className={clsx(
          'scroll-ps-28 scroll-pt-12 overflow-auto sm:scroll-ps-40',
          isStale && 'grayscale'
        )}
        style={{ maxHeight, ...fade }}
      >
        <table
          ref={gridRef}
          role="grid"
          aria-label={ariaLabel}
          onKeyDown={onKeyDown}
          className="border-separate border-spacing-0 text-sm"
        >
          <thead>
            <tr>
              <th
                scope="col"
                className="py-row-10 inset-s-0 sticky top-0 z-20 min-w-28 border-e border-b border-[var(--color-border)] bg-gray-50 px-4 text-start text-sm font-semibold text-[var(--color-text-primary)] sm:min-w-40 dark:bg-gray-800"
              >
                <bdi>{rowHeader ?? labels.rowHeader}</bdi>
              </th>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className="py-row-10 sticky top-0 z-10 border-b border-[var(--color-border)] bg-gray-50 px-2 font-mono text-xs font-medium whitespace-nowrap text-[var(--color-text-secondary)] dark:bg-gray-800"
                >
                  <bdi>{column.label}</bdi>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row.id}>
                <th
                  scope="row"
                  className="inset-s-0 sticky z-10 border-e border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] px-4 text-start text-sm font-semibold whitespace-nowrap text-[var(--color-text-primary)]"
                >
                  <bdi>{row.label}</bdi>
                </th>
                {columns.map((column, c) => {
                  const cell = row.cells[column.id];
                  const isOpen = open?.row === r && open.col === c;
                  return (
                    <td
                      key={column.id}
                      role="gridcell"
                      className="border-b border-[var(--color-border)] p-0 text-center"
                    >
                      <button
                        type="button"
                        data-row={r}
                        data-col={c}
                        tabIndex={tab.row === r && tab.col === c ? 0 : -1}
                        aria-label={labels.cell(
                          row.label,
                          column.label,
                          cell ? names[cell.status] : null,
                          isStale
                        )}
                        aria-haspopup={cell ? 'dialog' : undefined}
                        aria-expanded={cell ? isOpen : undefined}
                        onFocus={() => setActive({ row: r, col: c })}
                        onClick={(event) => {
                          if (!cell) return;
                          triggerRef.current = event.currentTarget;
                          setOpen(isOpen ? null : { row: r, col: c });
                        }}
                        className={clsx(
                          'focus-visible:focus-indicator h-ctrl-40 inline-flex items-center justify-center rounded-md focus-visible:ring-inset',
                          variant === 'dots' ? 'w-14' : 'min-w-16 px-1.5',
                          cell && 'cursor-pointer'
                        )}
                      >
                        {!cell ? (
                          <span aria-hidden="true" className="text-[var(--color-text-muted)]">
                            —
                          </span>
                        ) : variant === 'dots' ? (
                          <Shape status={cell.status} marks={marks} />
                        ) : (
                          <StatusBadge status={cell.status} size="sm" label={names[cell.status]} />
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FloatingPanel
        open={open !== null && openCell !== undefined}
        onClose={() => setOpen(null)}
        triggerRef={triggerRef}
        placement={{ side: 'bottom', align: 'center', offset: 6 }}
        role="dialog"
        aria-label={
          openRow && openCol ? labels.cellDetail(openRow.label, openCol.label) : undefined
        }
        tabIndex={-1}
        className="w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-3.5 text-sm shadow-xl outline-none"
      >
        {openRow && openCol && openCell && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <b className="font-semibold text-[var(--color-text-primary)]">
                <bdi>{openRow.label}</bdi>
              </b>
              <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                <bdi>{openCol.label}</bdi>
              </span>
              <StatusBadge
                status={openCell.status}
                size="sm"
                label={names[openCell.status]}
                className="ms-auto"
              />
            </div>
            {openCell.message && (
              <p className="m-0 mt-2 break-words text-[var(--color-text-primary)]">
                <bdi>{openCell.message}</bdi>
              </p>
            )}
            {(openCell.checkedAt !== undefined || openCell.latency !== undefined) && (
              <p className="m-0 mt-1 text-xs text-[var(--color-text-secondary)]">
                <bdi>
                  {openCell.checkedAt !== undefined &&
                    labels.checked(<RelativeTime value={openCell.checkedAt} now={now} />)}
                  {openCell.checkedAt !== undefined && openCell.latency !== undefined && ' · '}
                  {openCell.latency !== undefined && formatLatency(openCell.latency)}
                </bdi>
              </p>
            )}
            {openCell.detail && <div className="mt-2.5">{openCell.detail}</div>}
          </>
        )}
      </FloatingPanel>
    </div>
  );
};
