// A monitor on one line: its state, its last checks and its share of time up, from 0 to 1.
// `HeartbeatBar` draws the checks alone.

import { HeartbeatBar, MonitorRow, type Beat } from '@sckyzo/cosmos-react';

const BEATS: Beat[] = Array.from({ length: 30 }, (_, minute) => ({
  id: String(minute),
  time: Date.UTC(2027, 0, 1, 10, minute),
  status: minute === 12 ? 'down' : 'up',
  latency: 40 + (minute % 5) * 6,
}));

export const Monitors = () => (
  <div className="space-y-6">
    <MonitorRow name="Website" type="HTTP" beats={BEATS} uptime={0.992} href="/monitors/site" />
    <HeartbeatBar beats={BEATS} ariaLabel="The last 30 minutes" legend />
  </div>
);
