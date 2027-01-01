// The actions of a button: a few items, a shortcut, and the one that deletes apart.

import { useState } from 'react';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import { Menu } from '@sckyzo/cosmos-react';

export function HostMenu({ run }: { run?: (action: string) => void }) {
  const [watched, setWatched] = useState(true);
  return (
    <Menu>
      <Menu.Trigger variant="secondary" chevron>
        Actions
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item icon={Pencil} shortcut="E" onSelect={() => run?.('edit')}>
          Edit
        </Menu.Item>
        <Menu.Item icon={Copy} onSelect={() => run?.('copy')}>
          Copy the address
        </Menu.Item>
        <Menu.CheckboxItem checked={watched} onCheckedChange={setWatched}>
          Watch
        </Menu.CheckboxItem>
        <Menu.Separator />
        <Menu.Item icon={Trash2} intent="danger" onSelect={() => run?.('delete')}>
          Delete
        </Menu.Item>
      </Menu.Content>
    </Menu>
  );
}
