// The checks of a service, the worst first, under a line that sums them up.

import { HealthCheckList, HealthSummary, type HealthCheck } from '@sckyzo/cosmos-react';

const CHECKS: HealthCheck[] = [
  { id: 'api', name: 'API', status: 'OK', latency: 42 },
  { id: 'db', name: 'Database', status: 'WARN', message: 'Slow queries', latency: 840 },
  { id: 'disk', name: 'Disk', status: 'OK', message: '64% used' },
];

export const ServiceHealth = () => (
  <div className="space-y-4">
    <HealthSummary checks={CHECKS} />
    <HealthCheckList checks={CHECKS} sort="severity" />
  </div>
);
