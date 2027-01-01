// A table whose server sorts, searches, filters and pages. With `manual` the table draws `rows` as
// they come and reports each change; `rowCount` is the total, for the pager.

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
