// An Export button that downloads the rows as a CSV file: the ones the search and the filters keep,
// or the selected ones. `exportValue` gives the value of a cell that shows something else. To build
// the file on a server, use `onExport`.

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
