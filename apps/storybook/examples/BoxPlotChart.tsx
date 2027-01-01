// How a value spreads: each box is `[min, first quartile, median, third quartile, max]`.

import { BoxPlotChart } from '@sckyzo/cosmos-charts';

export const WaitByPartition = () => (
  <BoxPlotChart
    ariaLabel="Wait by partition"
    height={260}
    categories={['cpu', 'gpu', 'bigmem']}
    series={[
      {
        name: 'Wait',
        data: [
          [1, 3, 6, 12, 25],
          [4, 18, 35, 60, 120],
          [2, 8, 15, 22, 48],
        ],
      },
    ]}
    formatValue={(value) => `${value} min`}
  />
);
