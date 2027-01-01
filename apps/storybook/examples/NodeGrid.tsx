// The nodes of two racks with their status, one in a state of the app's own (`states`) with its own
// color and fill. `onNodeSelect` makes each node a button.

import { useState } from 'react';
import { NodeGrid, type NodeGridGroup, type NodeGridState } from '@sckyzo/cosmos-react';

const STATES: NodeGridState[] = [
  { id: 'maintenance', label: 'Maintenance', intent: 'violet', fill: 'hatched' },
  { id: 'reserved', label: 'Reserved', intent: 'teal', fill: 'hollow' },
];

const RACKS: NodeGridGroup[] = [
  {
    id: 'a',
    label: 'Rack A',
    nodes: [
      { id: 'a01', status: 'OK' },
      { id: 'a02', status: 'CRIT', detail: 'No answer for 4 min' },
      { id: 'a03', status: 'INFO', state: 'maintenance' },
    ],
  },
  {
    id: 'b',
    label: 'Rack B',
    nodes: [
      { id: 'b01', status: 'WARN', detail: 'Load at 92%' },
      { id: 'b02', status: 'OK', state: 'reserved' },
    ],
  },
];

export function RoomHealth() {
  const [selected, setSelected] = useState<string>();
  return (
    <>
      <NodeGrid
        title="Room 1"
        groups={RACKS}
        states={STATES}
        legend
        onNodeSelect={(node) => setSelected(node.id)}
      />
      {selected && <p>Selected: {selected}</p>}
    </>
  );
}
