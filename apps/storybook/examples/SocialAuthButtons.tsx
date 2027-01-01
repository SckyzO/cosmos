// Sign in through another account, above the form with a password. `loading` names the one waiting.

import { useState } from 'react';
import { SocialAuthButtons, type SocialProvider } from '@sckyzo/cosmos-react';

export function SignInWith({ signIn }: { signIn?: (provider: SocialProvider) => void }) {
  const [waiting, setWaiting] = useState<SocialProvider | null>(null);
  return (
    <SocialAuthButtons
      providers={['google', 'github']}
      loading={waiting}
      onProviderClick={(provider) => {
        setWaiting(provider);
        signIn?.(provider);
      }}
    />
  );
}
