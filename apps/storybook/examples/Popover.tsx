// A small panel next to its button, with anything in it. For a list of actions, use `Menu`.

import { useState } from 'react';
import { buttonClass, Popover, Toggle } from '@sckyzo/cosmos-react';

export function ViewOptions() {
  const [idle, setIdle] = useState(true);
  return (
    <Popover>
      <Popover.Trigger className={buttonClass({ variant: 'secondary' })}>Options</Popover.Trigger>
      <Popover.Content aria-label="View options" width="16rem">
        <Toggle label="Show idle hosts" checked={idle} onChange={setIdle} />
      </Popover.Content>
    </Popover>
  );
}
