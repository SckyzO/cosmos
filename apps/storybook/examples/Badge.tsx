// A short label on a thing: its state, its kind, a count. `intent` is the meaning, `appearance` how
// strongly it reads.

import { Check } from 'lucide-react';
import { Badge } from '@sckyzo/cosmos-react';

export const HostBadges = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Badge intent="success" icon={Check}>
      Healthy
    </Badge>
    <Badge intent="warning" appearance="dot">
      Maintenance
    </Badge>
    <Badge intent="danger" appearance="solid">
      3
    </Badge>
    <Badge appearance="outline" shape="rounded">
      v2.4
    </Badge>
    <Badge intent="brand" size="sm">
      New
    </Badge>
  </div>
);
