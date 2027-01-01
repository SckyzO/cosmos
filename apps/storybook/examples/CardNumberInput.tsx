// The three fields of a card on their own, for a layout of yours. `CardFields` joins them into one.

import { useState } from 'react';
import { CardCvcInput, CardExpiryInput, CardNumberInput } from '@sckyzo/cosmos-react';

export function CardInputs() {
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  return (
    <div className="space-y-4">
      <CardNumberInput label="Card number" value={number} onChange={setNumber} />
      <div className="grid grid-cols-2 gap-4">
        <CardExpiryInput label="Expiry date" value={expiry} onChange={setExpiry} />
        <CardCvcInput label="Security code" value={cvc} onChange={setCvc} />
      </div>
    </div>
  );
}
