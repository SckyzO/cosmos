import { clsx } from 'clsx';
import { ChevronDown, ChevronsUpDown, ChevronUp, Filter } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import { FloatingPanel } from '../ui/FloatingPanel';
import { ColumnFilterDropdown } from './ColumnFilterDropdown';
import { HEADER_CELL, HEADER_CELL_PADDING } from './density';
import { COLUMN_HEADER_LABELS, type ColumnHeaderLabels } from './labels';
import type { DataTableDensity, SortDirection } from './types';

export type ColumnHeaderProps = {
  /** The text of the header. The filter button is named after it when it is a string. */
  label: ReactNode;
  /** Alignment of the header: give it the one of the cells under it. */
  align?: 'start' | 'end' | 'center';
  /** Makes the label a button that calls `onSortToggle`, with the arrow of `sortDir`. */
  sortable?: boolean;
  /** Adds the filter button, once `filterValues` has a value. */
  filterable?: boolean;
  /** Current sort direction for this column, or null if not active. */
  sortDir?: SortDirection | null;
  /**
   * Called when the label of a `sortable` column is pressed. The app sorts, and gives the new
   * `sortDir`.
   */
  onSortToggle?: () => void;
  /** Filter popover state — values, selected set, callbacks. */
  filterValues?: string[];
  /** The values checked, whose count is written next to the filter icon. None when omitted. */
  filterSelected?: Set<string>;
  /**
   * Called with the value to check or uncheck. The filter does not open without it and
   * `onFilterClear`.
   */
  onFilterToggle?: (v: string) => void;
  /** Called by the button that unchecks every value. */
  onFilterClear?: () => void;
  /** Cell padding, matching the `density` of the table it heads. Default: the page's. */
  density?: DataTableDensity;
  /** The texts it writes, over `LabelsProvider`'s `columnHeader` and the English defaults. */
  labels?: Partial<ColumnHeaderLabels>;
  className?: string;
  /** Inline style of the header cell (a pinned column's offset). */
  style?: CSSProperties;
  /** Writes the role out, for a table whose `display` is not a table's (it can lose its roles). */
  role?: 'columnheader';
};

const ALIGN_CLASS = {
  start: 'text-start',
  end: 'text-end',
  center: 'text-center',
} as const;

const ARIA_SORT = { asc: 'ascending', desc: 'descending', none: 'none' } as const;

// No filter applied yet: the column still opens, with nothing checked.
const NO_SELECTION: Set<string> = new Set();

export const ColumnHeader = ({
  label,
  align = 'start',
  sortable,
  filterable,
  sortDir = null,
  onSortToggle,
  filterValues = [],
  filterSelected = NO_SELECTION,
  onFilterToggle,
  onFilterClear,
  density,
  labels: ownLabels,
  className,
  style,
  role,
}: ColumnHeaderProps) => {
  const labels = useLabels('columnHeader', COLUMN_HEADER_LABELS, ownLabels);
  const [open, setOpen] = useState(false);
  const filterCount = filterSelected.size;
  // The button shows how many values are checked; its name says so too, with the number as a
  // word of its own (WCAG 2.5.3). A comma, not parentheses: those do not count in a name.
  const filterName = typeof label === 'string' ? labels.filter(label) : labels.filterColumn;
  // The label and the filter button: the dropdown opens under them, aligned to their start.
  const anchorRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLButtonElement>(null);

  return (
    <th
      role={role}
      style={style}
      aria-sort={sortable ? ARIA_SORT[sortDir ?? 'none'] : undefined}
      data-density={density}
      className={clsx(HEADER_CELL, HEADER_CELL_PADDING, ALIGN_CLASS[align], className)}
    >
      <div ref={anchorRef} className="relative inline-flex items-center gap-1.5">
        {sortable ? (
          <button
            type="button"
            onClick={onSortToggle && (() => onSortToggle())}
            className="focus-visible:focus-indicator flex items-center gap-1 rounded-sm uppercase transition-colors hover:text-gray-700 dark:hover:text-gray-200"
          >
            <bdi>{label}</bdi>
            {/* Always drawn, so a column that sorts is recognisable before any sort: muted until
                it is the sorted one. */}
            {sortDir === 'asc' ? (
              <ChevronUp aria-hidden className="h-3 w-3" />
            ) : sortDir === 'desc' ? (
              <ChevronDown aria-hidden className="h-3 w-3" />
            ) : (
              <ChevronsUpDown aria-hidden className="h-3 w-3 text-gray-400 dark:text-gray-500" />
            )}
          </button>
        ) : (
          <span>
            <bdi>{label}</bdi>
          </span>
        )}

        {filterable && filterValues.length > 0 && (
          <>
            <button
              ref={filterRef}
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              aria-label={
                filterCount > 0 ? labels.filterSelected(filterName, filterCount) : filterName
              }
              className={clsx(
                'focus-visible:focus-indicator flex items-center gap-1 rounded-sm p-0.5 transition-colors hover:bg-gray-200 dark:hover:bg-white/10',
                filterCount > 0 && 'text-brand-600 dark:text-brand-400'
              )}
            >
              <Filter className="h-3 w-3" />
              {filterCount > 0 && <span className="text-3xs">{filterCount}</span>}
            </button>
            {onFilterToggle && onFilterClear && (
              <FloatingPanel
                open={open}
                onClose={() => setOpen(false)}
                triggerRef={filterRef}
                anchorRef={anchorRef}
                placement={{ side: 'bottom', align: 'start', offset: 4 }}
                tabIndex={-1}
                className="outline-none"
              >
                <ColumnFilterDropdown
                  values={filterValues}
                  selected={filterSelected}
                  onToggle={onFilterToggle}
                  onClear={onFilterClear}
                />
              </FloatingPanel>
            )}
          </>
        )}
      </div>
    </th>
  );
};
