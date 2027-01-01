// What a change touched, field by field: the value before and the one after.

import { AuditDiff } from '@sckyzo/cosmos-react';

export const HostChange = () => (
  <AuditDiff
    changes={[
      { field: 'name', label: 'Name', before: 'node-a1', after: 'node-a01' },
      { field: 'alerts', label: 'Alerts', before: false, after: true },
      { field: 'note', label: 'Note', before: undefined, after: 'Moved to rack A' },
    ]}
  />
);
