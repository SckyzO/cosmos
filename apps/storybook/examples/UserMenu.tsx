// The menu of the account, at the end of the top bar.

import { LogOut, Settings } from 'lucide-react';
import { UserMenu } from '@sckyzo/cosmos-react';

export const AccountMenu = ({
  openSettings,
  signOut,
}: {
  openSettings?: () => void;
  signOut?: () => void;
}) => (
  <UserMenu align="end">
    <UserMenu.Trigger name="Ana Ruiz" />
    <UserMenu.Content>
      <UserMenu.Header name="Ana Ruiz" email="ana@example.com" />
      <UserMenu.Items>
        <UserMenu.Item icon={Settings} onClick={openSettings}>
          Settings
        </UserMenu.Item>
        <UserMenu.Separator />
        <UserMenu.Item icon={LogOut} intent="danger" onClick={signOut}>
          Sign out
        </UserMenu.Item>
      </UserMenu.Items>
    </UserMenu.Content>
  </UserMenu>
);
