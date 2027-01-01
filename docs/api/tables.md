# Tables: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Tables group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## ActiveFiltersBar

Chips row showing current column filters with per-chip
dismiss + a "Clear all" action. Renders nothing when there are no filters.

The filters in force over a list, each with a button that removes it.

```tsx
import { useState } from 'react';
import { ActiveFiltersBar } from '@sckyzo/cosmos-react';

export function HostFilters() {
  const [filters, setFilters] = useState([
    { key: 'site', label: 'Site', value: 'Paris, Lyon' },
    { key: 'status', label: 'Status', value: 'Down' },
  ]);
  return (
    <ActiveFiltersBar
      filters={filters}
      onClearOne={(key) => setFilters(filters.filter((filter) => filter.key !== key))}
      onClearAll={() => setFilters([])}
    />
  );
}
```

[Tables/ActiveFiltersBar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-activefiltersbar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filters` | `ActiveFilter[]` | **required** | The filters that are set, one chip each. With none, the bar draws nothing. |
| `onClearOne` | `(key: string) => void` | **required** | Called with the `key` of the filter whose chip is dismissed. |
| `onClearAll` | `() => void` | **required** | Called by "Clear all". |
| `labels` | `Partial<ActiveFiltersBarLabels>` | – | The texts it writes, over `LabelsProvider`'s `activeFiltersBar` and the English defaults. |
| `className` | `string` | – | Classes added to the bar. |

Types: [`ActiveFilter`](#activefilter-type), [`ActiveFiltersBarLabels`](#activefiltersbarlabels-type).

### ActiveFilter (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | **required** | Identifies the filter: `onClearOne` gets it. |
| `label` | `string` | **required** | The name of the filter, before its value ("Status"). |
| `value` | `string` | **required** | Comma-joined preview of selected values. |

### ActiveFiltersBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Active filters:'` | The line before the chips. Default `Active filters:`. |
| `clearOne` | `(column: string) => string` | `Clear Status filter` | Name of a chip's remove button, given the column it filters. Default `Clear Status filter`. |
| `clearAll` | `string` | `'Clear all'` | The button that clears every filter. Default `Clear all`. |

## ColumnFilterDropdown

The body of a column's filter popover: multi-select
checkboxes, an optional search input that narrows them, and a Clear button.
It doesn't position itself: `ColumnHeader` floats it under the header in a
portal, and rendered on its own it sits in the flow.

The checkboxes of a filter, in the flow of the page. `ColumnHeader` and `DataTable` open it under a header for you.

```tsx
import { useState } from 'react';
import { ColumnFilterDropdown } from '@sckyzo/cosmos-react';

export function SiteFilter() {
  const [sites, setSites] = useState(new Set(['Paris']));
  return (
    <ColumnFilterDropdown
      values={['Lyon', 'Nantes', 'Paris']}
      selected={sites}
      searchable
      onToggle={(site) => {
        const next = new Set(sites);
        if (!next.delete(site)) next.add(site);
        setSites(next);
      }}
      onClear={() => setSites(new Set())}
    />
  );
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `values` | `string[]` | **required** | The values offered, one checkbox each, in this order. |
| `selected` | `Set<string>` | **required** | The values checked. The app holds them. |
| `searchable` | `boolean` | `true` | A search field above the list, which narrows it to the values that contain the text. It takes the focus. |
| `onToggle` | `(value: string) => void` | **required** | Called with the value to check or uncheck. |
| `onClear` | `() => void` | **required** | Called by the button that unchecks every value. It is there once one is checked. |
| `labels` | `Partial<ColumnFilterDropdownLabels>` | – | The texts it writes, over `LabelsProvider`'s `columnFilterDropdown` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ColumnFilterDropdownLabels`](#columnfilterdropdownlabels-type).

### ColumnFilterDropdownLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `searchPlaceholder` | `string` | `'Search…'` | Placeholder of the field that narrows the values. Default `Search…`. |
| `noResults` | `string` | `'No results'` | The line shown when no value matches the search. Default `No results`. |
| `clear` | `(count: number) => string` | `Clear (2 selected)` | The button that unchecks every value, given how many are checked. Default `Clear (2 selected)`. |

## ColumnHeader

The header of a column that sorts and filters, in a table of your own. `DataTable` has it built in: set `sortable` and `filterable` on a column instead.

```tsx
import { useState } from 'react';
import { ColumnHeader } from '@sckyzo/cosmos-react';

const HOSTS = [
  { name: 'node-a01', site: 'Paris' },
  { name: 'node-b01', site: 'Lyon' },
];

export function HostsBySite() {
  const [direction, setDirection] = useState<'asc' | 'desc'>('asc');
  const [sites, setSites] = useState(new Set<string>());
  const rows = HOSTS.filter(({ site }) => sites.size === 0 || sites.has(site)).sort(
    (a, b) => a.site.localeCompare(b.site) * (direction === 'asc' ? 1 : -1)
  );
  const toggle = (site: string) =>
    setSites((current) => {
      const next = new Set(current);
      if (!next.delete(site)) next.add(site);
      return next;
    });
  return (
    <table aria-label="Hosts by site">
      <thead>
        <tr>
          <ColumnHeader label="Host" />
          <ColumnHeader
            label="Site"
            sortable
            sortDir={direction}
            onSortToggle={() => setDirection(direction === 'asc' ? 'desc' : 'asc')}
            filterable
            filterValues={['Lyon', 'Paris']}
            filterSelected={sites}
            onFilterToggle={toggle}
            onFilterClear={() => setSites(new Set())}
          />
        </tr>
      </thead>
      <tbody>
        {rows.map(({ name, site }) => (
          <tr key={name}>
            <td>{name}</td>
            <td>{site}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | **required** | The text of the header. The filter button is named after it when it is a string. |
| `align` | `'start'`, `'end'`, `'center'` | `'start'` | Alignment of the header: give it the one of the cells under it. |
| `sortable` | `boolean` | – | Makes the label a button that calls `onSortToggle`, with the arrow of `sortDir`. |
| `filterable` | `boolean` | – | Adds the filter button, once `filterValues` has a value. |
| `sortDir` | `'asc'`, `'desc'`, `null` | `null` | Current sort direction for this column, or null if not active. |
| `onSortToggle` | `() => void` | – | Called when the label of a `sortable` column is pressed. The app sorts, and gives the new `sortDir`. |
| `filterValues` | `string[]` | `[]` | Filter popover state — values, selected set, callbacks. |
| `filterSelected` | `Set<string>` | – | The values checked, whose count is written next to the filter icon. None when omitted. |
| `onFilterToggle` | `(v: string) => void` | – | Called with the value to check or uncheck. The filter does not open without it and `onFilterClear`. |
| `onFilterClear` | `() => void` | – | Called by the button that unchecks every value. |
| `density` | `'compact'`, `'default'`, `'comfortable'` | – | Cell padding, matching the `density` of the table it heads. Default: the page's. |
| `labels` | `Partial<ColumnHeaderLabels>` | – | The texts it writes, over `LabelsProvider`'s `columnHeader` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `style` | `CSSProperties` | – | Inline style of the header cell (a pinned column's offset). |
| `role` | `'columnheader'` | – | Writes the role out, for a table whose `display` is not a table's (it can lose its roles). |

Types: [`ColumnHeaderLabels`](#columnheaderlabels-type).

### ColumnHeaderLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filter` | `(column: string) => string` | `Filter Status` | Name of a column's filter button, given the column's header. Default `Filter Status`. |
| `filterColumn` | `string` | `'Filter column'` | The same when the header is not text. Default `Filter column`. |
| `filterSelected` | `(name: string, count: number) => string` | `Filter Status, 2 selected` | The same once values are checked, given the name above and how many. Default `Filter Status, 2 selected`. |

## DataTable

Opinionated data table with sticky header, per-column sort and
filter, active filter chips bar, pagination, integrated loading / error /
empty states, optional row selection with bulk actions, and an optional
global search bar. Give the container a height (`className="max-h-96"`) to
scroll the rows under the header: while they scroll, the scrolling area takes
the keyboard focus, so the arrow keys scroll it even when no cell holds a
control. Or let the page scroll, and keep the header in view with
`stickyHeader="page"`.

A table with its columns, a search field, a sort the app controls, a filter in a header and a click on the rows. Below 640px each row becomes a card.

```tsx
import { useState } from 'react';
import { Badge, DataTable, type ColumnDef, type DataTableSort } from '@sckyzo/cosmos-react';

type Host = { id: string; name: string; site: string; status: 'up' | 'down'; load: number };

const HOSTS: Host[] = [
  { id: 'h1', name: 'node-a01', site: 'Paris', status: 'up', load: 42 },
  { id: 'h2', name: 'node-a02', site: 'Paris', status: 'down', load: 0 },
  { id: 'h3', name: 'node-b01', site: 'Lyon', status: 'up', load: 87 },
];

const COLUMNS: ColumnDef<Host>[] = [
  {
    key: 'name',
    label: 'Host',
    render: (host) => host.name,
    sortable: true,
    sortValue: (host) => host.name,
    searchValue: (host) => host.name,
    mobile: 'title',
  },
  {
    key: 'site',
    label: 'Site',
    render: (host) => host.site,
    filterable: true,
    filterValue: (host) => host.site,
  },
  {
    key: 'status',
    label: 'Status',
    render: (host) => (
      <Badge intent={host.status === 'up' ? 'success' : 'danger'}>{host.status}</Badge>
    ),
  },
  {
    key: 'load',
    label: 'Load',
    render: (host) => `${host.load}%`,
    sortable: true,
    sortValue: (host) => host.load,
  },
];

export function HostsTable({ onOpen }: { onOpen?: (host: Host) => void }) {
  const [sort, setSort] = useState<DataTableSort>({ key: 'load', direction: 'desc' });
  const [search, setSearch] = useState('');
  return (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS}
      columns={COLUMNS}
      rowKey={(host) => host.id}
      onRowClick={(host) => onOpen?.(host)}
      sort={sort}
      onSortChange={setSort}
      searchValue={search}
      onSearchChange={setSearch}
      mobileLayout="cards"
      emptyTitle="No host matches"
    />
  );
}
```

An Export button that downloads the rows as a CSV file: the ones the search and the filters keep, or the selected ones. `exportValue` gives the value of a cell that shows something else. To build the file on a server, use `onExport`.

```tsx
import { Badge, DataTable, type ColumnDef } from '@sckyzo/cosmos-react';

type Job = { id: number; name: string; state: 'done' | 'failed'; seconds: number };

const JOBS: Job[] = [
  { id: 4821, name: 'train-gpt', state: 'done', seconds: 5400 },
  { id: 4822, name: 'render-04', state: 'failed', seconds: 120 },
];

const COLUMNS: ColumnDef<Job>[] = [
  { key: 'name', label: 'Job', render: (job) => job.name, searchValue: (job) => job.name },
  {
    key: 'state',
    label: 'State',
    render: (job) => (
      <Badge intent={job.state === 'done' ? 'success' : 'danger'}>{job.state}</Badge>
    ),
    exportValue: (job) => job.state,
  },
  {
    key: 'seconds',
    label: 'Duration',
    align: 'end',
    render: (job) => `${Math.round(job.seconds / 60)} min`,
    exportValue: (job) => job.seconds,
  },
];

export const JobsToExport = () => (
  <DataTable
    aria-label="Jobs"
    rows={JOBS}
    columns={COLUMNS}
    rowKey={(job) => job.id}
    defaultSearchValue=""
    selectable
    exportable
    exportFileName="jobs.csv"
  />
);
```

The search and the filters kept in the URL, so that a link opens the table as it was. With a router, take `params` and `setParams` from its `useSearchParams`, and drop `history`.

```tsx
import { useState } from 'react';
import { DataTable, type ColumnDef } from '@sckyzo/cosmos-react';

type Host = { id: string; name: string; site: string; state: string };

const HOSTS: Host[] = [
  { id: 'h1', name: 'node-a01', site: 'Paris', state: 'Up' },
  { id: 'h2', name: 'node-a02', site: 'Paris', state: 'Down' },
  { id: 'h3', name: 'node-b01', site: 'Lyon', state: 'Up' },
];

// `filterable` adds a filter to the header; `filterValue` gives the values it offers.
const COLUMNS: ColumnDef<Host>[] = [
  { key: 'name', label: 'Host', render: (host) => host.name, searchValue: (host) => host.name },
  {
    key: 'site',
    label: 'Site',
    render: (host) => host.site,
    filterable: true,
    filterValue: (host) => host.site,
  },
  {
    key: 'state',
    label: 'State',
    render: (host) => host.state,
    filterable: true,
    filterValue: (host) => host.state,
  },
];

const fromUrl = () =>
  new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);

export function HostsWithFilters() {
  const [params, setParams] = useState(fromUrl);

  // A column with no filter is left out.
  const filters = Object.fromEntries(
    ['site', 'state']
      .filter((name) => params.has(name))
      .map((name) => [name, new Set(params.getAll(name))])
  );

  const change = (values: Record<string, string[]>) => {
    const next = new URLSearchParams(params);
    for (const [name, list] of Object.entries(values)) {
      next.delete(name);
      for (const value of list) next.append(name, value);
    }
    setParams(next);
    window.history.replaceState(null, '', `?${next}`);
  };

  return (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS}
      columns={COLUMNS}
      rowKey={(host) => host.id}
      searchValue={params.get('q') ?? ''}
      onSearchChange={(text) => change({ q: text ? [text] : [] })}
      filters={filters}
      onFiltersChange={({ site = [], state = [] }) =>
        change({ site: [...site], state: [...state] })
      }
    />
  );
}
```

A table whose server sorts, searches, filters and pages. With `manual` the table draws `rows` as they come and reports each change; `rowCount` is the total, for the pager.

```tsx
import { useEffect, useState } from 'react';
import { DataTable, type ColumnDef, type DataTableSort } from '@sckyzo/cosmos-react';

type Job = { id: number; name: string; state: string };
type Page = { jobs: Job[]; total: number };

const COLUMNS: ColumnDef<Job>[] = [
  { key: 'name', label: 'Job', render: (job) => job.name, sortable: true },
  {
    key: 'state',
    label: 'State',
    render: (job) => job.state,
    filterable: true,
    // One page does not hold every value: give them.
    filterOptions: ['running', 'done', 'failed'],
  },
];

export function JobsTable() {
  const [query, setQuery] = useState({
    page: 1,
    pageSize: 25,
    search: '',
    sort: null as DataTableSort,
    filters: {} as Record<string, Set<string>>,
  });
  const [data, setData] = useState<Page>({ jobs: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // A change of the search, the sort or a filter goes back to the first page.
  const change = (next: Partial<typeof query>) => {
    setLoading(true);
    setQuery((current) => ({ ...current, page: 1, ...next }));
  };

  useEffect(() => {
    const request = new AbortController();
    const params = new URLSearchParams({
      page: String(query.page),
      pageSize: String(query.pageSize),
      search: query.search,
      sort: query.sort ? `${query.sort.key}:${query.sort.direction}` : '',
      state: [...(query.filters.state ?? [])].join(','),
    });
    fetch(`/api/jobs?${params}`, { signal: request.signal })
      .then((response) => response.json() as Promise<Page>)
      .then((page) => {
        setData(page);
        setError(null);
        setLoading(false);
      })
      .catch(() => {
        if (request.signal.aborted) return;
        setError('The jobs could not be loaded.');
        setLoading(false);
      });
    return () => request.abort();
  }, [query]);

  return (
    <DataTable
      aria-label="Jobs"
      manual
      rows={data.jobs}
      rowCount={data.total}
      columns={COLUMNS}
      rowKey={(job) => job.id}
      loading={loading}
      error={error}
      onRetry={() => change({})}
      page={query.page}
      onPageChange={(page) => change({ page })}
      pageSize={query.pageSize}
      pageSizeOptions={[25, 50, 100]}
      onPageSizeChange={(pageSize) => change({ pageSize })}
      searchValue={query.search}
      onSearchChange={(search) => change({ search })}
      sort={query.sort}
      onSortChange={(sort) => change({ sort })}
      filters={query.filters}
      onFiltersChange={(filters) => change({ filters })}
    />
  );
}
```

[Tables/DataTable in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `T[]` | **required** | The rows, any objects of yours: the columns say what to draw from them. With `manual`, the current page only. |
| `columns` | `ColumnDef<T>[]` | **required** | The columns, in the order they are drawn. |
| `rowKey` | `(row: T) => string \| number` | **required** | The key of a row, unique and stable: the selection, the open rows and the React keys use it. Never the index, which changes with the sort. |
| `onRowClick` | `(row: T) => void` | – | Called when a row is clicked, or when Enter or Space is pressed on it: the row then takes the keyboard focus and a pointer cursor. A click on a control inside the row (the checkbox, the action column, a link or button in a cell) does not call it. With `rowHref`, a click on the row's link calls it too, once the browser follows the link. |
| `rowHref` | `(row: T) => string \| undefined` | – | Makes each row a link to the returned URL (a row that returns `undefined` stays a plain row). The first column holds the link, drawn over the whole row: a click anywhere on it, a middle click, "Open in a new tab" and Enter on the focused link all work as on a link. Keep the first column's content free of buttons and links (they cannot nest in a link), and give the others' as many as you want: they stay clickable above the row. |
| `rowIntent` | `(row: T) => Intent \| undefined` | – | Draws a 4px band in the returned intent's colour on the start side of the row (in its first cell), and of its card on a phone; a row that returns `undefined` has none. The colour only repeats what the row already says: name the reason in a cell ("yours", a severity), since a colour alone is not read aloud and not seen by everyone. |
| `renderRowAction` | `(row: T) => React.ReactNode` | – | Optional end-edge action column (typically a `RowActionButton` or a `RowActionsMenu`). |
| `pageSize` | `number` | `25`\* | Rows per page, when controlled. Without `pageSizeOptions` it is the fixed size. Default 25. |
| `pagination` | `boolean`, `'auto'` | `true` | Whether the table pages its rows and draws the footer with the page info, "Show all" and the step buttons. `true` always draws it (the default). `'auto'` draws it only when there is more than one page, or when `pageSizeOptions` gives it a "Rows per page" select, and brings it back if the rows grow past a page. `false` does not page: every row is drawn, as "Show all" does, and there is no footer, whatever `pageSize` says; `virtualize` applies as it does with "Show all". With `manual` the rows are the host's page, so the footer is what changes: `'auto'` goes by the host's `rowCount`, and `false` leaves the host no way to ask for another page from the table. With `mobileLayout="cards"` below `sm` the cards follow the same value. |
| `loading` | `boolean` | `false` | The table is waiting for rows. With none on screen yet, it keeps the header and shows `loadingRows` placeholder rows in place of the body, so the columns and the page do not jump when the rows arrive. With rows on screen (the next page, a new sort), they stay, dimmed and inert so nothing in them can be clicked meanwhile, under a centred spinner. The table is `aria-busy` either way. The same in both modes. |
| `loadingRows` | `number` | `5` | How many placeholder rows `loading` draws. Default 5. |
| `error` | `string \| null` | `null` | The rows could not be loaded: this message takes the place of the rows, under the header. While `loading` is set, the rows on screen stay instead. Default `null`. |
| `onRetry` | `() => void` | – | Adds a "Try again" button to the `error`, which calls it. |
| `emptyTitle` | `string` | `labels.emptyTitle`\* | Title of the empty state. Default `labels.emptyTitle`, `'No results'`. |
| `emptyDescription` | `string` | – | A line under the title of the empty state. |
| `emptyAction` | `ReactNode` | – | A call to action under the empty state ("Create the first order"). It shows when the table has no data to start with. When a search or filters hide every row it gives way to a "Clear filters" button that clears both, since a call to create would not answer an empty result. With `manual`, where the host holds the rows, an active search or filter counts as the cause. |
| `density` | `'compact'`, `'default'`, `'comfortable'` | – | Row height. Without it (and without `defaultDensity`) the table follows the page's `data-density`. Set, it is a local override of the page: `default` keeps the standard rows, `compact` pads the header and body cells less, `comfortable` more, for rows that carry two lines (a name over an email, an avatar) or need more room. Cell content stays vertically centred. A `density` passed without `onDensityChange` is a controlled value that never moves: applying a saved view then reports its density and keeps this one. A table that follows the page saves `default` in a view. |
| `defaultDensity` | `'compact'`, `'default'`, `'comfortable'` | – | Initial row height, when uncontrolled. Default: the page's `data-density`. |
| `onDensityChange` | `(density: DataTableDensity) => void` | – | Called with the density to move to, in both modes (a saved view sets it). |
| `renderExpandedRow` | `(row: T) => ReactNode` | – | Makes the rows expandable: a first column holds a chevron button per row (`aria-expanded`, `aria-controls` the detail row while it is open, named "Show details for \<row key>"), and the content this returns is drawn in a row below it that spans every column. Opening a row never selects it nor counts as a click on it. Not combined with `virtualize`: the rows of a virtualized table have one fixed height, so nothing expands there (the prop is ignored). With `mobileLayout="cards"` below `sm` the chevron sits on the card's title line and the content opens inside the card, under its fields. |
| `expandedRows` | `Set<string \| number>` | – | The keys (`rowKey`) of the open rows, when controlled. A controlled table shows a toggle once the host passes the new set back through `onExpandedRowsChange`. |
| `defaultExpandedRows` | `Set<string \| number>` | – | The keys of the rows open at first, when uncontrolled. Default: none. |
| `onExpandedRowsChange` | `(expanded: Set<string \| number>) => void` | – | Called with the set of open row keys after a row is toggled, in both modes. |
| `editTrigger` | `'cell'`, `'button'`, `'row'` | `'cell'` | How an editable cell (a column with `edit`) opens its editor. Only one cell, or one row, edits at a time. Not combined with `virtualize` (its fixed-height cells would clip an editor and its error) nor with the cards of `mobileLayout="cards"`: the prop is ignored there.<br>- `'cell'` (default): the cell's content is a button that fills it; a click, Enter or F2 on it opens the editor in place, focused. Enter or blur saves, Escape cancels and puts the focus back on the cell's button.<br>- `'button'`: a pencil button in each editable cell, shown on the hovered or focused row and always on a screen with no hover, opens the editor, which has Save and Cancel buttons too. Keys and blur as in `'cell'`.<br>- `'row'`: an Edit button in the row's action column turns every editable cell of the row into its field, with Cancel and Save in their place. Save (or Enter in a field) calls `onRowEdit` once with the cells that changed; Escape or Cancel drops the changes. |
| `onCellEdit` | `(row: T, columnKey: string, value: string) => void \| PromiseLike<unknown>` | – | Saves one cell, with `editTrigger` `'cell'` or `'button'`: the row, the column `key` and the draft string (parse it yourself). Not called when the draft did not change. Without it those cells are not editable. Return a promise to show the save: the cell is `aria-busy` with a spinner until it settles, then the editor closes. If it rejects (or throws), the editor opens again with the value the user typed, and the error's message shows under the cell, tied to the field by `aria-describedby`. The table never changes `rows`: update them from here. |
| `onRowEdit` | `(row: T, changes: Record<string, string>) => void \| PromiseLike<unknown>` | – | Saves a row, with `editTrigger="row"`: the row and its changes, column `key` → draft string, for the cells that changed only (not called when none did). Without it the Edit button is not shown. Return a promise to show the save: the row's Save button spins and the fields are disabled until it settles. If it rejects (or throws) the fields stay open with what was typed, and the error's message shows in a row under the row. |
| `selectable` | `boolean` | `false` | Show a checkbox column and enable row selection. |
| `selection` | `Set<string \| number>` | – | Controlled selection set (row keys). |
| `defaultSelection` | `Set<string \| number>` | – | The keys of the rows selected at first, when uncontrolled. Default: none. |
| `onSelectionChange` | `(selection: Set<string \| number>) => void` | – | Called with the whole set of selected row keys after a change, in both modes. |
| `bulkActions` | `(selectedRows: T[], hiddenCount: number) => ReactNode` | – | Nodes shown in the selection bar while rows are selected, after `bulkActionItems`. Receives the selected rows. They stay as given at every width: use `bulkActionItems` for actions that fold into a menu when the bar runs out of room.<br>The selection keeps the rows that the search or a filter hides, and `selectedRows` holds them. `hiddenCount` is how many of them are hidden now, to say so before acting on rows out of sight. With `manual` the table hides no row, so it is 0. |
| `bulkActionItems` | `DataTableBulkAction<T>[]` | – | The bulk actions as data, for a bar that adapts: the first is a button and, when the bar is narrower than 1152px, the others fold into an "Actions" menu; with `mobileLayout="cards"` on a phone each is an icon button named by its `label`. While rows are selected the bar holds the count, "Clear" and these actions on the start side, and the search and the toolbar on the end side; the toolbar buttons go icon-only and the search narrows below 1360px, and under 640px the bar wraps to two lines. Shown before the nodes of `bulkActions`, which keeps working. |
| `searchValue` | `string` | – | Controlled search value. When provided, the search input is shown. |
| `defaultSearchValue` | `string` | – | Initial search, when uncontrolled. The search input shows as soon as this, `searchValue` or `onSearchChange` is set: `defaultSearchValue=""` is enough. |
| `onSearchChange` | `(value: string) => void` | – | Called with the text of the search as it is typed, in both modes. It shows the search input. |
| `aria-label` | `string` | – | Names the table ("Recent alerts"). While the rows scroll, the scrolling area is a region with the same name. Without a name (and without `aria-labelledby`) it is still focusable while it scrolls, but it is not a region: a region with no name is no landmark. |
| `aria-labelledby` | `string` | – | Id of the element that names the table, in place of `aria-label`. |
| `labels` | `Partial<DataTableLabels>` | – | The texts the table writes (the search field, the selection bar, the export, columns and views menus, the row expanders and checkboxes, the pager's name, inline editing, the cards on a phone…), over `LabelsProvider`'s `dataTable` and the English defaults. |
| `className` | `string` | – | Classes added to the table's frame. A height (`max-h-96`) makes the rows scroll under the header. |
| `card` | `boolean` | `true` | Whether the table draws its own frame: the border, the rounded corners and the panel background. `false` drops them, for a table that sits in a card of the host's, under the card's header. The cells keep their inset. The card is expected to bring a `--color-bg-panel` background and corners that clip (`overflow-hidden` with a radius), since the header, pinned and selected cells paint opaque colors. Default `true`. |
| `filters` | `Record<string, Set<string>>` | – | Controlled column filters: column `key` → the selected values. Pass this or `defaultFilters`; a filter picked in a column header, a status tab or the active filters bar goes through `onFiltersChange`, and a controlled table shows it once the host passes it back. |
| `defaultFilters` | `Record<string, Set<string>>` | – | Initial column filters, when uncontrolled: column `key` → the selected values. Default: none. |
| `onFiltersChange` | `(filters: Record<string, Set<string>>) => void` | – | Called with the filters of every column after a change, in both modes. |
| `filterTabs` | `DataTableFilterTabsConfig` | – | Underlined tabs at the top of the card ("All", then one per option) that set the filter of one column; "All" clears it. The tabs and the active filters bar stay in sync. The counts come from the host (they may come from a server), the table never computes them. |
| `manual` | `boolean` | `false` | Turns the in-memory search, column filters, sort and pagination off: `rows` is the current page as the host fetched it, drawn in its order, and nothing is filtered, reordered or sliced here. The controls still report every change (`onSearchChange`, `onFiltersChange`, `onSortChange`, `onPageChange`, `onPageSizeChange`), and the host fetches the next page. Pass `rowCount` for the pager, and `filterOptions` on a filterable column (its values cannot be read from one page). The built-in CSV export (`exportable`) holds only the loaded rows here: pass `onExport` to export on the server. Selection works on the loaded rows; "Show all" is not offered. Default `false`. |
| `rowCount` | `number` | – | With `manual`, the total number of rows across every page, for the pager and its "Showing X to Y of Z". Without it the pager counts `rows.length`. Ignored without `manual`. |
| `virtualize` | `boolean` | `false` | Draws only the rows in view and a few around them, for thousands of rows on one page (a large `pageSize`, or "Show all"): the rest are two spacers, so the scroll bar still stands for the whole list. The header stays sticky, `aria-rowcount` and each row's `aria-rowindex` tell assistive technology where the window is, and the row that holds the keyboard focus stays drawn while it is scrolled out of view, so focus and selection survive scrolling.<br>Every row has one fixed height, set by the density (41px `compact`, 49px, or 61px `comfortable`, at the default text size, and growing with the text size setting): content taller than that is clipped, so keep each cell to the one line of text (or a control) it has in a standard row. The rows scroll in the table's own area: give it a height (`className="max-h-96"`), or the window has no end. Table layout only: with `mobileLayout="cards"` below `sm` the cards keep the pagination. Not for expandable rows nor inline editing: both are off with it. On paper only the drawn rows print. Default `false`. |
| `scrollToTopOnChange` | `boolean` | `false` | Takes the rows back to the first one when the page, the page size, "Show all", the sort, the search or a filter changes, whoever changes it, in a table that scrolls in its own height (`className="max-h-96"`). Its place sideways stays. New `rows` alone, as a refresh brings, move nothing. With `stickyHeader="page"` the page goes back to the top of the table, when that has left the view. Default `false`: the table stays where it was scrolled to. |
| `stickyHeader` | `'box'`, `'page'` | `'box'` | What the header stays in view of. `'box'` (the default): the table's own box, when it has a height (`className="max-h-96"`) and its rows scroll in it. `'page'`: the page, or the nearest ancestor that scrolls (the content of a `Shell`), for a table as high as its rows. While the table is on screen the header then stays at the top, under the selection bar when rows are selected, and both leave with the last row. With `mobileLayout="cards"` below `sm` there is no header, and the bar stays alone. A table wider than its box still scrolls sideways, and the header follows, at times one frame late.<br>With `'page'` a height has no effect, so that no row is cut. For a box on a large screen and the page on a small one, change the value with the width. A `Card` and a `SectionCard` around the table let the header stick. Any other ancestor with `overflow: hidden`, `auto` or `scroll` between the table and what scrolls stops it: give it `overflow: clip`. Ignored with `virtualize`, whose rows need the box. |
| `stickyOffset` | `number \| string` | `0` | With `stickyHeader="page"`, how far from the top the header and the selection bar stay: the height of an app bar that covers the top of the page, in px or as a CSS length (`'4rem'`). Default 0, which is right inside a `Shell`: its top bar is outside of what scrolls. |
| `sort` | `DataTableSort` | – | The sort, when controlled: `{ key, direction }` of a column, or `null` for the order of `rows`. A click on a sortable header, the "Sort by" select of the cards and a saved view go through `onSortChange`, and a controlled table shows the new sort once the host passes it back. Works with or without `manual`. |
| `defaultSort` | `DataTableSort` | `null` | The sort when uncontrolled. Default `null`. |
| `onSortChange` | `(sort: DataTableSort) => void` | – | Called with the sort to move to, in both modes. The table then goes back to the first page. |
| `page` | `number` | – | The current page, 1-indexed like `Pagination`, when controlled. Works with or without `manual`. A change of the search, the filters, the sort or the page size goes back to page 1, whoever makes it: the table's own controls, or the host through `searchValue`, `filters`, `sort` or `pageSize`. `filters` and `sort` compare by content, so new objects of the same content change nothing. The table reports the move through `onPageChange(1)`, in both modes (not when it is on page 1 already, not on the first render, and not when the host moved `page` in the same update). A host that keeps its own `page` sees it held to the last page there is, never an empty one. With `manual`, fetch from one `{ search, page }` state in one place: a search change then comes with `onPageChange(1)`, and two fetches are one too many. |
| `defaultPage` | `number` | `1` | The page when uncontrolled, 1-indexed. Default `1`. |
| `onPageChange` | `(page: number) => void` | – | Called with the page to go to, in both modes. |
| `defaultPageSize` | `number` | `25` | Rows per page when uncontrolled. Default 25. |
| `onPageSizeChange` | `(size: number) => void` | – | Called with the size to move to, in both modes; the table goes back to the first page. |
| `pageSizeOptions` | `number[]` | – | The sizes a "Rows per page" select offers in the footer, before "Show all" and the pager. The select is shown only when this is set. A `pageSize` passed without `onPageSizeChange` is a controlled value that never moves: the select then reports the pick and keeps the size. |
| `showAll` | `boolean` | – | Whether "Show all" is on, when controlled: every row on one page. No effect with `manual`, where the host holds the rows and "Show all" is not offered. `pagination={false}` draws every row whatever it says. |
| `defaultShowAll` | `boolean` | `false` | Whether "Show all" is on at first, when uncontrolled. Default `false`. |
| `onShowAllChange` | `(showAll: boolean) => void` | – | Called with the state to move to, from the "Show all" / "Show paginated" button and from a saved view that changes it. Never with `manual`. |
| `columnsMenu` | `boolean` | `false` | Shows a "Columns" button at the end of the toolbar, with a checkbox per column. The toolbar then shows even without a search field. Default `false`. |
| `columnVisibility` | `ColumnVisibility` | – | Controlled visibility: column key → shown. A key that is missing follows the column's `defaultHidden`, and a `hideable: false` column is shown whatever it says. |
| `defaultColumnVisibility` | `ColumnVisibility` | – | Initial visibility, when uncontrolled: column `key` → shown. A key that is missing follows the column's `defaultHidden`. |
| `onColumnVisibilityChange` | `(visibility: ColumnVisibility) => void` | – | Called with the visibility of every column when one is toggled from the menu. |
| `exportable` | `boolean` | `false` | Shows an "Export" button in the toolbar, before the "Columns" one; the toolbar then shows even without a search field. It downloads a CSV of every page of the rows that the search, the filters and the sort keep, in the visible columns and their order (the selection and action columns are not data). While rows are selected it follows the selection: the button says "Export 3" and downloads those rows alone, in the table's sort order. With `manual` it holds the loaded rows only, one page: pass `onExport` to export on the server. A column's header is its `label` when that is a string or a number, else its `mobileLabel` when that is a string, else its `key`; its cells come from `exportValue` (see `ColumnDef`, and `toCsv` for the format). The file is UTF-8 with a byte order mark, so that spreadsheets read accents. Default `false`. |
| `exportFileName` | `string` | `'export.csv'` | Name of the downloaded file. Default `'export.csv'`. |
| `onExport` | `(query: DataTableExportQuery) => void` | – | Makes the Export button call this with what the table shows (search, filters, sort, visible column keys, and the selected keys while rows are selected) and build no file: for a host that exports on the server. |
| `views` | `DataTableView[]` | – | The saved views, when controlled. Passing this or `defaultViews` shows a "Views" button in the toolbar (which then shows even without a search field): its menu applies a view, saves the current state as a new one, renames the active view or deletes it. A view holds the search, filters, sort, visible columns, page size and density as plain JSON; the host keeps it (`onViewsChange`). Applying a view sets each part through the table's own setters, so a controlled part reports its `on*Change` (a part the host does not let move, such as a `pageSize` with no `onPageSizeChange`, stays where it is), and goes back to the first page. |
| `defaultViews` | `DataTableView[]` | – | The saved views at first, when uncontrolled. Default: none. |
| `onViewsChange` | `(views: DataTableView[]) => void` | – | Called with the whole list after a view is saved, renamed or deleted. |
| `activeView` | `string \| null` | – | The `id` of the active view, or `null` for none; when controlled. |
| `defaultActiveView` | `string \| null` | `null` | The `id` of the view active at first, when uncontrolled. Default: none. |
| `onActiveViewChange` | `(id: string \| null) => void` | – | Called with the `id` of the view that became active, or `null` (the active view was deleted). |
| `mobileLayout` | `'scroll'`, `'cards'` | `'scroll'` | What the rows become below `sm` (640px). `scroll` (the default) keeps the table, scrolling sideways. `cards` swaps it for a list of blocks: the selection checkbox, the `mobile: 'title'` column and the row action on the first line, then one label/value pair per remaining column (`mobileLabel`, else the column header; `mobile: 'hidden'` leaves a column out). The toolbar gets a second line with a "Filters" button (when a column is filterable), a "Sort by" select for the sortable columns and the columns button. "Filters" shows how many values are filtered and opens a bottom sheet with each filterable column's filter, "Clear all" and "Show n rows"; it sets the same `filters` as the column headers do, controlled or not. From `sm` up the table is the same either way. |
| `cardsSelectAll` | `boolean` | `false` | With `selectable` and `mobileLayout="cards"`, puts a checkbox named by `labels.selectAll` above the cards, for the one of the table's header that a phone does not show. It has the same three states and selects the same rows: those the search and the filters keep, on every page. Default `false`. |

Also takes `data-*` attributes.

Types: [`ColumnDef`](#columndef-type), [`Intent`](#intent-type), [`DataTableDensity`](#datatabledensity-type), [`DataTableBulkAction`](#datatablebulkaction-type), [`DataTableLabels`](#datatablelabels-type), [`DataTableFilterTabsConfig`](#datatablefiltertabsconfig-type), [`DataTableSort`](#datatablesort-type), [`ColumnVisibility`](#columnvisibility-type), [`DataTableExportQuery`](#datatableexportquery-type), [`DataTableView`](#datatableview-type), [`ColumnEdit`](#columnedit-type), [`DataTableFilterTabOption`](#datatablefiltertaboption-type), [`SortDirection`](#sortdirection-type), [`CellEditor`](#celleditor-type).

### ColumnDef (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | **required** | Stable key — used for sort/filter identity. |
| `label` | `ReactNode` | **required** | The header of the column. |
| `width` | `string` | – | Optional fixed width (CSS value, e.g. `'20%'` or `'180px'`). |
| `minWidth` | `string` | `'8rem'` | The narrowest the column is drawn when `width` is a percentage or unset (a length, `'180px'`, is kept as it is). Default `'8rem'`. The table is never narrower than what its columns need, so on a narrow screen it scrolls sideways instead of squeezing them. Columns without a width split what the others leave in equal parts: each gets at least the largest `minWidth` of them. |
| `align` | `'start'`, `'end'`, `'center'` | – | Text alignment override: `start` (the default), `end` or `center`. `end` is for numbers. |
| `render` | `(row: T) => ReactNode` | **required** | Renders the cell for a row. |
| `sortValue` | `(row: T) => string \| number \| null` | – | Returns the raw sortable value for the row. |
| `filterValue` | `(row: T) => string` | – | Returns the raw filterable string for the row. |
| `searchValue` | `(row: T) => string` | – | Returns the searchable string for the row. Falls back to `filterValue` if absent. |
| `exportValue` | `(row: T) => string \| number \| null` | – | The cell's value in a CSV export (`exportable`, `toCsv`). Without it the export takes `sortValue`, then `searchValue`, then `filterValue`, then an empty cell. `null` is an empty cell too. |
| `sortable` | `boolean` | `false` | The header sorts the rows on a click: ascending, descending, then not at all. Needs `sortValue` (without it the rows keep their order), or `manual`. Default `false`. |
| `filterable` | `boolean` | `false` | Adds a filter to the header, with the values of the column to tick. Needs `filterValue`, or `filterOptions` with `manual`; with no value to offer the filter is not shown. Default `false`. |
| `filterOptions` | `string[]` | – | The values this column's filter dropdown offers, in this order, in place of the distinct `filterValue`s found in `rows` (sorted). Without `manual` they come from every row; with it `rows` is one page, so list the values here or the dropdown offers that page's only. Valid in both modes; a column with it still needs `filterable`. |
| `hideable` | `boolean` | `true` | With `columnsMenu`, whether the column can be hidden from the menu. Default `true`; `false` keeps it shown and its checkbox disabled (the column that names the row). |
| `defaultHidden` | `boolean` | – | Starts hidden, until `columnVisibility` or the menu says otherwise. |
| `mobile` | `'title'`, `'hidden'` | – | With `mobileLayout="cards"`, below `sm`: `'title'` makes the column the heading of the card (the first one of them; the first column when none is marked), `'hidden'` leaves it out of the card. The others become label/value pairs. The table above `sm` ignores it. |
| `pin` | `'start'`, `'end'` | – | Pins the column to the `start` or the `end` of the table while it scrolls sideways, so a row stays identified (a name at the start) or its status and actions stay in reach (at the end). Several columns can sit on each side. List the pinned columns first (`start`) or last (`end`) in `columns`: a pinned column keeps its place in the order. The selection and toggle columns stay first, and pinned with the start columns; the action column is pinned with the end ones. A shadow marks the edge while content scrolls under it. With `rowHref`, the link of the row covers its own column only when that one is pinned, and a click on the rest of the row follows it from a handler (middle click and the context menu work on that column only). The table above `sm` only: the cards of `mobileLayout="cards"` ignore it. |
| `edit` | `ColumnEdit<T>` | – | Makes the cells of the column editable (see `DataTable`'s `editTrigger`, `onCellEdit` and `onRowEdit`): the editor to draw, and the draft it starts from. A cell's content is drawn inside a button with `editTrigger` `'cell'`, so keep it to text and badges, with no link or button of its own. Not in the cards of `mobileLayout="cards"`. |
| `mobileLabel` | `ReactNode` | – | The label of the column's pair in a card, in place of `label` (a short or plain-text one). |

### Intent (type)

The meaning a component carries, as a color: the one vocabulary behind every
`intent` prop. A component may accept a documented subset (a `Button` takes
`brand`, `success`, `warning` and `danger`), but never a synonym: `danger`, not
`error` or `crit`; `warning`, not `warn`.

`variant` is the other axis: it describes structure or emphasis (`solid`,
`outline`, `ghost`), never meaning.

```ts
type Intent = 'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger';
```

### DataTableDensity (type)

```ts
type DataTableDensity = 'compact' | 'default' | 'comfortable';
```

### DataTableBulkAction (type)

A bulk action of `DataTable`'s `bulkActionItems`, shown while rows are selected. The first is a
button; when the bar runs out of room the others fold into an "Actions" menu, and on a phone
(`mobileLayout="cards"`) each one is an icon button named by its `label`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | **required** | Identifies the action among the others. |
| `label` | `string` | **required** | The text of the button or menu item, and the name of its icon-only form. |
| `icon` | `ComponentType<{ className?: string; }>` | – | Drawn before the label. An action with no icon is a text button on a phone too. |
| `intent` | `'neutral'`, `'danger'` | `'neutral'` | `danger` colors a destructive action red. Default `neutral`. |
| `disabled` | `boolean` | `false` | The action shows but cannot be used. Default `false`. |
| `onClick` | `(selectedRows: T[]) => void` | **required** | Called with the selected rows. |

### DataTableLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `emptyTitle` | `string` | `'No results'` | Title of the empty state when the host passes no `emptyTitle`. Default `No results`. |
| `searchPlaceholder` | `string` | `'Search…'` | Placeholder of the search field. Default `Search…`. |
| `search` | `string` | `'Search rows'` | Name of the search field. Default `Search rows`. |
| `clearSearch` | `string` | `'Clear search'` | Name of the button that empties the search field. Default `Clear search`. |
| `clearFilters` | `string` | `'Clear filters'` | The button of the empty state that clears the search and the filters. Default `Clear filters`. |
| `loading` | `string` | `'Loading…'` | Hidden text of the status that announces a load. Default `Loading…`. |
| `detailsHeader` | `string` | `'Details'` | Hidden header of the column that expands the rows. Default `Details`. |
| `actionHeader` | `string` | `'Action'` | Header of the row actions column. Default `Action`. |
| `showDetails` | `(row: string \| number) => string` | `Show details for node-1` | Name of a row's closed expander, given the row's key. Default `Show details for node-1`. |
| `hideDetails` | `(row: string \| number) => string` | `Hide details for node-1` | Name of a row's open expander. Default `Hide details for node-1`. |
| `selectRow` | `(row: string \| number) => string` | `Select row node-1` | Name of a row's checkbox, given the row's key. Default `Select row node-1`. |
| `selectAll` | `string` | `'Select all rows'` | Name of the checkbox of the header. Default `Select all rows`. |
| `selected` | `(count: number) => string` | `3 selected` | The count of the selection bar. Default `3 selected`. |
| `clearSelection` | `string` | `'Clear'` | The button that clears the selection. Default `Clear`. |
| `pagination` | `(name: string) => string` | `Recent alerts pagination` | Name of the pager, given the table's name. Default `Recent alerts pagination`. |
| `export` | `(selected: number) => string` | `Export` | The export button, given how many rows are selected (0: all). Default `Export`, `Export 3`. |
| `rowsPerPage` | `string` | `'Rows per page'` | The "Rows per page" select. Default `Rows per page`. |
| `filterAll` | `string` | `'All'` | The tab that clears a filter in `filterTabs`. Default `All`. |
| `columns` | `string` | `'Columns'` | The columns button and its menu. Default `Columns`. |
| `bulkActions` | `string` | `'Actions'` | The menu of the bulk actions that fold. Default `Actions`. |
| `views` | `string` | `'Views'` | The views button and its menu, with no active view. Default `Views`. |
| `viewModified` | `(name: string) => string` | `Errors (modified)` | The views button for an active view the table moved away from. Default `Errors (modified)`. |
| `noViews` | `string` | `'No saved views'` | The menu line when there is no view. Default `No saved views`. |
| `saveViewAs` | `string` | `'Save as…'` | Menu item that saves the state as a view. Default `Save as…`. |
| `renameView` | `string` | `'Rename…'` | Menu item that renames the active view. Default `Rename…`. |
| `deleteView` | `string` | `'Delete'` | Menu item and button that delete the active view. Default `Delete`. |
| `saveViewTitle` | `string` | `'Save view as'` | Title of the dialog that saves a view. Default `Save view as`. |
| `renameViewTitle` | `string` | `'Rename view'` | Title of the dialog that renames a view. Default `Rename view`. |
| `rename` | `string` | `'Rename'` | Submit button of the rename dialog. Default `Rename`. |
| `deleteViewTitle` | `(name: string) => string` | `Delete "Errors"?` | Title of the confirmation, given the view's name. Default `Delete "Errors"?`. |
| `deleteViewMessage` | `string` | `'The view is removed. The table keeps what it shows now.'` | Text of the confirmation. Default `The view is removed. The table keeps what it shows now.`. |
| `viewName` | `string` | `'View name'` | Name of the field of a view's name. Default `View name`. |
| `viewNameEmpty` | `string` | `'Enter a name.'` | Error under that field when it is empty. Default `Enter a name.`. |
| `viewNameTaken` | `string` | `'A view with this name already exists.'` | Error under that field when another view has the name. Default `A view with this name already exists.`. |
| `filters` | `string` | `'Filters'` | The filters button and the title of its sheet. Default `Filters`. |
| `clearAll` | `string` | `'Clear all'` | The sheet's button that clears every filter. Default `Clear all`. |
| `showRows` | `(count: number) => string` | `Show 12 rows` | The sheet's button that closes it, given how many rows the filters keep. Default `Show 12 rows`. |
| `sortBy` | `string` | `'Sort by'` | Name of the "Sort by" select. Default `Sort by`. |
| `defaultOrder` | `string` | `'Default order'` | The option that leaves the rows as given. Default `Default order`. |
| `sortAscending` | `(column: string) => string` | `Name, ascending` | Option that sorts a column ascending, given its name. Default `Name, ascending`. |
| `sortDescending` | `(column: string) => string` | `Name, descending` | Option that sorts a column descending. Default `Name, descending`. |
| `saving` | `string` | `'Saving'` | Name of the spinner of a cell being saved. Default `Saving`. |
| `editField` | `(column: string, row: string \| number) => string` | `Rack for node-a02` | Name of an editable cell's field, given the column and the row's key. Default `Rack for node-a02`. |
| `editCell` | `(column: string, row: string \| number) => string` | `Edit Rack for node-a02` | Name of a cell's pencil button. Default `Edit Rack for node-a02`. |
| `editCellHint` | `(column: string) => string` | `, edit Rack` | Hidden text after the value of an editable cell, given the column. Default `, edit Rack`. |
| `editKeys` | `string` | `'Enter saves · Esc cancels'` | Hint under a cell's editor. Default `Enter saves · Esc cancels`. |
| `edit` | `string` | `'Edit'` | The Edit button of a row, and its name with the row's key. Default `Edit`, `Edit node-a02`. |
| `editRow` | `(row: string \| number) => string` | `Edit node-a02` | The name of a row's Edit button, from the row's key. Default `Edit node-a02`. |
| `save` | `string` | `'Save'` | The Save button of an editor. Default `Save`. |
| `cancel` | `string` | `'Cancel'` | The Cancel button of an editor, and of the views dialogs. Default `Cancel`. |
| `notSaved` | `string` | `'Not saved'` | The error shown when a save fails with no message. Default `Not saved`. |

### DataTableFilterTabsConfig (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columnKey` | `string` | **required** | `key` of the column the tabs filter. |
| `options` | `DataTableFilterTabOption[]` | **required** | The tabs after "All", in order. |
| `allCount` | `number` | – | Count of the "All" tab. |

### DataTableSort (type)

The column a `DataTable` is sorted by and the direction, or `null` for the order of `rows`.

```ts
type DataTableSort = { key: string; direction: SortDirection } | null;
```

### ColumnVisibility (type)

Column key → shown. A key that is missing takes the column's own default.

```ts
type ColumnVisibility = Record<string, boolean>;
```

### DataTableExportQuery (type)

What `DataTable` hands to `onExport`: the table as the user has set it, not the file.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `search` | `string` | **required** | The search text (empty without a search). |
| `filters` | `Record<string, string[]>` | **required** | Column `key` → the selected filter values. |
| `sort` | `DataTableSort` | **required** | The sort, or `null` for the order of `rows`. |
| `columns` | `string[]` | **required** | The keys of the visible data columns, in the order they are drawn. |
| `selection` | `(string \| number)[]` | – | The `rowKey`s of the selected rows, present only while rows are selected: the export is of those rows alone, whatever the search and the filters keep. |

### DataTableView (type)

A saved view of a `DataTable`: a name and every part of the state a user sets. Plain JSON, so
the host can keep it anywhere (local storage, a server).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Identifies the view; `activeView` holds it. Unique among the views of a table. |
| `name` | `string` | **required** | The name shown in the views menu. |
| `search` | `string` | **required** | The search text. |
| `filters` | `Record<string, string[]>` | **required** | Column `key` → the selected filter values. |
| `sort` | `DataTableSort` | **required** | The sort, or `null` for the order of `rows`. |
| `columnVisibility` | `ColumnVisibility` | **required** | Column `key` → shown. |
| `pageSize` | `number \| 'all'` | **required** | Rows per page; `'all'` is "Show all". |
| `density` | `'compact'`, `'default'`, `'comfortable'` | **required** | The row height. |

### ColumnEdit (type)

The editor of a column (`ColumnDef.edit`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `initialValue` | `(row: T) => string` | **required** | The draft the editor starts from, for a row: usually the plain text of the cell. |
| `render` | `(editor: CellEditor<T>) => ReactNode` | **required** | Draws the editor from the existing form fields: `(e) => <Input {...e.fieldProps} size="sm" value={e.value} onChange={(ev) => e.setValue(ev.target.value)} />`. Enter, Escape and blur are handled by the table around it, not by the field. |

### DataTableFilterTabOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | The column value the tab filters on. |
| `label` | `ReactNode` | **required** | The text of the tab. |
| `count` | `number` | – | Shown in a pill after the label. Given by the host, never computed from the rows. |

### SortDirection (type)

```ts
type SortDirection = 'asc' | 'desc';
```

### CellEditor (type)

What `ColumnEdit.render` gets to draw an editor: the draft and what to do with it. The draft is
a string, what a form field holds: parse it in `onCellEdit` / `onRowEdit`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `row` | `T` | **required** | The row being edited. |
| `value` | `string` | **required** | The draft value: `initialValue(row)` until `setValue` changes it. |
| `setValue` | `(value: string) => void` | **required** | Changes the draft. |
| `commit` | `() => void` | **required** | Saves the draft: what Enter does (and blur, with `editTrigger` `'cell'` and `'button'`). With `editTrigger="row"` it saves the whole row. |
| `cancel` | `() => void` | **required** | Drops the draft and closes the editor: what Escape does. With `'row'`, for the whole row. |
| `saving` | `boolean` | **required** | A save is waiting for its promise (`'row'` only: a cell editor is closed meanwhile). |
| `fieldProps` | `{ 'aria-label': string; 'aria-describedby': string \| undefined; 'aria-invalid': true \| undefined; disabled: boolean \| undefined; className: string; }` | **required** | What the field needs, spread on it: its name (`aria-label`, "Rack for node-a02"), the error tie (`aria-describedby`, `aria-invalid`), `disabled` while saving and a `className` that turns the border red on `aria-invalid`. An `Input`, a `Select` or any field that takes these props accepts the object as it is. |

## RowActionsMenu

The ⋮ button of a table row and the `Menu` it opens: the content of a
`DataTable`'s `renderRowAction` when a row has several actions. The trigger is 32px, which the
action column holds, and a click on it or on the menu is not a click on the row.

Several actions on a row, in a menu at its end.

```tsx
import { Pencil, Trash2 } from 'lucide-react';
import { DataTable, Menu, RowActionsMenu } from '@sckyzo/cosmos-react';

type Member = { id: number; name: string };

const MEMBERS: Member[] = [
  { id: 1, name: 'Ana Ruiz' },
  { id: 2, name: 'Ben Okafor' },
];

export function MembersTable({
  edit,
  remove,
}: {
  edit?: (member: Member) => void;
  remove?: (member: Member) => void;
}) {
  return (
    <DataTable
      aria-label="Members"
      rows={MEMBERS}
      columns={[{ key: 'name', label: 'Name', render: (member) => member.name }]}
      rowKey={(member) => member.id}
      renderRowAction={(member) => (
        <RowActionsMenu aria-label={`Actions for ${member.name}`}>
          <Menu.Item icon={Pencil} onSelect={() => edit?.(member)}>
            Edit
          </Menu.Item>
          <Menu.Item icon={Trash2} intent="danger" onSelect={() => remove?.(member)}>
            Remove
          </Menu.Item>
        </RowActionsMenu>
      )}
    />
  );
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `aria-label` | `string` | `labels.trigger`\* | Name of the trigger. Default `labels.trigger`, `'Row actions'`. Name the row too ("Actions for node-100"): there is one per row. |
| `labels` | `Partial<RowActionsMenuLabels>` | – | The texts it writes, over `LabelsProvider`'s `rowActionsMenu` and the English defaults. |
| `align` | `'start'`, `'end'` | `'end'` | Edge of the trigger the menu lines up with. Default `end`: the column is the table's last. |
| `width` | `string` | `'w-48'` | Tailwind width class of the menu. Default `w-48`. |
| `open` | `boolean` | – | Whether the menu is open, when controlled. |
| `defaultOpen` | `boolean` | – | Whether the menu is open at first, when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `children` | `ReactNode` | **required** | `Menu.Item`s, `Menu.Group`s and `Menu.Separator`s. A destructive one takes `intent="danger"`. |

Types: [`RowActionsMenuLabels`](#rowactionsmenulabels-type).

### RowActionsMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `string` | `'Row actions'` | Name of the ⋮ button when the host passes no `aria-label`. Default `Row actions`. |

## Table

Styled native `<table>` without any logic. The wrapper scrolls
horizontally, so a wide table never overflows the page on small screens.
While it scrolls, the wrapper takes the keyboard focus, so the arrow keys
scroll it even when no cell holds a control. With a `TableCaption` it is also
a region named by that caption: without one it has no name to give, and
stays an unnamed focusable element. Compose with `TableCaption`, `TableHead`,
`TableBody`, `TableFoot`, `TableRow`, `TableHeaderCell` and `TableCell`. For
sorting, filtering or pagination, use `DataTable`.

A short table drawn by hand, with its caption and its total. `TableIdCell`, `TableIdentityCell`, `TableDescriptionCell` and `TableAmountCell` (a gain or a loss) are the content of a `TableCell`. To sort, filter or page the rows, use `DataTable`.

```tsx
import {
  Table,
  TableAmountCell,
  TableBody,
  TableCaption,
  TableCell,
  TableDescriptionCell,
  TableFoot,
  TableHead,
  TableHeaderCell,
  TableIdCell,
  TableIdentityCell,
  TableRow,
} from '@sckyzo/cosmos-react';

const ENTRIES = [
  { id: 'CR-1042', member: 'Ana Ruiz', project: 'Climate', note: 'GPU hours', amount: -1280 },
  { id: 'CR-1043', member: 'Ben Okafor', project: 'Render', note: 'Refund', amount: 340.5 },
];

export const CreditsTable = () => (
  <Table>
    <TableCaption>Credits of January</TableCaption>
    <TableHead>
      <TableRow>
        <TableHeaderCell>Entry</TableHeaderCell>
        <TableHeaderCell>Member</TableHeaderCell>
        <TableHeaderCell>Note</TableHeaderCell>
        <TableHeaderCell numeric>Amount</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {ENTRIES.map(({ id, member, project, note, amount }) => (
        <TableRow key={id}>
          <TableCell>
            <TableIdCell>{id}</TableIdCell>
          </TableCell>
          <TableCell>
            <TableIdentityCell title={member} subtitle={project} />
          </TableCell>
          <TableCell>
            <TableDescriptionCell>{note}</TableDescriptionCell>
          </TableCell>
          <TableCell numeric>
            <TableAmountCell value={amount} currency="EUR" />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
    <TableFoot>
      <TableRow>
        <TableCell colSpan={3}>Total</TableCell>
        <TableCell numeric>
          <TableAmountCell
            value={ENTRIES.reduce((sum, { amount }) => sum + amount, 0)}
            currency="EUR"
          />
        </TableCell>
      </TableRow>
    </TableFoot>
  </Table>
);
```

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `density` | `'compact'`, `'default'`, `'comfortable'` | – | Row height, shared with `DataTable`. Without it the table follows the page's `data-density`. `default` keeps the standard rows whatever the page says, `compact` pads the cells less, `comfortable` more, for rows with two lines of content. |
| `striped` | `boolean` | `false` | Shade every other body row. |
| `stickyHeader` | `boolean` | `false` | Keep the header row visible while the rows scroll. The scroll container is the table's wrapper, so give it a height through `containerClassName` (e.g. `max-h-80`). |
| `stickyFirstColumn` | `boolean` | `false` | Pins the first cell of every row to the start while the table scrolls sideways, so the row stays identified on a narrow screen. The header, body and footer cells keep their own backgrounds; a row's hover or stripe shows on the pinned cell too. |
| `card` | `boolean` | `true` | Whether the table draws its own frame: the border, the rounded corners and the panel background. `false` drops them, for a table that sits in a card of the host's, which is expected to bring a `--color-bg-panel` background and corners that clip. Default `true`. |
| `containerClassName` | `string` | – | Classes for the wrapper that draws the frame and scrolls horizontally. |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<table>`.

## TableAmountCell

A signed amount tinted by its sign: green for a gain, red for a loss, plain
for zero. The sign is written too, so the colour is never the only cue. Put it in a numeric
column (`align="end"`, or `numeric` on `TableCell`). It is an `Amount` with a plus in front of
a gain (`signDisplay="exceptZero"`), so it writes the figure as the rest of the page does.

```tsx
import { TableAmountCell } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | **required** | The amount: a gain above 0, a loss under it. |
| `currency` | `string` | – | ISO 4217 code (`'EUR'`): formats the value as a price. Without it, as a plain number. |
| `locale` | `string` | – | BCP 47 locale of the number. Default: the user's. |
| `format` | `(value: number) => string` | – | Formats the value yourself, in place of `currency` and `locale`. |

## TableBody

A `<tbody>`. Use several to group rows under a header row.

```tsx
import { TableBody } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table) and [`TableSkeletonRows`](#tableskeletonrows).

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |

Also takes the other props of `<tbody>`.

## TableCaption

The table's title, and its accessible name.

```tsx
import { TableCaption } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table).

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |

Also takes the other props of `<caption>`.

## TableCell

A `<td>`, padded to the table's `density`.

```tsx
import { TableCell } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table) and [`TableSkeletonRows`](#tableskeletonrows).

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `'start'`, `'center'`, `'end'` | `'start'`\* | Text alignment. Default `start`, or `end` when `numeric` is set. |
| `numeric` | `boolean` | – | Numbers: aligned to the end, with tabular figures so the digits line up. In a body cell the value stays on one line with its unit: the table scrolls before it wraps. A header may wrap. |
| `className` | `string` | – | |

Also takes the other props of `<td>`.

## TableDescriptionCell

Free text cut after `lines` lines, with the whole text as a tooltip.

```tsx
import { TableDescriptionCell } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `string` | **required** | The text, in full in the tooltip of the cell. |
| `lines` | `1`, `2`, `3` | `1` | How many lines show before the text is cut. Default 1. |
| `className` | `string` | `max-w-sm`\* | Tailwind max-width class. Default `max-w-sm`. |

## TableFoot

The `<tfoot>`, for totals.

```tsx
import { TableFoot } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table).

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |

Also takes the other props of `<tfoot>`.

## TableHead

The `<thead>`, sticky when the table sets `stickyHeader`.

```tsx
import { TableHead } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table) and [`TableSkeletonRows`](#tableskeletonrows).

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |

Also takes the other props of `<thead>`.

## TableHeaderCell

A `<th>`. `scope` defaults to `col` in `TableHead` and to
`row` in `TableBody` and `TableFoot`; pass `colgroup` or `rowgroup` for a
header that spans a group.

```tsx
import { TableHeaderCell } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table) and [`TableSkeletonRows`](#tableskeletonrows).

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `'start'`, `'center'`, `'end'` | `'start'`\* | Text alignment. Default `start`, or `end` when `numeric` is set. |
| `numeric` | `boolean` | – | Numbers: aligned to the end, with tabular figures so the digits line up. In a body cell the value stays on one line with its unit: the table scrolls before it wraps. A header may wrap. |
| `className` | `string` | – | |
| `scope` | `string` | – | |

Also takes the other props of `<th>`.

## TableIdCell

An identifier (an order, a host, a hash) in a monospaced face, truncated.

```tsx
import { TableIdCell } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `string` | **required** | The identifier, in full in the tooltip of the cell. |
| `className` | `string` | – | Tailwind max-width class. |

## TableIdentityCell

A name with its avatar or icon and, under it, a line of detail. The text
is truncated, with the full title as a tooltip, so a long name never widens the column.

```tsx
import { TableIdentityCell } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **required** | The name of the row's subject. Truncated, and the avatar's initials when there is no image. |
| `subtitle` | `ReactNode` | – | A line under the title: an email, a role, a location. Truncated. |
| `src` | `string` | – | Image of the avatar. Without it, and without `icon`, the avatar shows the initials of `title`. |
| `icon` | `ElementType` | – | A `lucide` icon in a box, in place of an avatar: for things that are not people. |
| `className` | `string` | – | Tailwind max-width class: a table that lays its columns out by content needs one to truncate. |

## TableRow

A `<tr>`; body rows highlight on hover.

```tsx
import { TableRow } from '@sckyzo/cosmos-react';
```

Used in the example of [`Table`](#table) and [`TableSkeletonRows`](#tableskeletonrows).

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |

Also takes the other props of `<tr>`.

## TableSkeletonRows

Placeholder rows for a `TableBody` while the data loads, under the header
row the table already has, so the columns do not jump when it arrives. They take the table's
`density`, and are hidden from assistive technology: put `aria-busy` on the `Table`.

The rows of a `Table` while they load: the header stays, and the rows take the place of the ones to come.

```tsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSkeletonRows,
} from '@sckyzo/cosmos-react';

export const JobsTable = ({ jobs }: { jobs?: { id: number; name: string }[] }) => (
  <Table aria-busy={jobs === undefined}>
    <TableHead>
      <TableRow>
        <TableHeaderCell>Job</TableHeaderCell>
        <TableHeaderCell>Name</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {jobs === undefined ? (
        <TableSkeletonRows rows={3} columns={2} />
      ) : (
        jobs.map(({ id, name }) => (
          <TableRow key={id}>
            <TableCell>{id}</TableCell>
            <TableCell>{name}</TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
);
```

[Tables/Table in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `number` | `4` | How many placeholder rows. Default 4. |
| `columns` | `number` | **required** | How many cells in a row: the number of columns of the table. |
| `numericColumns` | `number[]` | `[]` | Indices of the columns that hold numbers (`numeric` cells), whose placeholder sits at the end. |
