import { clsx } from 'clsx';
import { useState } from 'react';
import { useLabels } from '../labels/labelsContext';
import { COLUMN_FILTER_DROPDOWN_LABELS, type ColumnFilterDropdownLabels } from './labels';

export type ColumnFilterDropdownProps = {
  /** The values offered, one checkbox each, in this order. */
  values: string[];
  /** The values checked. The app holds them. */
  selected: Set<string>;
  /**
   * A search field above the list, which narrows it to the values that contain the text. It takes
   * the focus.
   */
  searchable?: boolean;
  /** Called with the value to check or uncheck. */
  onToggle: (value: string) => void;
  /** Called by the button that unchecks every value. It is there once one is checked. */
  onClear: () => void;
  /** The texts it writes, over `LabelsProvider`'s `columnFilterDropdown` and the English defaults. */
  labels?: Partial<ColumnFilterDropdownLabels>;
  className?: string;
};

/**
 * ColumnFilterDropdown — the body of a column's filter popover: multi-select
 * checkboxes, an optional search input that narrows them, and a Clear button.
 * It doesn't position itself: `ColumnHeader` floats it under the header in a
 * portal, and rendered on its own it sits in the flow.
 */
export const ColumnFilterDropdown = ({
  values,
  selected,
  searchable = true,
  onToggle,
  onClear,
  labels: ownLabels,
  className,
}: ColumnFilterDropdownProps) => {
  const labels = useLabels('columnFilterDropdown', COLUMN_FILTER_DROPDOWN_LABELS, ownLabels);
  const [query, setQuery] = useState('');
  const visible = query
    ? values.filter((v) => v.toLowerCase().includes(query.toLowerCase()))
    : values;

  return (
    <div
      className={clsx(
        'min-w-[200px] rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900',
        className
      )}
    >
      {searchable && (
        <div className="border-b border-gray-100 p-2 dark:border-gray-800">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className="focus:field-focus h-ctrl-28 w-full rounded-lg border border-gray-200 px-2.5 text-xs placeholder:text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
          />
        </div>
      )}
      <div className="max-h-52 overflow-y-auto py-1">
        {visible.length === 0 ? (
          <p className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">{labels.noResults}</p>
        ) : (
          visible.map((val) => (
            <label
              key={val}
              className="py-row-6 flex cursor-pointer items-center gap-2.5 px-3 text-xs hover:bg-gray-50 dark:hover:bg-white/5"
            >
              <input
                type="checkbox"
                checked={selected.has(val)}
                onChange={() => onToggle(val)}
                className="accent-brand-500 focus-visible:focus-indicator h-3.5 w-3.5 cursor-pointer rounded-sm"
              />
              <span className="truncate text-gray-700 dark:text-gray-300">{val}</span>
            </label>
          ))
        )}
      </div>
      {selected.size > 0 && (
        <div className="border-t border-gray-100 p-2 dark:border-gray-800">
          <button
            type="button"
            onClick={() => onClear()}
            className="focus-visible:focus-indicator py-row-6 w-full rounded-lg px-2 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
          >
            {labels.clear(selected.size)}
          </button>
        </div>
      )}
    </div>
  );
};
