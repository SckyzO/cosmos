// Two profiles on the same axes.

import { RadarChart } from '@sckyzo/cosmos-charts';

export const NodeProfiles = () => (
  <RadarChart
    ariaLabel="Two kinds of nodes"
    height={280}
    max={100}
    categories={['CPU', 'Memory', 'Disk', 'Network', 'GPU']}
    series={[
      { name: 'Compute', data: [90, 60, 40, 70, 10] },
      { name: 'GPU', data: [50, 70, 45, 80, 95] },
    ]}
  />
);
