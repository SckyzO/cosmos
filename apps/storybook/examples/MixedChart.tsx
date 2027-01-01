// Columns and a line on two scales.

import { MixedChart } from '@sckyzo/cosmos-charts';

export const JobsAndWait = () => (
  <MixedChart
    ariaLabel="Jobs and mean wait"
    height={260}
    categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
    series={[
      { name: 'Jobs', type: 'column', data: [210, 260, 240, 310, 280] },
      { name: 'Wait', type: 'line', data: [8, 12, 9, 21, 14], axis: 'right' },
    ]}
    formatRightValue={(value) => `${value} min`}
  />
);
