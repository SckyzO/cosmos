// The period of a live page, with a button that pauses it. `ms` is the length to query.

import { useState } from 'react';
import { TimeRangeSelect, type TimeRangeOption } from '@sckyzo/cosmos-react';

const RANGES: TimeRangeOption[] = [
  { value: '15m', ms: 15 * 60_000 },
  { value: '1h', ms: 60 * 60_000 },
  { value: '24h', ms: 24 * 60 * 60_000 },
];

export function LivePeriod() {
  const [range, setRange] = useState('1h');
  const [paused, setPaused] = useState(false);
  return (
    <TimeRangeSelect
      ranges={RANGES}
      value={range}
      onChange={setRange}
      paused={paused}
      onPausedChange={setPaused}
    />
  );
}
