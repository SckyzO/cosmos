// A question before what can't be undone. With `requireText` the button waits for the name to be
// typed.

import { useState } from 'react';
import { Button, ConfirmationModal } from '@sckyzo/cosmos-react';

export function DeleteCluster({ remove }: { remove?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button intent="danger" onClick={() => setOpen(true)}>
        Delete the cluster
      </Button>
      <ConfirmationModal
        open={open}
        onClose={() => setOpen(false)}
        title="Delete atlas?"
        message="Its hosts and its history are removed."
        intent="danger"
        requireText="atlas"
        hideSave
        onDiscard={() => {
          remove?.();
          setOpen(false);
        }}
        labels={{ discard: 'Delete' }}
      />
    </>
  );
}
