// How a ranking moves over time.

import { BumpChart } from '@sckyzo/cosmos-charts';

export const ProjectRanking = () => (
  <BumpChart
    ariaLabel="Projects by hours used"
    height={240}
    series={[
      {
        name: 'Genomics',
        data: [
          { x: 'Oct', rank: 2 },
          { x: 'Nov', rank: 1 },
          { x: 'Dec', rank: 1 },
        ],
      },
      {
        name: 'Climate',
        data: [
          { x: 'Oct', rank: 1 },
          { x: 'Nov', rank: 2 },
          { x: 'Dec', rank: 2 },
        ],
      },
    ]}
  />
);
