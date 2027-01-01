// A live log with its toolbar: the levels and the search are kept by the app, which gives them to
// both.

import { useState } from 'react';
import { LogToolbar, LogViewer, type LogLevelKey, type LogLine } from '@sckyzo/cosmos-react';

const LINES: LogLine[] = [
  { id: 1, time: '2027-01-01T10:32:05Z', level: 'info', message: 'Job 4821 started' },
  { id: 2, time: '2027-01-01T10:32:07Z', level: 'error', message: 'Job 4821 was killed' },
];

const LEVELS: LogLevelKey[] = ['error', 'warn', 'info'];

export function SchedulerLog() {
  const [live, setLive] = useState(true);
  const [levels, setLevels] = useState<readonly LogLevelKey[]>(LEVELS);
  const [search, setSearch] = useState('');
  return (
    <div>
      <LogToolbar
        live={live}
        onLiveChange={setLive}
        levels={LEVELS}
        activeLevels={levels}
        onActiveLevelsChange={setLevels}
        search={search}
        onSearchChange={setSearch}
      />
      <LogViewer
        lines={LINES}
        follow={live}
        onFollowChange={setLive}
        activeLevels={levels}
        search={search}
      />
    </div>
  );
}
