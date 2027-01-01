// An account page, with the rules of the password under its field.

import { useState } from 'react';
import { AuthLayout, SignUpForm } from '@sckyzo/cosmos-react';

export function SignUpPage() {
  const [error, setError] = useState<string>();
  return (
    <AuthLayout subtitle="Create your account">
      <SignUpForm
        onSubmit={async (values) => {
          const response = await fetch('/api/accounts', {
            method: 'POST',
            body: JSON.stringify(values),
          });
          if (!response.ok) setError('This email already has an account.');
        }}
        error={error}
        rules={(password) => [
          { id: 'length', label: '12 characters at least', ok: password.length >= 12 },
          { id: 'digit', label: 'A digit', ok: /\d/.test(password) },
        ]}
        signInHref="/sign-in"
        termsHref="/terms"
        privacyHref="/privacy"
      />
    </AuthLayout>
  );
}
