// The foot of a site: its name, columns of links, and the legal line.

import { SiteFooter } from '@sckyzo/cosmos-react';

export const Footer = () => (
  <SiteFooter>
    <SiteFooter.Brand href="/" description="Monitoring for clusters.">
      Acme
    </SiteFooter.Brand>
    <SiteFooter.Column title="Product">
      <SiteFooter.Link href="/monitoring">Monitoring</SiteFooter.Link>
      <SiteFooter.Link href="/alerts">Alerts</SiteFooter.Link>
    </SiteFooter.Column>
    <SiteFooter.Column title="Company">
      <SiteFooter.Link href="/about">About</SiteFooter.Link>
    </SiteFooter.Column>
    <SiteFooter.Bottom links={[{ label: 'Privacy', href: '/privacy' }]}>
      © 2027 Acme
    </SiteFooter.Bottom>
  </SiteFooter>
);
