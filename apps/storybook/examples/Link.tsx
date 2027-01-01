// A link in a text. `external` opens a new tab and says so.

import { Link } from '@sckyzo/cosmos-react';

export const Help = () => (
  <p>
    Read <Link href="/docs/hosts">how to add a host</Link>, or ask on{' '}
    <Link href="https://example.com/forum" external>
      the forum
    </Link>
    .
  </p>
);
