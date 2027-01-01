// Points with a third value, drawn as their size.

import { BubbleChart } from '@sckyzo/cosmos-charts';

export const Projects = () => (
  <BubbleChart
    ariaLabel="Projects by jobs and wait"
    height={280}
    xTitle="Jobs"
    yTitle="Mean wait (min)"
    series={[
      {
        name: 'Projects',
        data: [
          { x: 120, y: 8, z: 42, label: 'Climate' },
          { x: 310, y: 22, z: 87, label: 'Genomics' },
          { x: 60, y: 4, z: 12, label: 'Render' },
        ],
      },
    ]}
    formatSize={(value) => `${value} TB`}
  />
);
