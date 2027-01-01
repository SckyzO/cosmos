// A page with nothing in it yet, and what to do about it.

import { Server } from 'lucide-react';
import { Button, EmptyState } from '@sckyzo/cosmos-react';

export const NoHost = ({ onAdd }: { onAdd?: () => void }) => (
  <EmptyState
    icon={Server}
    title="No host yet"
    description="Add a first one to see its health here."
    action={<Button onClick={onAdd}>Add a host</Button>}
  />
);
