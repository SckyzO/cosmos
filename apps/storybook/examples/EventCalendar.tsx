// A calendar of events by month, week or day. A click on a free slot gives its start.

import { useState } from 'react';
import { EventCalendar, type CalendarEvent } from '@sckyzo/cosmos-react';

export function MaintenanceCalendar({ open }: { open?: (event: CalendarEvent) => void }) {
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Rack B off',
      start: new Date(2027, 0, 17, 8),
      end: new Date(2027, 0, 17, 10),
      intent: 'warning',
    },
  ]);
  return (
    <EventCalendar
      events={events}
      defaultDate={new Date(2027, 0, 17)}
      defaultView="week"
      onEventClick={open}
      onSlotClick={(start) =>
        setEvents([...events, { id: crypto.randomUUID(), title: 'New event', start }])
      }
    />
  );
}
