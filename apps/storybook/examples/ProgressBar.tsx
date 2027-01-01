// How far something is: a share, a whole split in parts, or a wait of unknown length.

import { ProgressBar, ProgressRing } from '@sckyzo/cosmos-react';

export const DiskUsage = () => (
  <div className="space-y-6">
    <ProgressBar aria-label="Upload" value={64} label="outside" />
    <ProgressBar
      aria-label="Disk"
      max={100}
      segments={[
        { label: 'Data', value: 52, intent: 'brand' },
        { label: 'Logs', value: 18, intent: 'warning' },
      ]}
      free={{ label: 'Free' }}
      legend
    />
    <ProgressBar aria-label="Connecting" indeterminate />
    <ProgressRing aria-label="Memory" value={72} intent="warning">
      72%
    </ProgressRing>
  </div>
);
