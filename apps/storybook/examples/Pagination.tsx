// The pages of a list of your own. `DataTable` has its own pager.

import { useState } from 'react';
import { Pagination } from '@sckyzo/cosmos-react';

const HOSTS = Array.from({ length: 48 }, (_, index) => `node-${index + 1}`);
const SIZE = 10;

export function HostPages() {
  const [page, setPage] = useState(1);
  return (
    <div className="space-y-4">
      <ul>
        {HOSTS.slice((page - 1) * SIZE, page * SIZE).map((host) => (
          <li key={host}>{host}</li>
        ))}
      </ul>
      <Pagination
        page={page}
        onPageChange={setPage}
        totalPages={Math.ceil(HOSTS.length / SIZE)}
        showInfo
        pageSize={SIZE}
        total={HOSTS.length}
      />
    </div>
  );
}
