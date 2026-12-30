import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { Checkbox } from '../forms/Checkbox';
import { Button } from '../ui/Button';
import { Select } from '../forms/Select';
import { EmptyState } from '../feedback/EmptyState';
import { ErrorState } from '../feedback/ErrorState';
import { Sk } from '../feedback/Skeleton';
import { AppLink } from '../ui/AppLink';
import { CardDetail } from './ExpandedDetail';
import { detailRowId } from './expandedRows';
import { DIMMED, LoadingVeil, UNDIMMED } from './LoadingVeil';
import { useAfterSkeleton } from '../feedback/useAfterSkeleton';
import { RowChevron } from './RowChevron';
import { isRowClick, RAISE_CONTROLS, ROW_LINK } from './rowInteraction';
import { cardIntentClass } from './rowIntent';
import type { Intent } from '../ui/intent';
import {
  mobileLabelOf,
  mobileSortOptions,
  mobileSortValue,
  parseMobileSort,
  splitMobileColumns,
} from './mobileCards';
import type { DataTableLabels } from './labels';
import type { ColumnDef, SortDirection } from './types';

// DataTable's `mobileLayout="cards"` below `sm`: the rows as a list of blocks, and the "Sort by"
// select that replaces the column headers. Internal: not re-exported.
//
// A list, not the table with `display` changed: a `table` whose rows and cells are blocks loses
// its roles unless every one gets an explicit `role`, and a cell's header would still be a column
// header that is no longer there. A `<ul>` of `<li>` reads as "list, 25 items", and each pair is
// a term and its description with the label as real text. DataTable draws this and the table
// together and shows one at a time with `sm:hidden` / `max-sm:hidden` (`display: none` takes the
// other out of the accessibility tree), so there is no media query in JavaScript and no flash.

type DataTableMobileCardsProps<T> = {
  /** The page's rows. */
  rows: T[];
  /** The shown columns. */
  columns: ColumnDef<T>[];
  rowKey: (row: T) => string | number;
  selectable: boolean;
  isSelected: (key: string | number) => boolean;
  onToggleRow: (key: string | number) => void;
  /** The checkbox that selects every row (`cardsSelectAll`), drawn above the cards. */
  selectAll?: ReactNode;
  renderRowAction?: (row: T) => ReactNode;
  /** The detail content of an expandable row; with it a card gets a chevron on its title line. */
  renderExpandedRow?: (row: T) => ReactNode;
  isExpanded: (key: string | number) => boolean;
  onToggleExpanded: (key: string | number) => void;
  /** The table's id, which the detail ids are built from. */
  idBase: string;
  onRowClick?: (row: T) => void;
  rowHref?: (row: T) => string | undefined;
  /** DataTable's `rowIntent`: the band on the start side of the card. */
  rowIntent?: (row: T) => Intent | undefined;
  /** Placeholder cards in place of the rows (nothing to show yet). */
  loading: boolean;
  /** The rows stay, dimmed and inert, under a spinner: a reload with rows on screen. */
  dimmed: boolean;
  loadingRows: number;
  error: string | null;
  onRetry?: () => void;
  emptyTitle: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  labels: DataTableLabels;
  /** Classes of the box around the cards. */
  className?: string;
};

const ROW_DIVIDER = 'divide-y divide-gray-200 dark:divide-gray-800';

export const DataTableMobileCards = <T,>({
  rows,
  columns,
  rowKey,
  selectable,
  isSelected,
  onToggleRow,
  selectAll,
  renderRowAction,
  renderExpandedRow,
  isExpanded,
  onToggleExpanded,
  idBase,
  onRowClick,
  rowHref,
  rowIntent,
  loading,
  dimmed,
  loadingRows,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  labels,
  className,
}: DataTableMobileCardsProps<T>) => {
  const { title, pairs } = splitMobileColumns(columns);
  const arrive = useAfterSkeleton(loading);

  if (loading) {
    return (
      <div className="sm:hidden">
        <span role="status" className="sr-only">
          {labels.loading}
        </span>
        <ul aria-hidden className={ROW_DIVIDER}>
          {Array.from({ length: loadingRows }, (_, i) => (
            <li key={i} className="flex flex-col gap-3 px-[var(--cosmos-table-inset,1rem)] py-4">
              <Sk h="h-5" w="w-40" />
              {pairs.map((col) => (
                <Sk key={col.key} h="h-3" w="w-full" />
              ))}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if ((error && !dimmed) || rows.length === 0) {
    return (
      <div
        onAnimationEnd={arrive.onAnimationEnd}
        className={clsx(
          'flex justify-center px-[var(--cosmos-table-inset,1rem)] sm:hidden',
          arrive.className
        )}
      >
        {error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : (
          <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
        )}
      </div>
    );
  }

  const list = (
    <ul
      role="list"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      inert={dimmed || undefined}
      onAnimationEnd={arrive.onAnimationEnd}
      className={clsx(
        ROW_DIVIDER,
        !dimmed && 'sm:hidden',
        dimmed ? DIMMED : UNDIMMED,
        arrive.className
      )}
    >
      {rows.map((row) => {
        const key = rowKey(row);
        const selected = isSelected(key);
        const href = rowHref?.(row);
        const open = Boolean(renderExpandedRow) && isExpanded(key);
        const detailId = detailRowId(idBase, key);
        // A link is the focusable thing of its card; without one, the card itself is.
        const focusableRow = onRowClick && !href;
        return (
          <li
            key={key}
            // The same handle as the table's row: a host finds whichever of the two is drawn.
            data-row-key={key}
            tabIndex={focusableRow ? 0 : undefined}
            onClick={
              onRowClick
                ? (e) => {
                    if (isRowClick(e)) onRowClick(row);
                  }
                : undefined
            }
            onKeyDown={
              focusableRow
                ? (e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    onRowClick(row);
                  }
                : undefined
            }
            className={clsx(
              'py-row-12 px-[var(--cosmos-table-inset,1rem)]',
              selected
                ? 'bg-brand-50/40 dark:bg-brand-500/5'
                : open && 'bg-gray-50 dark:bg-white/[0.03]',
              (onRowClick || href) && 'cursor-pointer',
              focusableRow && 'focus-visible:focus-indicator focus-visible:ring-inset',
              href &&
                'has-[[data-row-link]:focus-visible]:focus-indicator relative has-[[data-row-link]:focus-visible]:ring-inset',
              cardIntentClass(rowIntent?.(row))
            )}
          >
            <div className="flex items-center gap-3 text-sm">
              {renderExpandedRow && (
                // A 44px target, pulled out to the card's edge so the chevron lines up with the text.
                <Button
                  variant="ghost"
                  size="lg"
                  shape="square"
                  icon={RowChevron}
                  aria-expanded={open}
                  aria-controls={open ? detailId : undefined}
                  aria-label={open ? labels.hideDetails(key) : labels.showDetails(key)}
                  onClick={() => onToggleExpanded(key)}
                  className={clsx('-my-2.5 -ms-3 -me-2 shrink-0', href && 'relative z-[1]')}
                />
              )}
              {selectable && (
                <div className={clsx('flex shrink-0 items-center', href && 'relative z-[1]')}>
                  <Checkbox
                    aria-label={labels.selectRow(key)}
                    checked={selected}
                    onChange={() => onToggleRow(key)}
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                {title &&
                  (href ? (
                    <AppLink href={href} data-row-link className={ROW_LINK}>
                      {title.render(row)}
                    </AppLink>
                  ) : (
                    title.render(row)
                  ))}
              </div>
              {renderRowAction && (
                <div className={clsx('flex shrink-0 items-center', href && 'relative z-[1]')}>
                  {renderRowAction(row)}
                </div>
              )}
            </div>
            {pairs.length > 0 && (
              // The hairline between two pairs is lighter than the divider between two cards, so
              // the boundary of a row stays the strongest line in every theme.
              <dl className="mt-3 text-sm">
                {pairs.map((col) => (
                  <div
                    key={col.key}
                    className="py-row-8 flex items-baseline justify-between gap-4 border-t border-gray-100 first:border-t-0 first:pt-0 last:pb-0 dark:border-gray-800/60"
                  >
                    <dt className="shrink-0 text-[var(--color-text-muted)]">
                      {mobileLabelOf(col)}
                    </dt>
                    <dd className={clsx('min-w-0 text-end', href && RAISE_CONTROLS)}>
                      {col.render(row)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {renderExpandedRow && (
              <CardDetail id={detailId} open={open} render={() => renderExpandedRow(row)} />
            )}
          </li>
        );
      })}
    </ul>
  );

  // One wrapper in both states, so the list stays where it is and its dimming has a before to
  // come from: it waits and fades like the rows of the table.
  return (
    <>
      {selectAll && (
        <div className="py-row-12 flex border-b border-gray-200 px-[var(--cosmos-table-inset,1rem)] sm:hidden dark:border-gray-800 print:hidden">
          {selectAll}
        </div>
      )}
      <div className={clsx(dimmed ? 'relative sm:hidden' : 'contents', className)}>
        {list}
        {dimmed && <LoadingVeil sticky />}
      </div>
    </>
  );
};

type DataTableMobileSortProps<T> = {
  columns: ColumnDef<T>[];
  sortKey: string | null;
  sortDir: SortDirection;
  onSortChange: (key: string | null, dir: SortDirection) => void;
  labels: DataTableLabels;
};

/** The "Sort by" select of the toolbar's second line: one option per sortable column and direction. */
export const DataTableMobileSort = <T,>({
  columns,
  sortKey,
  sortDir,
  onSortChange,
  labels,
}: DataTableMobileSortProps<T>) => (
  <div className="min-w-0 flex-1">
    <Select
      aria-label={labels.sortBy}
      options={mobileSortOptions(columns, labels)}
      value={mobileSortValue(sortKey, sortDir)}
      onChange={(e) => {
        const next = parseMobileSort(e.target.value);
        onSortChange(next.key, next.dir);
      }}
    />
  </div>
);
