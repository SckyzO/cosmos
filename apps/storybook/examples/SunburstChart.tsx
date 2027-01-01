// A whole split in parts, and each part again. A click on a sector selects its path.

import { useState } from 'react';
import { SunburstChart } from '@sckyzo/cosmos-charts';

export function DiskTree() {
  const [path, setPath] = useState<string[]>([]);
  return (
    <>
      <SunburstChart
        ariaLabel="Disk by project"
        height={280}
        data={[
          {
            name: 'Genomics',
            children: [
              { name: 'Raw', value: 52 },
              { name: 'Results', value: 35 },
            ],
          },
          { name: 'Climate', value: 42 },
        ]}
        formatValue={(value) => `${value} TB`}
        selected={path}
        onSelect={setPath}
      />
      <p>{path.join(' / ') || 'All projects'}</p>
    </>
  );
}
