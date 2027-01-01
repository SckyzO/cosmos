// The mark of a step, for a list of your own. `Checklist` and `Stepper` draw it for you.

import { StepMark } from '@sckyzo/cosmos-react';

export const Deployment = () => (
  <ol className="space-y-2">
    <li className="flex items-center gap-2">
      <StepMark status="done" /> Build
    </li>
    <li className="flex items-center gap-2">
      <StepMark status="running" /> Deploy
    </li>
    <li className="flex items-center gap-2">
      <StepMark status="pending">3</StepMark> Check
    </li>
  </ol>
);
