// Messages that come and go in a corner. Put one `Toaster` in the app, and call `toast` anywhere:
// it is a plain function, no hook and no provider.

import { Button, Toaster, toast } from '@sckyzo/cosmos-react';

export function App({ save = async () => {} }: { save?: () => Promise<void> }) {
  const submit = () =>
    save().then(
      () => toast.success('Settings saved'),
      () => toast.error('The settings could not be saved', { description: 'Try again.' })
    );
  return (
    <>
      <Button onClick={submit}>Save</Button>
      <Toaster />
    </>
  );
}
