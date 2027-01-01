// The steps to get started, with what is left to do.

import { Button, Checklist } from '@sckyzo/cosmos-react';

export const GetStarted = ({ onAdd }: { onAdd?: () => void }) => (
  <Checklist
    steps={[
      { id: 'account', title: 'Create your account', status: 'done' },
      {
        id: 'host',
        title: 'Add a host',
        description: 'Install the agent on it.',
        status: 'active',
        action: (
          <Button size="sm" onClick={onAdd}>
            Add a host
          </Button>
        ),
      },
      { id: 'alerts', title: 'Say who is told', status: 'pending' },
    ]}
  />
);
