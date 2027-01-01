// The scrim under a panel of your own. `Modal` and `Drawer` already have theirs.

import { useState } from 'react';
import { Backdrop, Button, Card } from '@sckyzo/cosmos-react';

export function QuickPanel() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the panel</Button>
      <Backdrop open={open} variant="blur" zIndex={40} onClick={() => setOpen(false)} />
      {open && (
        <div className="fixed inset-x-4 top-24 z-50 mx-auto max-w-md">
          <Card>
            <Card.Body>Anything you like.</Card.Body>
          </Card>
        </div>
      )}
    </>
  );
}
