// The parts of a whole, with the total in the middle.

import { DonutChart } from '@sckyzo/cosmos-charts';

export const NodesByState = () => (
  <DonutChart
    ariaLabel="Nodes by state"
    height={240}
    names={['Busy', 'Free', 'Down']}
    series={[96, 28, 4]}
    centerLabel="Nodes"
    centerValue="128"
    legendValues
  />
);
