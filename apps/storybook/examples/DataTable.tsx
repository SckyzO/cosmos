// A table with its columns, a search field, a sort the app controls, a filter in a header and a
// click on the rows. Below 640px each row becomes a card.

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
