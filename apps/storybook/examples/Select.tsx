// A native select the app controls: `onChange` gets the event, and `placeholder` shows while nothing
// is picked.

import { useState } from 'react';
import { Select } from '@sckyzo/cosmos-react';

export function SiteSelect() {
  const [site, setSite] = useState('');
  return (
    <Select
      label="Site"
      placeholder="Pick a site"
      options={[
        { value: 'paris', label: 'Paris' },
        { value: 'lyon', label: 'Lyon' },
      ]}
      value={site}
      onChange={(event) => setSite(event.target.value)}
    />
  );
}
