// A switch for a setting that applies at once. In a form sent by a button, a `Checkbox` says better
// that nothing has changed yet.

import { useState } from 'react';
import { Toggle } from '@sckyzo/cosmos-react';

export function AlertsToggle() {
  const [alerts, setAlerts] = useState(true);
  return (
    <div className="space-y-4">
      <Toggle
        label="Alerts"
        description="An email when a host stops answering."
        checked={alerts}
        onChange={setAlerts}
      />
      <Toggle label="At night too" size="sm" defaultChecked={false} disabled={!alerts} />
    </div>
  );
}
