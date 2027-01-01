// Two series side by side for each partition; `stacked` piles them instead. A click on a bar, or
// Enter on it, says which one it was.

import { useState } from 'react';
import { BarChart } from '@sckyzo/cosmos-charts';

const PARTITIONS = ['cpu', 'gpu', 'bigmem'];
const SERIES = [
  { name: 'Done', data: [284, 96, 32] },
  { name: 'Failed', data: [12, 9, 1] },
];

export function JobsByPartition() {
  const [picked, setPicked] = useState<string>();
  return (
    <>
      <BarChart
        ariaLabel="Jobs by partition"
        categories={PARTITIONS}
        series={SERIES}
        height={280}
        onBarSelect={({ seriesIndex, categoryIndex }) => {
          const { name, data } = SERIES[seriesIndex];
          setPicked(`${PARTITIONS[categoryIndex]}, ${name.toLowerCase()}: ${data[categoryIndex]}`);
        }}
      />
      <p>{picked ?? 'Pick a bar.'}</p>
    </>
  );
}
