// An action, and the other ways to do it behind the arrow. One is off, and says why.

import { Menu, SplitButton } from '@sckyzo/cosmos-react';

export const MergeButton = ({ merge }: { merge?: (how: string) => void }) => (
  <SplitButton
    onClick={() => merge?.('merge')}
    menuLabel="More ways to merge"
    menuWidth="w-64"
    menu={
      <>
        <Menu.Item description="One commit on main" onSelect={() => merge?.('squash')}>
          Squash and merge
        </Menu.Item>
        <Menu.Item description="Off: main asks for signed commits" disabled>
          Rebase and merge
        </Menu.Item>
      </>
    }
  >
    Merge
  </SplitButton>
);
