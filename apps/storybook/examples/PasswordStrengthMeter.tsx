// How strong a password is, from 0 to 4. The app computes the score, here from its length and the
// kinds of characters in it.

import { useState } from 'react';
import { PasswordInput, PasswordStrengthMeter } from '@sckyzo/cosmos-react';

const score = (password: string) =>
  [password.length >= 8, password.length >= 12, /\d/.test(password), /\W/.test(password)].filter(
    Boolean
  ).length;

export function PasswordField() {
  const [password, setPassword] = useState('');
  return (
    <div className="space-y-2">
      <PasswordInput
        label="Password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <PasswordStrengthMeter score={score(password)} />
    </div>
  );
}
