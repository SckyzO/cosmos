// One option on its own, on or off. For a choice between several, use `OptionPicker`.

import { useState } from 'react';
import { OptionCard } from '@sckyzo/cosmos-react';

export function BetaSetting() {
  const [beta, setBeta] = useState(false);
  return (
    <OptionCard
      id="beta"
      label="Beta features"
      desc="New pages before everyone else."
      active={beta}
      onClick={() => setBeta(!beta)}
    />
  );
}
