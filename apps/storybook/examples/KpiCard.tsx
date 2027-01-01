// A figure with its unit, how it changed and a small line of its last values.

import { Cpu } from 'lucide-react';
import { KpiCard, TrendDelta } from '@sckyzo/cosmos-react';
import { Sparkline } from '@sckyzo/cosmos-charts';

export const CpuCard = () => (
  <KpiCard
    label="CPU"
    value="62%"
    sub="Mean of 128 hosts"
    icon={Cpu}
    iconIntent="brand"
    delta={<TrendDelta value={8.2} goodDirection="down" label="since yesterday" />}
    chart={<Sparkline data={[48, 52, 51, 57, 55, 60, 62]} ariaLabel="CPU over the last hour" />}
  />
);
