// A field that filters its options as you type, and keeps the value of the one picked. `secondary`
// is a second line on an option.

import { useState } from 'react';
import { Combobox } from '@sckyzo/cosmos-react';

const HOSTS = [
  { value: 'a01', label: 'node-a01', secondary: 'Paris' },
  { value: 'a02', label: 'node-a02', secondary: 'Paris' },
  { value: 'b01', label: 'node-b01', secondary: 'Lyon' },
];

export function HostField() {
  const [host, setHost] = useState('');
  return (
    <Combobox
      label="Host"
      placeholder="Search a host"
      options={HOSTS}
      value={host}
      onChange={setHost}
      helperText={host ? `Picked: ${host}` : undefined}
    />
  );
}
