// The bar of a site: its name, its pages, a menu and a button. On a phone the pages go in a menu.

import { Button, Menu, Navbar } from '@sckyzo/cosmos-react';

export const SiteBar = () => (
  <Navbar>
    <Navbar.Brand>
      <a href="/">Acme</a>
    </Navbar.Brand>
    <Navbar.Items>
      <Navbar.Item href="/" active>
        Home
      </Navbar.Item>
      <Navbar.Item href="/pricing">Pricing</Navbar.Item>
      <Navbar.Menu label="Product">
        <Menu.Item href="/monitoring">Monitoring</Menu.Item>
        <Menu.Item href="/alerts">Alerts</Menu.Item>
      </Navbar.Menu>
    </Navbar.Items>
    <Navbar.Actions>
      <Button>Sign up</Button>
    </Navbar.Actions>
  </Navbar>
);
