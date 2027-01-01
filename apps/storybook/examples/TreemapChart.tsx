// The parts of a whole as tiles, for more parts than a donut can hold.

import { TreemapChart } from '@sckyzo/cosmos-charts';

export const DiskTiles = () => (
  <TreemapChart
    ariaLabel="Disk by project"
    height={260}
    series={[
      {
        data: [
          { x: 'Genomics', y: 87 },
          { x: 'Climate', y: 42 },
          { x: 'Physics', y: 31 },
          { x: 'Render', y: 12 },
        ],
      },
    ]}
    formatValue={(value) => `${value} TB`}
    showValues
  />
);
