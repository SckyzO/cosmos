// The state of a host as a dot. The word beside it says the same: a color alone is not enough.

import { HealthDot } from '@sckyzo/cosmos-react';

export const HostState = () => (
  <ul className="space-y-1">
    <li className="flex items-center gap-2">
      <HealthDot status="OK" /> node-a01: healthy
    </li>
    <li className="flex items-center gap-2">
      <HealthDot status="CRIT" pulse /> node-a02: no answer
    </li>
  </ul>
);
