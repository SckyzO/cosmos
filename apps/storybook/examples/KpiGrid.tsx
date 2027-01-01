// A dashboard page: the key figures in a grid that wraps, then two charts side by side from 1024px.

import { PageHeader, KpiCard, KpiGrid, SectionCard } from '@sckyzo/cosmos-react';
import { BarChart, LineAreaChart } from '@sckyzo/cosmos-charts';

const HOURS = ['00h', '04h', '08h', '12h', '16h', '20h'];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Cluster" description="The last 24 hours." />
      <KpiGrid>
        <KpiCard label="Hosts up" value="126" sub="of 128" intent="success" />
        <KpiCard label="Alerts" value="3" sub="1 critical" intent="danger" href="/alerts" />
        <KpiCard label="Jobs running" value="412" />
        <KpiCard label="Queue" value="57" sub="12 min on average" />
      </KpiGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="CPU">
          <LineAreaChart
            ariaLabel="CPU of the two racks"
            height={240}
            categories={HOURS}
            series={[
              { name: 'Rack A', data: [32, 41, 68, 74, 61, 45] },
              { name: 'Rack B', data: [28, 30, 52, 66, 58, 39] },
            ]}
            formatValue={(value) => `${value}%`}
          />
        </SectionCard>
        <SectionCard title="Jobs by partition">
          <BarChart
            ariaLabel="Jobs by partition"
            height={240}
            categories={['cpu', 'gpu', 'bigmem']}
            series={[{ name: 'Jobs', data: [284, 96, 32] }]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
