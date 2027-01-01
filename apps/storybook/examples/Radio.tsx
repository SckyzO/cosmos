// Radio buttons laid out by hand: one `name` makes them one choice. `RadioGroup` does it from a list.

import { useState } from 'react';
import { Radio } from '@sckyzo/cosmos-react';

export function Retention() {
  const [days, setDays] = useState(30);
  return (
    <fieldset>
      <legend className="mb-2">Keep the metrics</legend>
      <div className="flex gap-6">
        {[7, 30, 90].map((option) => (
          <Radio
            key={option}
            name="retention"
            label={`${option} days`}
            checked={days === option}
            onChange={() => setDays(option)}
          />
        ))}
      </div>
    </fieldset>
  );
}
