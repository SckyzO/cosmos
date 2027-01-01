// How a total came to be: what was added, what was taken away.

import { WaterfallChart } from '@sckyzo/cosmos-charts';

export const Budget = () => (
  <WaterfallChart
    ariaLabel="Hours of the quarter"
    height={260}
    data={[
      { label: 'Granted', value: 1000 },
      { label: 'Added', value: 250 },
      { label: 'Used', value: -820 },
      { label: 'Left', kind: 'total' },
    ]}
    showLabels
  />
);
