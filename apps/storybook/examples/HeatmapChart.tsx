// A value for each pair of a row and a column.

import { HeatmapChart } from '@sckyzo/cosmos-charts';

export const LoadByHour = () => (
  <HeatmapChart
    ariaLabel="Load by day and hour"
    categories={['00h', '06h', '12h', '18h']}
    series={[
      { name: 'Mon', data: [12, 35, 82, 64] },
      { name: 'Tue', data: [18, 41, 77, 59] },
      { name: 'Wed', data: [9, 28, 91, 70] },
    ]}
    formatValue={(value) => `${value}%`}
    showValues
  />
);
