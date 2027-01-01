// The time left before something, in red for the last hour. `urgentBelow` is in seconds.

import { useState } from 'react';
import { Countdown } from '@sckyzo/cosmos-react';

export function MaintenanceCountdown() {
  const [started, setStarted] = useState(false);
  return (
    <>
      <Countdown
        variant="card"
        target="2027-06-20T08:00:00Z"
        label="Maintenance in"
        completedLabel="Maintenance has started"
        urgentBelow={3600}
        onComplete={() => setStarted(true)}
      />
      {started && <p>Save your work.</p>}
    </>
  );
}
