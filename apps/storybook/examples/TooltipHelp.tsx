// A question mark that explains a word, and a tooltip on a control of yours. Both open on hover and
// on keyboard focus.

import { Button, Tooltip, TooltipHelp } from '@sckyzo/cosmos-react';

export const LoadTitle = () => (
  <div className="flex items-center gap-2">
    <h2>Load</h2>
    <TooltipHelp text="The mean of the last five minutes." />
    <Tooltip content="Compares with last week">
      <Button variant="secondary">Compare</Button>
    </Tooltip>
  </div>
);
