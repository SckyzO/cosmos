// Free values as tags: Enter or a comma adds what is typed. `validate` refuses a value.

import { useState } from 'react';
import { TagInput } from '@sckyzo/cosmos-react';

export function Recipients() {
  const [emails, setEmails] = useState(['ana@example.com']);
  return (
    <TagInput
      label="Recipients"
      placeholder="Add an address"
      value={emails}
      onChange={setEmails}
      validate={(text) => text.includes('@')}
      invalidMessage="Enter an address with an @."
      suggestions={['ben@example.com', 'chloe@example.com']}
      maxTags={5}
    />
  );
}
