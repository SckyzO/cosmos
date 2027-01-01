// A palette to go anywhere from the keyboard, opened with Ctrl K or with the button that looks like
// a search field.

import { Bell, Server } from 'lucide-react';
import { useState } from 'react';
import { CommandPalette, CommandPaletteTrigger } from '@sckyzo/cosmos-react';

export function Commands({ go }: { go?: (path: string) => void }) {
  const [open, setOpen] = useState(false);
  const select = (path: string) => () => {
    setOpen(false);
    go?.(path);
  };
  return (
    <>
      <CommandPaletteTrigger onClick={() => setOpen(true)} />
      <CommandPalette open={open} onOpenChange={setOpen} hotkey="mod+k">
        <CommandPalette.Input placeholder="Search a page or a host" />
        <CommandPalette.List>
          <CommandPalette.Empty>Nothing found.</CommandPalette.Empty>
          <CommandPalette.Group heading="Pages">
            <CommandPalette.Item icon={Bell} onSelect={select('/alerts')}>
              Alerts
            </CommandPalette.Item>
          </CommandPalette.Group>
          <CommandPalette.Group heading="Hosts">
            <CommandPalette.Item icon={Server} description="Paris" onSelect={select('/hosts/a01')}>
              node-a01
            </CommandPalette.Item>
          </CommandPalette.Group>
        </CommandPalette.List>
      </CommandPalette>
    </>
  );
}
