// The bell of the top bar, with the count of what is new and the list it opens.

import { useState } from 'react';
import { NotificationsPanel } from '@sckyzo/cosmos-react';

const ALERTS = [
  { id: 1, intent: 'danger', title: 'node-a02 is down', time: '2 min', unread: true },
  { id: 2, intent: 'warning', title: 'Load at 92% on node-b01', time: '1 h', unread: true },
] as const;

export function AlertsBell({ open }: { open?: (id: number) => void }) {
  const [read, setRead] = useState<number[]>([]);
  const unread = ALERTS.filter(({ id }) => !read.includes(id));
  return (
    <NotificationsPanel align="end">
      <NotificationsPanel.Trigger count={unread.length} />
      <NotificationsPanel.Content>
        <NotificationsPanel.Header
          title="Alerts"
          onMarkAllRead={() => setRead(ALERTS.map(({ id }) => id))}
        />
        <NotificationsPanel.List>
          {ALERTS.map(({ id, ...alert }) => (
            <NotificationsPanel.Item
              key={id}
              {...alert}
              unread={!read.includes(id)}
              onClick={() => {
                setRead([...read, id]);
                open?.(id);
              }}
            />
          ))}
        </NotificationsPanel.List>
        <NotificationsPanel.Footer>
          <a href="/alerts">All alerts</a>
        </NotificationsPanel.Footer>
      </NotificationsPanel.Content>
    </NotificationsPanel>
  );
}
