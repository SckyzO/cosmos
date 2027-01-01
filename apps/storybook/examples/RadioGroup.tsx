// One choice out of a few, each with a line that explains it.

import { useState } from 'react';
import { RadioGroup } from '@sckyzo/cosmos-react';

export function UpdatePolicy() {
  const [policy, setPolicy] = useState('manual');
  return (
    <RadioGroup
      legend="Updates"
      value={policy}
      onChange={setPolicy}
      options={[
        { value: 'auto', label: 'Automatic', description: 'Installed on Sunday night.' },
        { value: 'manual', label: 'Manual', description: 'You start each one.' },
      ]}
    />
  );
}
