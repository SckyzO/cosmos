// One log line in full: its fields, its stack and the lines around it. Each field has buttons that
// copy it or filter the log on it.

import { LogEntryDetail, LogLevelBadge, type LogLine } from '@sckyzo/cosmos-react';

const LINE: LogLine = {
  id: 2,
  time: '2027-01-01T10:32:07Z',
  level: 'error',
  source: 'scheduler',
  message: 'Job 4821 was killed',
  fields: { job: 4821, node: 'node-a02', reason: 'out of memory' },
};

export function LogEntry({ filter }: { filter?: (field: string, value: unknown) => void }) {
  return (
    <div className="space-y-3">
      <LogLevelBadge level="error" />
      <LogEntryDetail
        line={LINE}
        context={{
          before: [{ id: 1, time: '2027-01-01T10:32:05Z', message: 'Memory at 99%' }],
          after: [{ id: 3, time: '2027-01-01T10:32:09Z', message: 'Job 4822 started' }],
        }}
        onFilterValue={filter}
      />
    </div>
  );
}
