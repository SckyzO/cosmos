// Several choices out of a few. The value is the list of what is checked.

import { useState } from 'react';
import { CheckboxGroup } from '@sckyzo/cosmos-react';

export function AlertChannels() {
  const [channels, setChannels] = useState(['email']);
  return (
    <CheckboxGroup
      legend="Send alerts by"
      value={channels}
      onChange={setChannels}
      options={[
        { value: 'email', label: 'Email' },
        { value: 'sms', label: 'SMS', description: 'Critical alerts only.' },
        { value: 'webhook', label: 'Webhook' },
      ]}
      error={channels.length === 0 ? 'Pick one at least.' : undefined}
    />
  );
}
