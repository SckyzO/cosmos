import type { ReactNode } from 'react';
import { Tabs } from '../ui/Tabs';
import type { DataTableLabels } from './labels';

export type DataTableFilterTabOption = {
  /** The column value the tab filters on. */
  value: string;
  /** The text of the tab. */
  label: ReactNode;
  /** Shown in a pill after the label. Given by the host, never computed from the rows. */
  count?: number;
};

export type DataTableFilterTabsConfig = {
  /** `key` of the column the tabs filter. */
  columnKey: string;
  /** The tabs after "All", in order. */
  options: DataTableFilterTabOption[];
  /** Count of the "All" tab. */
  allCount?: number;
};

// Tab values are prefixed so a column value can never collide with the "All" tab.
const ALL = 'all';
const OPTION = 'option:';

/**
 * The status tabs at the top of a DataTable card: "All" plus one tab per option, each setting
 * the filter of one column. The active tab is the one matching the column's current filter;
 * a filter picked in the column header that matches no single tab leaves none active.
 */
export const DataTableFilterTabsStrip = ({
  tabs,
  selected,
  onSelect,
  labels,
}: {
  tabs: DataTableFilterTabsConfig;
  /** The values filtered on `tabs.columnKey` right now. */
  selected: ReadonlySet<string> | undefined;
  /** `undefined` clears the column's filter. */
  onSelect: (value: string | undefined) => void;
  labels: DataTableLabels;
}) => {
  const { options, allCount } = tabs;
  let active = '';
  if (!selected || selected.size === 0) active = ALL;
  else if (selected.size === 1) {
    const [only] = selected;
    if (options.some((o) => o.value === only)) active = OPTION + only;
  }
  return (
    <Tabs
      value={active}
      onChange={(next) => onSelect(next === ALL ? undefined : next.slice(OPTION.length))}
      className="shrink-0"
    >
      <Tabs.List className="px-[var(--cosmos-table-inset,1rem)]">
        <Tabs.Trigger value={ALL} badge={allCount}>
          {labels.filterAll}
        </Tabs.Trigger>
        {options.map((o) => (
          <Tabs.Trigger key={o.value} value={OPTION + o.value} badge={o.count}>
            {o.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs>
  );
};
