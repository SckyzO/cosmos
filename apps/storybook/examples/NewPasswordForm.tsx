// The page the email of a forgotten password opens. `view` says where it is: the form, a link that
// is too old, or done.

import { useState } from 'react';
import { AuthLayout, NewPasswordForm } from '@sckyzo/cosmos-react';

export function NewPasswordPage({ token = '' }: { token?: string }) {
  const [view, setView] = useState<'form' | 'expired' | 'done'>('form');
  return (
    <AuthLayout subtitle="Choose a new password">
      <NewPasswordForm
        view={view}
        onSubmit={async (password) => {
          const response = await fetch('/api/password', {
            method: 'PUT',
            body: JSON.stringify({ token, password }),
          });
          setView(response.ok ? 'done' : 'expired');
        }}
        requestHref="/reset-password"
        signInHref="/sign-in"
      />
    </AuthLayout>
  );
}
