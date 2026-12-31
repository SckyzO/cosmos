# Overlays

Storybook group: Overlays. Every overlay takes the focus as it opens and gives it back as it closes,
and Escape closes the top one only.

## Modal

Storybook: [Modal](https://sckyzo.github.io/cosmos/?path=/docs/overlays-modal--docs). Props: [Modal](../api/overlays.md#modal).

`Modal` is controlled: `onClose` asks to close it, and the host sets `open` to `false`. The title of
`Modal.Header` names the dialog.

```tsx
import { useState } from 'react';
import { Button, Input, Modal } from '@sckyzo/cosmos-react';

export function RenameHost() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Modal open={open} onClose={close}>
        <Modal.Header title="Rename web-01" onClose={close} />
        <Modal.Body>
          <Input label="New name" defaultValue="web-01" />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={close}>Rename</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
```

To confirm an action, take `ConfirmationModal`, which writes its own buttons:

```tsx
import { useState } from 'react';
import { Button, ConfirmationModal } from '@sckyzo/cosmos-react';

export function DeleteProject({ remove }: { remove: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button intent="danger" onClick={() => setOpen(true)}>
        Delete the project
      </Button>
      <ConfirmationModal
        open={open}
        intent="danger"
        title="Delete my-project?"
        message="Its dashboards and its alerts are deleted too."
        requireText="my-project"
        hideSave
        labels={{ stay: 'Cancel', discard: 'Delete' }}
        onClose={() => setOpen(false)}
        onDiscard={() => {
          remove();
          setOpen(false);
        }}
      />
    </>
  );
}
```

## Drawer

Storybook: [Drawer](https://sckyzo.github.io/cosmos/?path=/docs/overlays-drawer--docs). Props: [Drawer](../api/overlays.md#drawer).

A panel that slides in from an edge: `side` is `end` (default), `start` or `bottom`. Keep it rendered
while it is closed, with `open={false}`, so that it can slide out.

```tsx
import { useState } from 'react';
import { Server } from 'lucide-react';
import { Button, Drawer } from '@sckyzo/cosmos-react';

export function HostDetails() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Details</Button>
      <Drawer open={open} onClose={close} size="lg">
        <Drawer.Header icon={Server} title="web-01" description="Rack B12" onClose={close} />
        <Drawer.Body>Up for 42 days.</Drawer.Body>
        <Drawer.Footer>
          <Button variant="secondary" onClick={close}>
            Close
          </Button>
        </Drawer.Footer>
      </Drawer>
    </>
  );
}
```

`onClose` goes on both: the `Drawer` calls it for Escape and the backdrop, and `Drawer.Header` shows
its close button only when it has one. `withBackdrop={false}` leaves the page usable behind the panel.

## Popover

Storybook: [Popover](https://sckyzo.github.io/cosmos/?path=/docs/overlays-popover--docs). Props: [Popover](../api/overlays.md#popover).

A panel next to its trigger, which can hold controls. It keeps its own open state unless `open` is
passed. Name the dialog with `aria-label` or `aria-labelledby`.

```tsx
import { buttonClass, Checkbox, Popover } from '@sckyzo/cosmos-react';

<Popover>
  <Popover.Trigger className={buttonClass({ variant: 'secondary' })}>Columns</Popover.Trigger>
  <Popover.Content aria-label="Columns to show" align="end">
    <Checkbox label="CPU" defaultChecked />
    <Checkbox label="Memory" defaultChecked />
  </Popover.Content>
</Popover>;
```

For a list of actions take `Menu`, for a line of help [`Tooltip`](feedback.md#tooltip).

## Menu

Storybook: [Menu](https://sckyzo.github.io/cosmos/?path=/docs/overlays-menu--docs). Props: [Menu](../api/overlays.md#menu).

`Menu.Trigger` is a bare button; a `variant` of `Button` draws it as one. An item is a button
(`onSelect`) or, with `href`, a link.

```tsx
import { Copy, Trash2 } from 'lucide-react';
import { Menu } from '@sckyzo/cosmos-react';

<Menu>
  <Menu.Trigger variant="secondary">Actions</Menu.Trigger>
  <Menu.Content>
    <Menu.Item icon={Copy} onSelect={() => navigator.clipboard.writeText('web-01')}>
      Copy the name
    </Menu.Item>
    <Menu.Item href="/hosts/web-01/logs">Open the logs</Menu.Item>
    <Menu.Item icon={Trash2} intent="danger" onSelect={() => console.log('delete')}>
      Delete
    </Menu.Item>
  </Menu.Content>
</Menu>;
```
