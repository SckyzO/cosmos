// A key shown as dots, its last four characters apart, with its copy button. It hides again after
// ten seconds.

import { SecretValue } from '@sckyzo/cosmos-react';

export const ApiKey = ({ value = 'demo-key-3f9a' }: { value?: string }) => (
  <SecretValue value={value} label="API key" visibleSuffix={4} autoHideAfter={10_000} />
);
