// A wait of unknown length. Beside a text that says it, the spinner is `decorative`: a screen reader
// then reads the text alone.

import { Spinner } from '@sckyzo/cosmos-react';

export const Connecting = () => (
  <p role="status" className="flex items-center gap-2">
    <Spinner size="sm" decorative />
    Connecting to node-a01…
  </p>
);
