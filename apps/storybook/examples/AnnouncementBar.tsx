// A message across the top of the app, that stays away once closed.

import { useState } from 'react';
import { AnnouncementBar } from '@sckyzo/cosmos-react';

export function MaintenanceNotice() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <AnnouncementBar
      intent="warning"
      message="Rack B is off on Sunday from 8 to 10."
      action={<a href="/maintenance">Details</a>}
      dismissible
      onDismiss={() => setOpen(false)}
    />
  );
}
