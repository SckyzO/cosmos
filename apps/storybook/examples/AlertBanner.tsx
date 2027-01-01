// A message in the page about what it shows, with what to do about it.

import { AlertBanner, Button } from '@sckyzo/cosmos-react';

export const NodeDown = ({ onOpen }: { onOpen?: () => void }) => (
  <AlertBanner
    intent="danger"
    title="node-a02 is down"
    action={
      <Button size="sm" intent="danger" onClick={onOpen}>
        Open
      </Button>
    }
  >
    No answer for 4 minutes.
  </AlertBanner>
);
