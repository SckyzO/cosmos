// The rows of a settings page: the name and its explanation on one side, the control on the other.
// The function gives the ids that name a control with no label of its own.

import { useState } from 'react';
import { Checkbox, FormRow, NumberInput, Slider, TimePicker } from '@sckyzo/cosmos-react';

export function AlertSettings() {
  const [minutes, setMinutes] = useState(5);
  const [load, setLoad] = useState(80);
  const [time, setTime] = useState('08:00');
  const [weekend, setWeekend] = useState(true);
  return (
    <div className="space-y-4">
      <FormRow label="Wait" description="How long a host is silent before an alert.">
        {({ labelId, descriptionId }) => (
          <NumberInput
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
            value={minutes}
            onChange={setMinutes}
            min={1}
            max={60}
            integer
            unit="min"
          />
        )}
      </FormRow>
      <FormRow label="Load" description="Warn above this share.">
        <div className="w-48">
          <Slider
            label="Load"
            value={load}
            onChange={(value) => setLoad(Number(value))}
            formatValue={(value) => `${value}%`}
          />
        </div>
      </FormRow>
      <FormRow label="Daily report">
        {({ labelId }) => <TimePicker aria-labelledby={labelId} value={time} onChange={setTime} />}
      </FormRow>
      <FormRow label="Weekend">
        <Checkbox label="Send alerts" checked={weekend} onChange={setWeekend} />
      </FormRow>
    </div>
  );
}
