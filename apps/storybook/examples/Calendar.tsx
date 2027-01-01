// A calendar always in view. It takes the props of react-day-picker; for a field that opens one, use
// `DatePicker`.

import { useState } from 'react';
import { Calendar } from '@sckyzo/cosmos-react';

export function MaintenanceDay() {
  const [day, setDay] = useState<Date | undefined>(new Date(2027, 0, 17));
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={day}
      weekStartsOn={1}
      disabled={{ before: new Date(2027, 0, 1) }}
    />
  );
}
