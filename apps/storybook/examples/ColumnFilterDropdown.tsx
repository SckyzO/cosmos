// The checkboxes of a filter, in the flow of the page. `ColumnHeader` and `DataTable` open it under
// a header for you.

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
