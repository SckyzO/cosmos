// The record before and the one after, on the page of one of them.

import { useState } from 'react';
import { RecordPager } from '@sckyzo/cosmos-react';

const ALERTS = ['node-a02 is down', 'Load at 92% on node-b01', 'Fan alert on rack A'];

export function AlertPage() {
  const [index, setIndex] = useState(0);
  return (
    <div className="space-y-4">
      <RecordPager
        noun="alert"
        position={index + 1}
        total={ALERTS.length}
        onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={index < ALERTS.length - 1 ? () => setIndex(index + 1) : undefined}
        backHref="/alerts"
      />
      <h1>{ALERTS[index]}</h1>
    </div>
  );
}
