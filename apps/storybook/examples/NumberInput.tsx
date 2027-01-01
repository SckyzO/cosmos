// A number with its unit and its two buttons, kept between `min` and `max`.

import { useId, useState } from 'react';
import { NumberInput } from '@sckyzo/cosmos-react';

export function CoresField() {
  const id = useId();
  const [cores, setCores] = useState(8);
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block">
        Cores
      </label>
      <NumberInput id={id} value={cores} onChange={setCores} min={1} max={128} integer />
    </div>
  );
}
