// A message in the corner of the screen. `useToast` shows, stacks and removes them for you: draw one
// yourself only to place it elsewhere.

import { useState } from 'react';
import { NotificationCard } from '@sckyzo/cosmos-react';

export function UploadDone() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <NotificationCard
      intent="success"
      title="Report sent"
      description="Ana and Ben will get it by email."
      onDismiss={() => setOpen(false)}
    />
  );
}
