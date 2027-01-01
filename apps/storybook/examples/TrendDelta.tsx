// A change since the last period. `goodDirection` says which way is good news: fewer errors is.

import { TrendDelta } from '@sckyzo/cosmos-react';

export const WeekChanges = () => (
  <ul>
    <li>
      Visits <TrendDelta value={12.4} label="since last week" />
    </li>
    <li>
      Errors <TrendDelta value={-8} goodDirection="down" />
    </li>
  </ul>
);
