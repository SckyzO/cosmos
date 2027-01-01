// A time of the day, as `HH:mm`, listed every quarter of an hour.

import { useState } from 'react';
import { TimePicker } from '@sckyzo/cosmos-react';

export function BackupTime() {
  const [time, setTime] = useState('02:30');
  return (
    <TimePicker
      label="Backup"
      description="While the cluster is quiet."
      value={time}
      onChange={setTime}
      min="00:00"
      max="06:00"
      step={15}
    />
  );
}
