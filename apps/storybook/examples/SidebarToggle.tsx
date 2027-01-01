// The button that folds the sidebar, for a top bar of your own. Inside `Shell` it needs no prop;
// `Topbar` already has one.

import { PageContainer, Shell, Sidebar, SidebarToggle } from '@sckyzo/cosmos-react';

export const App = () => (
  <Shell
    topbar={
      <header className="flex h-16 items-center gap-3 px-4">
        <SidebarToggle />
        <strong>Acme</strong>
      </header>
    }
    sidebar={
      <Sidebar>
        <Sidebar.Item label="Overview" href="/" active />
        <Sidebar.Item label="Hosts" href="/hosts" />
      </Sidebar>
    }
  >
    <PageContainer>The page.</PageContainer>
  </Shell>
);
