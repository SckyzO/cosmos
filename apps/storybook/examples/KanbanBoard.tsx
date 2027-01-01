// Cards in columns, moved by drag and drop or with the keyboard. `onChange` gives the whole board,
// `onCardMove` the one move to save.

import { useState } from 'react';
import { KanbanBoard, type KanbanColumn, type KanbanMove } from '@sckyzo/cosmos-react';

export function Incidents({ save }: { save?: (move: KanbanMove) => void }) {
  const [columns, setColumns] = useState<KanbanColumn[]>([
    {
      id: 'open',
      title: 'Open',
      intent: 'danger',
      cards: [
        { id: '1', title: 'node-a02 is down' },
        { id: '2', title: 'Fan alert on rack A', description: 'Since 10:32' },
      ],
    },
    { id: 'doing', title: 'In progress', cards: [{ id: '3', title: 'Disk of node-b01' }] },
    { id: 'done', title: 'Done', intent: 'success', cards: [] },
  ]);
  return (
    <KanbanBoard
      ariaLabel="Incidents"
      value={columns}
      onChange={setColumns}
      onCardMove={(move) => save?.(move)}
    />
  );
}
