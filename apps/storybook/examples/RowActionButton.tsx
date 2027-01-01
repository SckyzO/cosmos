// The action at the end of each row of a table.

import { DataTable, RowActionButton } from '@sckyzo/cosmos-react';

const JOBS = [
  { id: 4821, name: 'train-gpt' },
  { id: 4822, name: 'render-04' },
];

export function JobsTable({ open }: { open?: (id: number) => void }) {
  return (
    <DataTable
      aria-label="Jobs"
      rows={JOBS}
      columns={[{ key: 'name', label: 'Job', render: (job) => job.name }]}
      rowKey={(job) => job.id}
      renderRowAction={(job) => (
        <RowActionButton aria-label={`Open ${job.name}`} onClick={() => open?.(job.id)}>
          Open
        </RowActionButton>
      )}
    />
  );
}
