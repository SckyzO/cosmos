// The rules of a password under its field, each checked as it is typed.

import { useState } from 'react';
import { PasswordInput, PasswordPolicyChecker } from '@sckyzo/cosmos-react';

export function NewPassword() {
  const [password, setPassword] = useState('');
  return (
    <div className="space-y-2">
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <PasswordPolicyChecker
        rules={[
          { label: '12 characters at least', ok: password.length >= 12 },
          { label: 'A digit', ok: /\d/.test(password) },
          { label: 'A capital letter', ok: /[A-Z]/.test(password) },
        ]}
      />
    </div>
  );
}
