// A password field with its own button to show what was typed. `autoComplete` tells the password
// manager whether to fill a password or to make a new one.

import { useState } from 'react';
import { PasswordInput } from '@sckyzo/cosmos-react';

export function PasswordFields() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  return (
    <div className="max-w-sm space-y-4">
      <PasswordInput
        label="Current password"
        required
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
      />
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        required
        description="Ten characters at least."
        error={next && next.length < 10 ? 'Too short.' : undefined}
        value={next}
        onChange={(event) => setNext(event.target.value)}
      />
    </div>
  );
}
