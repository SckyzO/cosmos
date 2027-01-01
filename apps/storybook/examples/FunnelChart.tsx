// How many go from each step to the next.

import { FunnelChart } from '@sckyzo/cosmos-charts';

export const JobFunnel = () => (
  <FunnelChart
    ariaLabel="Jobs, from submitted to done"
    stages={[
      { label: 'Submitted', value: 1200 },
      { label: 'Started', value: 1060 },
      { label: 'Done', value: 940 },
    ]}
    showConversion
  />
);
