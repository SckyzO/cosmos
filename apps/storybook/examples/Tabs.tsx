// Panels one at a time. Keep the value in the URL to open the page on a tab.

import { useState } from 'react';
import { Bell, Server } from 'lucide-react';
import { Badge, Tabs } from '@sckyzo/cosmos-react';

export function HostTabs() {
  const [tab, setTab] = useState('overview');
  return (
    <Tabs value={tab} onChange={setTab}>
      <Tabs.List aria-label="node-a01">
        <Tabs.Trigger value="overview" icon={Server}>
          Overview
        </Tabs.Trigger>
        <Tabs.Trigger value="alerts" icon={Bell} badge={<Badge intent="danger">2</Badge>}>
          Alerts
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="overview">Up for 42 days.</Tabs.Panel>
      <Tabs.Panel value="alerts">Two alerts since this morning.</Tabs.Panel>
    </Tabs>
  );
}
