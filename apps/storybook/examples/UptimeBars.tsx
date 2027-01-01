// The share of time up, from 0 to 1: day by day over a month, then over a few periods.

import { UptimeBars, UptimeStat, type UptimeDay } from '@sckyzo/cosmos-react';

const DAYS: UptimeDay[] = Array.from({ length: 30 }, (_, day) => ({
  date: new Date(Date.UTC(2026, 11, day + 1)),
  uptime: day === 14 ? 0.974 : 1,
  incidents: day === 14 ? 1 : 0,
}));

export const WebsiteUptime = () => (
  <div className="space-y-6">
    <UptimeBars days={DAYS} period={30} legend />
    <UptimeStat
      variant="card"
      label="Website"
      periods={[
        { label: '24 hours', uptime: 1 },
        { label: '30 days', uptime: 0.9991 },
      ]}
      responseTime={124}
      certificate={{ daysLeft: 48 }}
    />
  </div>
);
