// A search over a list, with a button that empties it.

import { useState } from 'react';
import { SearchInput } from '@sckyzo/cosmos-react';

const HOSTS = ['node-a01', 'node-a02', 'node-b01'];

export function HostSearch() {
  const [query, setQuery] = useState('');
  return (
    <div className="space-y-3">
      <SearchInput
        aria-label="Search the hosts"
        placeholder="Search"
        value={query}
        onChange={setQuery}
      />
      <ul>
        {HOSTS.filter((host) => host.includes(query.toLowerCase())).map((host) => (
          <li key={host}>{host}</li>
        ))}
      </ul>
    </div>
  );
}
