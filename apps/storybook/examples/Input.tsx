// A field with its label, a hint and an icon. `error` takes the place of a valid state: a red border
// and the message under the field.

import { useState } from 'react';
import { Mail } from 'lucide-react';
import { Input } from '@sckyzo/cosmos-react';

export function EmailField() {
  const [email, setEmail] = useState('');
  const wrong = email !== '' && !email.includes('@');
  return (
    <Input
      label="Email"
      type="email"
      icon={Mail}
      placeholder="ana@example.com"
      description="Where the alerts are sent."
      error={wrong ? 'Enter an address with an @.' : undefined}
      value={email}
      onChange={(event) => setEmail(event.target.value)}
    />
  );
}
