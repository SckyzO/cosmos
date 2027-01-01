// A month with a dot on the days that have something planned. `eventDays` holds them as
// `2027-01-17`.

import { useState } from 'react';
import { MiniCalendar } from '@sckyzo/cosmos-react';

const PLANNED = new Set(['2027-01-12', '2027-01-17']);

export function Maintenance() {
  const [day, setDay] = useState(new Date(2027, 0, 12));
  return (
    <>
      <MiniCalendar selected={day} onSelect={setDay} eventDays={PLANNED} />
      <p>{day.toLocaleDateString('en-GB', { dateStyle: 'long' })}</p>
    </>
  );
}
