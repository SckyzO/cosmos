// Services in lines, sites in columns, and the health of each pair.

import { HealthMatrix } from '@sckyzo/cosmos-react';

export const ServicesBySite = () => (
  <HealthMatrix
    ariaLabel="Services by site"
    rowHeader="Service"
    columns={[
      { id: 'par', label: 'Paris' },
      { id: 'lyo', label: 'Lyon' },
    ]}
    rows={[
      { id: 'api', label: 'API', cells: { par: { status: 'OK' }, lyo: { status: 'OK' } } },
      {
        id: 'dns',
        label: 'DNS',
        cells: { par: { status: 'CRIT', message: 'No answer' }, lyo: { status: 'OK' } },
      },
    ]}
    legend
  />
);
