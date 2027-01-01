// A panel from the edge of the screen, for the details of what was clicked.

import { useState } from 'react';
import { Button, DescriptionList, Drawer } from '@sckyzo/cosmos-react';

export function HostDetails() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>node-a01</Button>
      <Drawer open={open} onClose={close}>
        <Drawer.Header title="node-a01" description="Rack A, slot 12" onClose={close} />
        <Drawer.Body>
          <DescriptionList>
            <DescriptionList.Item label="Site">Paris</DescriptionList.Item>
            <DescriptionList.Item label="Address" mono>
              10.0.4.12
            </DescriptionList.Item>
          </DescriptionList>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="secondary" onClick={close}>
            Close
          </Button>
        </Drawer.Footer>
      </Drawer>
    </>
  );
}
