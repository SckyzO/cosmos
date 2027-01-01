// Several values out of a long list: the field filters it as you type, and each pick is a tag.

import { useState } from 'react';
import { MultiSelect } from '@sckyzo/cosmos-react';

const PARTITIONS = [
  { value: 'cpu', label: 'CPU' },
  { value: 'gpu', label: 'GPU' },
  { value: 'bigmem', label: 'Large memory' },
];

export function PartitionsField() {
  const [partitions, setPartitions] = useState(['cpu']);
  return (
    <MultiSelect
      label="Partitions"
      placeholder="Pick partitions"
      options={PARTITIONS}
      value={partitions}
      onChange={setPartitions}
      maxItems={2}
      helperText="Two at most."
    />
  );
}
