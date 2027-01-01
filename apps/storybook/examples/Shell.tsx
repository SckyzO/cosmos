// The frame of an application: a top bar, a sidebar that folds into a rail (a drawer on a phone) and
// the page. Shell holds the state of the sidebar; give `active` to the item of the current route.

import { useState } from 'react';
import { Bell, LayoutDashboard, Server, Settings } from 'lucide-react';
import { Button, PageContainer, PageHeader, Shell, Sidebar, Topbar } from '@sckyzo/cosmos-react';

const PAGES = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'hosts', label: 'Hosts', icon: Server },
];

export function App() {
  const [page, setPage] = useState('overview');
  const title = PAGES.find(({ id }) => id === page)?.label ?? 'Settings';
  return (
    <Shell
      topbar={
        <Topbar
          pageTitle={title}
          as="p"
          endActions={
            <Button variant="ghost" shape="square" icon={Bell} aria-label="Notifications" />
          }
        />
      }
      sidebar={
        <Sidebar>
          <Sidebar.Brand title="Acme" subtitle="Monitoring" logo={<Server className="h-5 w-5" />} />
          <Sidebar.Section label="Main">
            {PAGES.map(({ id, label, icon }) => (
              <Sidebar.Item
                key={id}
                icon={icon}
                label={label}
                active={page === id}
                onClick={() => setPage(id)}
              />
            ))}
          </Sidebar.Section>
          <Sidebar.SubMenu icon={Settings} label="Settings">
            <Sidebar.Item
              label="Members"
              active={page === 'members'}
              onClick={() => setPage('members')}
            />
          </Sidebar.SubMenu>
        </Sidebar>
      }
    >
      <PageContainer width="full">
        <PageHeader title={title} description="What this page is about." />
      </PageContainer>
    </Shell>
  );
}
