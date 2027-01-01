// What an action did to each item, one line an item.

import { Button, OutcomeList } from '@sckyzo/cosmos-react';

export const RestartResult = ({ retry }: { retry?: () => void }) => (
  <OutcomeList
    items={[
      { id: 'a01', name: 'node-a01', status: 'done' },
      { id: 'a02', name: 'node-a02', status: 'running' },
      {
        id: 'b01',
        name: 'node-b01',
        status: 'failed',
        detail: 'No answer.',
        action: (
          <Button size="sm" variant="secondary" onClick={retry}>
            Try again
          </Button>
        ),
      },
    ]}
  />
);
