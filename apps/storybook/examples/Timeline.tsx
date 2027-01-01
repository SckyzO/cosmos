// The history of an incident, grouped by day.

import { CircleAlert, CircleCheck, Wrench } from 'lucide-react';
import { Timeline } from '@sckyzo/cosmos-react';

export const IncidentHistory = () => (
  <Timeline
    variant="stepper"
    items={[
      {
        id: 'down',
        group: 'Friday',
        time: '10:32',
        title: 'node-a02 stopped answering',
        icon: CircleAlert,
        intent: 'danger',
      },
      {
        id: 'fix',
        group: 'Friday',
        time: '11:05',
        title: 'Memory module replaced',
        description: 'Slot 4, under warranty.',
        icon: Wrench,
      },
      {
        id: 'up',
        group: 'Friday',
        time: '11:20',
        title: 'Back in service',
        icon: CircleCheck,
        intent: 'success',
      },
    ]}
  />
);
