// A price in the language of the reader, in units and not in cents. `signDisplay` writes a plus in
// front of a gain.

import { Amount } from '@sckyzo/cosmos-react';

export const Balance = () => (
  <dl className="grid w-64 grid-cols-2 gap-y-2">
    <dt>Plan</dt>
    <dd className="text-end">
      <Amount value={99} currency="EUR" trailingZeroDisplay="stripIfInteger" />
    </dd>
    <dt>GPU hours</dt>
    <dd className="text-end">
      <Amount value={1280.5} currency="EUR" />
    </dd>
    <dt>Refund</dt>
    <dd className="text-end">
      <Amount value={340} currency="EUR" signDisplay="exceptZero" />
    </dd>
  </dl>
);
