// Two values of each thing, to see whether they go together.

import { ScatterChart } from '@sckyzo/cosmos-charts';

export const MemoryAndTime = () => (
  <ScatterChart
    ariaLabel="Jobs by memory and time"
    height={260}
    xTitle="Memory (GB)"
    yTitle="Time (h)"
    series={[
      {
        name: 'Jobs',
        data: [
          { x: 8, y: 1.2, label: 'Job 4821' },
          { x: 32, y: 3.8, label: 'Job 4822' },
          { x: 64, y: 7.1, label: 'Job 4823' },
        ],
      },
    ]}
  />
);
