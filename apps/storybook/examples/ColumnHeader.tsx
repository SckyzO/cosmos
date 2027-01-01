// The header of a column that sorts and filters, in a table of your own. `DataTable` has it built
// in: set `sortable` and `filterable` on a column instead.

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
