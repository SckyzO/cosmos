# Tables

Storybook group: Tables. `DataTable` and the table primitives.

## DataTable

Storybook: [DataTable](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable--docs), [Table](https://sckyzo.github.io/cosmos/?path=/docs/tables-table--docs), [Cards on phones](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-cards-on-phones--docs), [Columns menu](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-columns-menu--docs), [Expandable rows and pinned columns](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-expandable-rows-and-pinned-columns--docs), [Export](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-export--docs), [Inline editing](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-inline-editing--docs), [Saved views](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-saved-views--docs), [Selection and filters](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-selection-and-filters--docs), [Server](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-server--docs), [Virtualised](https://sckyzo.github.io/cosmos/?path=/docs/tables-datatable-virtualised--docs).

A column says what to draw (`render`) and what the table reads to sort, filter and search it. Props,
and examples with an export, URL filters and a server: [`DataTable`](../api/tables.md#datatable).

```tsx
import { Badge, DataTable, type ColumnDef } from '@sckyzo/cosmos-react';

type Host = { id: string; name: string; status: 'up' | 'down'; cpu: number };

const columns: ColumnDef<Host>[] = [
  {
    key: 'name',
    label: 'Name',
    render: (host) => host.name,
    sortable: true,
    sortValue: (host) => host.name,
    searchValue: (host) => host.name,
  },
  {
    key: 'status',
    label: 'Status',
    render: (host) => (
      <Badge intent={host.status === 'up' ? 'success' : 'danger'}>{host.status}</Badge>
    ),
    filterable: true,
    filterValue: (host) => host.status,
  },
  {
    key: 'cpu',
    label: 'CPU',
    align: 'end',
    render: (host) => `${host.cpu}%`,
    sortable: true,
    sortValue: (host) => host.cpu,
  },
];

export function Hosts({ hosts, loading }: { hosts: Host[]; loading: boolean }) {
  return (
    <DataTable
      aria-label="Hosts"
      rows={hosts}
      columns={columns}
      rowKey={(host) => host.id}
      loading={loading}
      defaultSearchValue=""
      defaultSort={{ key: 'cpu', direction: 'desc' }}
      defaultPageSize={50}
      selectable
      bulkActionItems={[
        { key: 'restart', label: 'Restart', onClick: (selected) => console.log(selected) },
      ]}
    />
  );
}
```

Each state (sort, page, page size, search, filters, selection, open rows) is the table's
(`defaultSort`) or yours (`sort` with `onSortChange`), one by one.

A row reached with the keyboard stops under the header, never behind it. For a short read-only
table, compose the table primitives instead: `Table`, `TableCaption`, `TableHead`, `TableBody`,
`TableFoot`, `TableRow`, `TableHeaderCell` and `TableCell` render the native elements with the
Cosmos styling and no logic. Props: [`Table`](../api/tables.md#table),
[`TableHeaderCell`](../api/tables.md#tableheadercell), [`TableCell`](../api/tables.md#tablecell).

```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@sckyzo/cosmos-react';

<Table striped>
  <TableCaption>Nodes</TableCaption>
  <TableHead>
    <TableRow>
      <TableHeaderCell>Name</TableHeaderCell>
      <TableHeaderCell numeric>CPU</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell>node-101</TableCell>
      <TableCell numeric>42%</TableCell>
    </TableRow>
  </TableBody>
</Table>;
```

`DataTable` shows a muted two-way icon on every sortable column, and keeps the width of its
selection and action columns while it loads, is empty or fails. `RowActionsMenu` is the ⋮ button and
menu of a row, for `renderRowAction` (props: [`RowActionsMenu`](../api/tables.md#rowactionsmenu)). A
table wider than its box scrolls sideways, and the edge that has more content fades.
`TableIdentityCell`, `TableIdCell`, `TableDescriptionCell` and `TableAmountCell` are the cells
tables keep rebuilding.

Each row and each card carries its `rowKey` as `data-row-key`, the handle to find the row of a
key, to focus it or scroll to it. With `mobileLayout="cards"` the table and the cards are both
in the page, one hidden, so take the one that shows (`checkVisibility()`). A row on another page,
or outside the window of a virtualized table, is not in the page.

`ColumnHeader`, `ColumnFilterDropdown`, `ActiveFiltersBar` and `RowActionsMenu` have a `labels` key
of their own, read from `LabelsProvider` when `DataTable` draws them (see
[Translating](../guides/translating.md)).

When sizing columns, give the short ones a `width` and the one that needs room takes the rest.

In the selection bar, the actions go under the count when they don't fit beside it. The bar of the
count and the actions is tinted, fades in and slides 4px in 120 ms when the first row is ticked, and
out in 80 ms over the search row when the last one is cleared; while it leaves it is inert and still
reads what it read.

An expanded row's detail unfolds in 200 ms, in its row or its card, while the content fades in and
slides 4px and the chevron (the same icon, turned a quarter) follows; closing plays the same
backwards, then the detail is removed. It is inert and out of the accessibility tree from the moment
it starts to close, and `renderExpandedRow` is only called for the rows that are open. A row open
from the first render is simply there.

A pinned cell (`pin` on a column) sticks after the widths of the pinned columns before it, measured,
so percentage widths, a resize and the text size keep it right. The scroll fade leaves a pinned side
alone. `pin` replaces `DataTable`'s `stickyFirstColumn` (removed): put `pin: 'start'` on the first
column.

```tsx
import { DataTable, StatusBadge } from '@sckyzo/cosmos-react';

<DataTable
  rows={hosts}
  rowKey={(r) => r.host}
  selectable
  renderExpandedRow={(r) => <HostDetail host={r} />}
  columns={[
    { key: 'host', label: 'Host', pin: 'start', render: (r) => r.host },
    { key: 'rack', label: 'Rack', render: (r) => r.rack },
    // …
    {
      key: 'status',
      label: 'Status',
      pin: 'end',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ]}
/>;
```

Inline editing: `edit` on a column draws an existing form field, and `editTrigger` picks how an
editable cell opens, one per table. With `'button'` the pencil is named after its cell ("Edit Rack
for node-a02"). With `'row'`, the row is `aria-busy` while the promise of `onRowEdit` is pending.
Nothing opens while a save is pending.

```tsx
import { DataTable, Input } from '@sckyzo/cosmos-react';

<DataTable
  rows={hosts}
  rowKey={(r) => r.host}
  editTrigger="cell"
  onCellEdit={async (row, key, value) => {
    await api.patchHost(row.host, { [key]: value }); // a rejection shows under the cell
    setHosts((all) => all.map((h) => (h.host === row.host ? { ...h, [key]: value } : h)));
  }}
  columns={[
    { key: 'host', label: 'Host', render: (r) => r.host },
    {
      key: 'rack',
      label: 'Rack',
      render: (r) => r.rack,
      edit: {
        initialValue: (r) => r.rack,
        render: (e) => (
          <Input
            {...e.fieldProps}
            size="sm"
            value={e.value}
            onChange={(ev) => e.setValue(ev.target.value)}
          />
        ),
      },
    },
  ]}
/>;
```

The CSV of `exportable` follows RFC 4180: a field is quoted when it holds `"`, `,` or a line break,
and records end with CRLF. A header or string value that starts with `=`, `+`, `-`, `@`, a tab or a
carriage return gets a `'` prefix so a spreadsheet never runs it as a formula; a `number` is left
alone. `toCsv(rows, columns)` gives the same text, without the byte order mark, for an export
outside a table (prepend U+FEFF for a file meant for spreadsheets).

On paper a `DataTable` drops its toolbar, bulk-action bar, filter tabs, pager
and the selection and action columns, prints every row of the page instead of
scrolling, repeats the header on each page and keeps a row on one page. There is
no Print button: use the browser's. The theme is not switched, so a dark theme
prints its own colors: pick a light one for print (or `@media print` in your CSS).

Saved views: `views` (or `defaultViews`) shows a Views button in the toolbar. The menu deletes a
view after a confirmation; a name must be filled and not used by another view. The button shows the
active view's name, with "(modified)" once the table no longer matches it. The `DataTableView`,
`DataTableSort` and `DataTableExportQuery` types are exported.

```tsx
import { useState } from 'react';
import { DataTable, type DataTableView } from '@sckyzo/cosmos-react';

const [views, setViews] = useState<DataTableView[]>(() => load());
<DataTable
  rows={rows}
  columns={columns}
  rowKey={(r) => r.id}
  views={views}
  onViewsChange={(next) => {
    setViews(next);
    save(next);
  }}
/>;
```

Pagination: use `pagination="auto"` for a list that is usually short. With `manual` and
`pagination={false}`, drive `page` yourself, or pass the whole list.

```tsx
import { DataTable } from '@sckyzo/cosmos-react';

<DataTable rows={partitions} columns={columns} rowKey={(r) => r.name} pagination="auto" />;
```

Server mode: with `manual` the server searches, filters, sorts and pages; the table draws `rows` and
reports each change. Keep `showAll` next to the page and the sort when the table is unmounted and
must come back as it was left.

With `card={false}`, a card that runs the table edge to edge sets `--cosmos-table-inset`, as
`SectionCard`'s `flush` does.

`DataTable` puts `data-*` attributes on its root, `SearchInput` on its `<input>`: an app's keyboard
shortcut layer can find either by an attribute of its own.

Use `loading` for every request, the first or the next page. With rows on screen, the dimming and
the spinner show after 150ms and fade in over 120ms, so a reload that answers at once shows neither;
the busy state, the "Loading…" status and the inert rows are there at once. The wait is not a
movement and stays under the reduced motion setting, where the fade is 0ms. When the first load
ends, the rows (or the cards, on a phone) fade in over 200ms where the placeholders were; rows drawn
from the first render fade in nothing.

```tsx
import { useState } from 'react';
import { DataTable, type DataTableSort } from '@sckyzo/cosmos-react';

const [sort, setSort] = useState<DataTableSort>(null);
const [page, setPage] = useState(1);
const { data, isFetching } = useOrders({ sort, page });
<DataTable
  manual
  rows={data?.rows ?? []}
  rowCount={data?.total}
  loading={isFetching}
  columns={columns}
  rowKey={(o) => o.id}
  sort={sort}
  onSortChange={setSort}
  page={page}
  onPageChange={setPage}
/>;
```

`virtualize` is for thousands of rows on one page. Its two spacer rows are `aria-hidden`.

```tsx
import { DataTable } from '@sckyzo/cosmos-react';

<DataTable
  rows={tenThousandRows}
  columns={columns}
  rowKey={(r) => r.id}
  pageSize={10_000}
  virtualize
  className="max-h-96"
/>;
```

In a narrow column a `Table` cell wraps at every space and hyphen: put `whitespace-nowrap` in the
`className` of a cell that holds a host name or any identifier, so the table scrolls sideways before
it breaks the name. Props: [`TableSkeletonRows`](../api/tables.md#tableskeletonrows).

An empty `Table` is a row with one cell that spans the columns. That cell is as wide as the table,
which scrolls on a phone, so an `EmptyState` in it is centred on the whole table and its text can
sit under the fade of the end edge. Put `containerClassName="@container"` on the `Table` and the
empty state in a block that sticks to the start of the part in view:

```tsx
import { EmptyState, Table, TableBody, TableCell, TableRow } from '@sckyzo/cosmos-react';

<Table containerClassName="@container">
  <TableBody>
    <TableRow>
      <TableCell colSpan={5}>
        <div className="inset-s-4 sticky w-[calc(100cqw-2rem)] px-6">
          <EmptyState title="No nodes" description="No node reports to this site yet." />
        </div>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>;
```

`100cqw` is the width of the wrapper: the block is that wide less the 2rem of padding of the cell,
sticks 1rem from the start of the part in view, and `px-6` clears the fade. It adds nothing to the
width of the table.

## Filter bar

Storybook: [ActiveFiltersBar](https://sckyzo.github.io/cosmos/?path=/docs/tables-activefiltersbar--docs), [Search Input](https://sckyzo.github.io/cosmos/?path=/docs/forms-search-input--docs), [Select](https://sckyzo.github.io/cosmos/?path=/docs/forms-select--docs).

`DataTable` filters from its column headers. For filters that stay in view, above a table or a list of
cards, there is no component to learn: lay a `SearchInput` and one `Select` per filter in a row that
wraps, and put `ActiveFiltersBar` under it. It draws nothing while no filter is set.

```tsx
import { useState } from 'react';
import { ActiveFiltersBar, SearchInput, Select } from '@sckyzo/cosmos-react';

const FILTERS = {
  status: { label: 'Status', values: ['Up', 'Down', 'Maintenance'] },
  site: { label: 'Site', values: ['Paris', 'Lyon'] },
};
type FilterKey = keyof typeof FILTERS;
const KEYS = Object.keys(FILTERS) as FilterKey[];
const NONE: Record<FilterKey, string> = { status: '', site: '' };

export function HostFilters() {
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState(NONE);
  return (
    <div className="space-y-3">
      <div
        role="search"
        aria-label="Hosts"
        className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"
      >
        <SearchInput
          aria-label="Search hosts"
          value={search}
          onChange={setSearch}
          className="sm:min-w-64 sm:flex-1"
        />
        {KEYS.map((key) => (
          <Select
            key={key}
            aria-label={FILTERS[key].label}
            fullWidth={false}
            value={picked[key]}
            onChange={(event) => setPicked({ ...picked, [key]: event.target.value })}
            options={[
              { value: '', label: `${FILTERS[key].label}: all` },
              ...FILTERS[key].values.map((value) => ({ value, label: value })),
            ]}
          />
        ))}
      </div>
      <ActiveFiltersBar
        filters={KEYS.filter((key) => picked[key]).map((key) => ({
          key,
          label: FILTERS[key].label,
          value: picked[key],
        }))}
        onClearOne={(key) => setPicked({ ...picked, [key]: '' })}
        onClearAll={() => setPicked(NONE)}
      />
    </div>
  );
}
```

Below `sm` the fields stack. To filter a `DataTable` with them, pass the picks as its `filters`
(a `Set` of values per column `key`) and the text as its `searchValue`.
