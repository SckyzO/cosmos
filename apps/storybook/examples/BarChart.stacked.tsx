// The series piled in one bar per day, with the legend under the chart. `orientation="horizontal"`
// draws the bars rightward, for long names.

import { BarChart } from '@sckyzo/cosmos-charts';

export const JobsByState = () => (
  <BarChart
    ariaLabel="Jobs by state"
    categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
    series={[
      { name: 'Done', data: [212, 264, 241, 318, 287] },
      { name: 'Running', data: [18, 22, 31, 27, 40] },
      { name: 'Failed', data: [9, 4, 12, 7, 5] },
    ]}
    stacked
    legendPosition="bottom"
    yTitle="Jobs"
  />
);
