// The bar at the top of an application: the title of the page, a search in the middle, and the
// alerts and the account at the end. In the `topbar` of a `Shell` it draws the button of the sidebar itself.

import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button, SearchInput, Topbar, UserMenu } from '@sckyzo/cosmos-react';

export function AppTopbar({ signOut }: { signOut?: () => void }) {
  const [query, setQuery] = useState('');
  return (
    <Topbar
      pageTitle="Hosts"
      center={<SearchInput value={query} onChange={setQuery} placeholder="Search a host" />}
      endActions={
        <>
          <Button variant="ghost" shape="square" icon={Bell} aria-label="Alerts" />
          <UserMenu align="end">
            <UserMenu.Trigger name="Ana Ruiz" />
            <UserMenu.Content>
              <UserMenu.Header name="Ana Ruiz" email="ana@example.com" />
              <UserMenu.Items>
                <UserMenu.Item onClick={signOut}>Sign out</UserMenu.Item>
              </UserMenu.Items>
            </UserMenu.Content>
          </UserMenu>
        </>
      }
    />
  );
}
