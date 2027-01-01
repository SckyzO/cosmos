// Radio buttons laid out by hand: one `name` makes them one choice. `RadioGroup` does it from a list.

import { useState } from 'react';
import { Radio } from '@sckyzo/cosmos-react';

export function Retention() {
  const [days, setDays] = useState(30);
  return (
    <fieldset className="space-y-2">
      <legend>Keep the metrics</legend>
      {[7, 30, 90].map((option) => (
        <Radio
          key={option}
          name="retention"
          label={`${option} days`}
          checked={days === option}
          onChange={() => setDays(option)}
        />
      ))}
    </fieldset>
  );
}
