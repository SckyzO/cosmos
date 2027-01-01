// One date, between two limits. `onChange` gets `undefined` when the date is cleared.

import { useState } from 'react';
import { DatePicker } from '@sckyzo/cosmos-react';

export function DueDate() {
  const [due, setDue] = useState<Date | null>(null);
  return (
    <DatePicker
      label="Due date"
      value={due}
      onChange={(date) => setDue(date ?? null)}
      fromDate={new Date(2027, 0, 1)}
      toDate={new Date(2027, 11, 31)}
      weekStartsOn={1}
    />
  );
}
