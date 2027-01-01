// One value between two limits, in the warning color from `warnAt` and the critical one from
// `critAt`. `StrokedGauge` and `GradientRadial` draw the same value as a dial and as a ring.

import { GradientRadial, SemiCircleGauge, StrokedGauge } from '@sckyzo/cosmos-charts';

const percent = (value: number) => `${value}%`;

export const MemoryGauges = () => (
  <div className="grid gap-6 sm:grid-cols-3">
    <SemiCircleGauge
      ariaLabel="Memory"
      label="Memory"
      value={82}
      warnAt={75}
      critAt={90}
      showZones
      formatValue={percent}
    />
    <StrokedGauge ariaLabel="Load" label="Load" value={64} formatValue={percent} />
    <GradientRadial ariaLabel="Disk" label="Disk" value={47} formatValue={percent} />
  </div>
);
