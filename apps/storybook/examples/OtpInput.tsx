// A six-digit code, one cell a digit; a pasted code fills them all. `onComplete` gets it once full.

import { useState } from 'react';
import { OtpInput } from '@sckyzo/cosmos-react';

export function SignInCode({ check }: { check?: (code: string) => Promise<boolean> }) {
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <div className="space-y-2">
      <OtpInput
        length={6}
        value={code}
        onChange={(next) => {
          setCode(next);
          setWrong(false);
        }}
        onComplete={async (full) => setWrong(check ? !(await check(full)) : false)}
        error={wrong}
        ariaLabel="Code from your app"
      />
      <p role="status">{wrong ? 'This code is not valid.' : ''}</p>
    </div>
  );
}
