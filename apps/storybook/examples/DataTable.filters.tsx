// The search and the filters kept in the URL, so that a link opens the table as it was. With a
// router, take `params` and `setParams` from its `useSearchParams`, and drop `history`.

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
