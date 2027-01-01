// How many nodes are in each state, as one bar. `StateMark` draws the mark of a state alone, for a
// legend of yours.

import { NodeStateBar, StateMark, type NodeGridState } from '@sckyzo/cosmos-react';

const STATES: NodeGridState[] = [
  { id: 'busy', label: 'Busy', intent: 'info' },
  { id: 'free', label: 'Free', intent: 'success', fill: 'hollow' },
  { id: 'down', label: 'Down', intent: 'danger', fill: 'hatched' },
];

export const PartitionNodes = () => (
  <div className="space-y-4">
    <NodeStateBar states={STATES} counts={{ busy: 96, free: 28, down: 4 }} />
    <ul className="flex gap-4">
      {STATES.map((state) => (
        <li key={state.id} className="flex items-center gap-2">
          <StateMark state={state} /> {state.label}
        </li>
      ))}
    </ul>
  </div>
);
