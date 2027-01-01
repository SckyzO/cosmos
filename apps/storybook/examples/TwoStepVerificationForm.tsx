// The second step of a sign-in: a code from an app or a message, or a backup code.

import { useState } from 'react';
import { AuthLayout, TwoStepVerificationForm } from '@sckyzo/cosmos-react';

export function VerificationPage() {
  const [error, setError] = useState<string>();
  return (
    <AuthLayout subtitle="Two-step verification">
      <TwoStepVerificationForm
        sentTo="+33 6 •• •• •• 42"
        backupCode
        onSubmit={async (code, method) => {
          const response = await fetch('/api/session/verify', {
            method: 'POST',
            body: JSON.stringify({ code, method }),
          });
          if (response.ok) location.assign('/');
          else setError('This code is not valid.');
        }}
        error={error}
        onResend={() => fetch('/api/session/code', { method: 'POST' })}
        cancelHref="/sign-in"
      />
    </AuthLayout>
  );
}
