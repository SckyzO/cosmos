// A key shown as dots, its last four characters apart. It hides again after ten seconds.

import { Clipboard, SecretValue } from '@sckyzo/cosmos-react';

export const ApiKey = ({ value = 'demo-key-3f9a' }: { value?: string }) => (
  <div className="flex items-center gap-2">
    <SecretValue value={value} label="API key" visibleSuffix={4} autoHideAfter={10_000} />
    <Clipboard value={value} />
  </div>
);
