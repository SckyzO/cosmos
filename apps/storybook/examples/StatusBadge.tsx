// The health of a host in a word, and how old the news is: `StaleBadge` shows once it is over a
// minute.

import { StaleBadge, StatusBadge } from '@sckyzo/cosmos-react';

export const HostStatus = ({ checkedAt = '2027-01-01T10:32:00Z' }: { checkedAt?: string }) => (
  <div className="flex items-center gap-2">
    <span>node-a02</span>
    <StatusBadge status="CRIT" />
    <StaleBadge since={checkedAt} staleAfter={60_000} />
  </div>
);
