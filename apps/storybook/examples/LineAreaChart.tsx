// Two lines over the hours of a day, with a threshold. `series` holds one value per category, and
// the legend shows by itself from two series on.

import { LineAreaChart } from '@sckyzo/cosmos-charts';

const HOURS = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];

export const LoadByHour = () => (
  <LineAreaChart
    ariaLabel="Load by hour"
    categories={HOURS}
    series={[
      { name: 'Rack A', data: [32, 38, 61, 74, 69, 45] },
      { name: 'Rack B', data: [28, 30, 52, 88, 71, 40] },
    ]}
    height={280}
    max={100}
    formatValue={(value) => `${value}%`}
    referenceLines={[{ value: 80, label: 'Alert', intent: 'danger', dashed: true }]}
  />
);
