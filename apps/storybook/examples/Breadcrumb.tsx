// Where the page is in the app. The last item is the page itself, with no link.

import { Breadcrumb } from '@sckyzo/cosmos-react';

export const HostTrail = () => (
  <Breadcrumb
    homeIcon
    items={[
      { label: 'Home', href: '/' },
      { label: 'Hosts', href: '/hosts' },
      { label: 'node-a01' },
    ]}
  />
);
