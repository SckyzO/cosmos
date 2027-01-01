// The consent to cookies, asked once: the answer is kept, and the banner stays away.

import { useState } from 'react';
import { CookieBanner } from '@sckyzo/cosmos-react';

const KEY = 'cookie-consent';
const answered = () => typeof localStorage !== 'undefined' && localStorage.getItem(KEY) !== null;

export function Consent({ onSettings }: { onSettings?: () => void }) {
  const [open, setOpen] = useState(() => !answered());
  const answer = (value: 'all' | 'none') => {
    localStorage.setItem(KEY, value);
    setOpen(false);
  };
  return (
    <CookieBanner
      open={open}
      message="We use cookies to measure the audience of the site."
      onAccept={() => answer('all')}
      onDeny={() => answer('none')}
      onSettings={onSettings}
    />
  );
}
