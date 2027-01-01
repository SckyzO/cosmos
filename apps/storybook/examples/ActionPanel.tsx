// One setting with its explanation and its button.

import { ActionPanel, Button } from '@sckyzo/cosmos-react';

export const DeleteCluster = ({ onDelete }: { onDelete?: () => void }) => (
  <ActionPanel
    title="Delete this cluster"
    description="Its hosts, its alerts and its history are removed. This cannot be undone."
    layout="inline"
    action={
      <Button intent="danger" onClick={onDelete}>
        Delete
      </Button>
    }
  />
);
