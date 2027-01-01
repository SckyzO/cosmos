// The filters in force over a list, each with a button that removes it.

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
