// A phone number with its country. The value is the whole number, as `+33612345678`.

import { useState } from 'react';
import { PhoneInput } from '@sckyzo/cosmos-react';

export function OnCallPhone() {
  const [phone, setPhone] = useState('');
  return (
    <PhoneInput
      label="On-call phone"
      description="For critical alerts only."
      defaultCountry="FR"
      countries={['FR', 'DE', 'GB', 'US']}
      value={phone}
      onChange={setPhone}
    />
  );
}
