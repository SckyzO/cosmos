// What a role may do: one line a resource, one column an action. The value lists what is granted, as
// `hosts:read`: `cellKey` writes it.

import { useState } from 'react';
import { cellKey, PermissionGrid } from '@sckyzo/cosmos-react';

export function RolePermissions() {
  const [granted, setGranted] = useState([cellKey('hosts', 'read'), cellKey('alerts', 'read')]);
  return (
    <PermissionGrid
      ariaLabel="Permissions of the role"
      columns={[
        { id: 'read', label: 'Read' },
        { id: 'write', label: 'Write' },
      ]}
      groups={[
        {
          id: 'monitoring',
          label: 'Monitoring',
          rows: [
            { id: 'hosts', label: 'Hosts' },
            { id: 'alerts', label: 'Alerts' },
          ],
        },
      ]}
      value={granted}
      onChange={setGranted}
    />
  );
}
