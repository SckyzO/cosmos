// Copies a text: an icon beside what it copies, or a button with a label. Each says "Copied" for a
// moment.

import { Clipboard } from '@sckyzo/cosmos-react';

const COMMAND = 'ssh admin@node-a01';

export const ConnectCommand = () => (
  <div className="flex items-center gap-2">
    <code>{COMMAND}</code>
    <Clipboard value={COMMAND} />
    <Clipboard value={COMMAND} variant="button" buttonVariant="secondary" buttonSize="sm" />
  </div>
);
