// A box that ticks all the others, half ticked when only some are. For a plain list of options, use
// `CheckboxGroup`.

import { useState } from 'react';
import { Checkbox } from '@sckyzo/cosmos-react';

const HOSTS = ['node-a01', 'node-a02', 'node-b01'];

export function HostPicker() {
  const [picked, setPicked] = useState(['node-a01']);
  const all = picked.length === HOSTS.length;
  return (
    <div className="flex flex-col items-start gap-2">
      <Checkbox
        label="All the hosts"
        description={`${picked.length} of ${HOSTS.length} picked`}
        checked={all}
        indeterminate={picked.length > 0 && !all}
        onChange={() => setPicked(all ? [] : HOSTS)}
      />
      {HOSTS.map((host) => (
        <Checkbox
          key={host}
          className="ms-6"
          label={host}
          checked={picked.includes(host)}
          onChange={(checked) =>
            setPicked(checked ? [...picked, host] : picked.filter((name) => name !== host))
          }
        />
      ))}
    </div>
  );
}
