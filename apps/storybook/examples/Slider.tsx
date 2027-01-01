// A value on a line, or two for a range: give a pair of numbers.

import { useState } from 'react';
import { Slider, type SliderValue } from '@sckyzo/cosmos-react';

export function Limits() {
  const [load, setLoad] = useState<SliderValue>(80);
  const [range, setRange] = useState<SliderValue>([18, 27]);
  return (
    <div className="space-y-6">
      <Slider label="Load" value={load} onChange={setLoad} formatValue={(value) => `${value}%`} />
      <Slider
        label="Temperature"
        min={10}
        max={40}
        value={range}
        onChange={setRange}
        formatValue={(value) => `${value} °C`}
      />
    </div>
  );
}
