// A few words on a control, on hover and on keyboard focus. The trigger is a button or a link, and
// an icon button keeps its own name in `aria-label`.

import { RefreshCw, Save } from 'lucide-react';
import { Button, Tooltip } from '@sckyzo/cosmos-react';

export const Toolbar = ({ reload, save }: { reload?: () => void; save?: () => void }) => (
  <div className="flex gap-2">
    <Tooltip content="Reads the hosts again" position="bottom">
      <Button
        variant="secondary"
        shape="square"
        icon={RefreshCw}
        aria-label="Refresh"
        onClick={reload}
      />
    </Tooltip>
    <Tooltip content="Save the plan" shortcut={['Ctrl', 'S']} delay={300}>
      <Button icon={Save} onClick={save}>
        Save
      </Button>
    </Tooltip>
  </div>
);
