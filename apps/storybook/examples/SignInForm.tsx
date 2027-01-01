// A sign-in page. `onSubmit` may return a promise: the button waits for it. Say what went wrong in
// `error`.

import { useState } from 'react';
import { AuthLayout, SignInForm } from '@sckyzo/cosmos-react';

export function SignInPage() {
  const [error, setError] = useState<string>();
  return (
    <AuthLayout subtitle="Sign in to your cluster">
      <SignInForm
        onSubmit={async ({ email, password, remember }) => {
          const response = await fetch('/api/session', {
            method: 'POST',
            body: JSON.stringify({ email, password, remember }),
          });
          if (response.ok) location.assign('/');
          else setError('The email or the password is not right.');
        }}
        error={error}
        onForgotPassword={() => location.assign('/reset-password')}
        signUpHref="/sign-up"
      />
    </AuthLayout>
  );
}
