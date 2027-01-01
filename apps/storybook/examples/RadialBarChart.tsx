// A few shares, each as a ring.

import { RadialBarChart } from '@sckyzo/cosmos-charts';

export const Quotas = () => (
  <RadialBarChart
    ariaLabel="Quotas used"
    height={260}
    names={['Climate', 'Genomics', 'Render']}
    series={[72, 91, 38]}
    formatValue={(value) => `${value}%`}
  />
);
