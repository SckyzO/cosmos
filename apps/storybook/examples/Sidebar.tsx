// The navigation of an application: the product, sections, a sub-menu, counts and the account at the
// bottom. `href` makes a row a link, and `active` marks the current one. Put it in the `sidebar` of a
// `Shell`, which folds it into a rail and turns it into a drawer on a phone.

import { Bell, LayoutDashboard, Server, Settings } from 'lucide-react';
import { Avatar, Badge, Sidebar } from '@sckyzo/cosmos-react';

export const MainNavigation = ({ path = '/hosts' }: { path?: string }) => (
  <Sidebar footer={<Avatar name="Ana Ruiz" size="sm" />}>
    <Sidebar.Brand
      title="Acme"
      subtitle="Monitoring"
      logo={<Server className="h-5 w-5" />}
      href="/"
    />
    <Sidebar.Section label="Monitor">
      <Sidebar.Item icon={LayoutDashboard} label="Overview" href="/" active={path === '/'} />
      <Sidebar.Item icon={Server} label="Hosts" href="/hosts" active={path === '/hosts'} />
      <Sidebar.Item
        icon={Bell}
        label="Alerts"
        href="/alerts"
        active={path === '/alerts'}
        badge={
          <Badge intent="danger" size="sm">
            3
          </Badge>
        }
      />
    </Sidebar.Section>
    <Sidebar.Section label="Manage">
      <Sidebar.SubMenu icon={Settings} label="Settings" defaultOpen>
        <Sidebar.Item label="Members" href="/members" active={path === '/members'} />
        <Sidebar.Item label="Billing" href="/billing" active={path === '/billing'} />
      </Sidebar.SubMenu>
    </Sidebar.Section>
  </Sidebar>
);
