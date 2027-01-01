// How long ago something happened, kept up to date by itself. `tooltip` gives the full date.

import { RelativeTime } from '@sckyzo/cosmos-react';

export const LastSeen = ({ at = '2027-01-01T14:20:00Z' }: { at?: string }) => (
  <p>
    Last answer <RelativeTime value={at} tooltip />
  </p>
);
