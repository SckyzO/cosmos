// A value read every second, over the last minute. `generator` gives the next one.

import { RealtimeChart } from '@sckyzo/cosmos-charts';

export const LiveLoad = ({ read = () => 50 + Math.random() * 30 }: { read?: () => number }) => (
  <RealtimeChart
    ariaLabel="Load, live"
    height={220}
    generator={read}
    intervalMs={1000}
    windowSize={60}
    min={0}
    max={100}
    warnThreshold={75}
    critThreshold={90}
    formatValue={(value) => `${Math.round(value)}%`}
  />
);
