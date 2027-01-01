// A dialog with a form. It takes the focus, gives it back to the button, and closes on Escape.

import { useState, type FormEvent } from 'react';
import { Button, Input, Modal } from '@sckyzo/cosmos-react';

export function AddHost({ add }: { add?: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const close = () => setOpen(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    add?.(name);
    setName('');
    close();
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Add a host</Button>
      <Modal open={open} onClose={close} size="sm">
        <Modal.Header onClose={close}>Add a host</Modal.Header>
        <form onSubmit={submit}>
          <Modal.Body>
            <Input
              label="Name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Add</Button>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  );
}
