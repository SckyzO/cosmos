// Rows of fields to add and remove: here the headers a webhook sends. `update` replaces one row,
// and `label` names its fields.

import { useState } from 'react';
import { Input, Repeater } from '@sckyzo/cosmos-react';

type Header = { name: string; value: string };

export function WebhookHeaders() {
  const [headers, setHeaders] = useState<Header[]>([{ name: 'X-Source', value: 'atlas' }]);
  return (
    <Repeater
      value={headers}
      onChange={setHeaders}
      create={() => ({ name: '', value: '' })}
      rowLabel={(header, index) => header.name || `Header ${index + 1}`}
      max={10}
      labels={{ add: 'Add a header', empty: 'No header' }}
    >
      {(header, { label, update }) => (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            aria-label={`Name, ${label}`}
            value={header.name}
            onChange={(event) => update({ ...header, name: event.target.value })}
          />
          <Input
            aria-label={`Value, ${label}`}
            value={header.value}
            onChange={(event) => update({ ...header, value: event.target.value })}
          />
        </div>
      )}
    </Repeater>
  );
}
