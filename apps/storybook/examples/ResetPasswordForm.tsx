// A forgotten password: the address first, then `sent` says to look at the email. Answer the same
// way for an address you don't know.

import { useState } from 'react';
import { AuthLayout, ResetPasswordForm } from '@sckyzo/cosmos-react';

export function ResetPasswordPage() {
  const [email, setEmail] = useState<string>();
  const send = (address: string) =>
    fetch('/api/password-reset', { method: 'POST', body: JSON.stringify({ email: address }) });
  return (
    <AuthLayout subtitle="Reset your password">
      <ResetPasswordForm
        onSubmit={async (address) => {
          await send(address);
          setEmail(address);
        }}
        sent={email !== undefined}
        sentEmail={email}
        onResend={() => email && send(email)}
        signInHref="/sign-in"
      />
    </AuthLayout>
  );
}
