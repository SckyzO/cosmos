// What ran when: each bar goes from a start to an end, as timestamps.

import { RangeBarChart } from '@sckyzo/cosmos-charts';

const at = (hour: number) => Date.UTC(2027, 0, 1, hour);

export const NodePlanning = () => (
  <RangeBarChart
    ariaLabel="Jobs of two nodes"
    height={200}
    series={[
      {
        name: 'Jobs',
        data: [
          { x: 'node-a01', y: [at(8), at(12)] },
          { x: 'node-a02', y: [at(10), at(17)] },
        ],
      },
    ]}
    formatDate={(time) => new Date(time).toISOString().slice(11, 16)}
  />
);
