// The people on a thing, the first ones shown and the rest counted in a button.

import { useState } from 'react';
import { AvatarGroup } from '@sckyzo/cosmos-react';

const PEOPLE = ['Ana Ruiz', 'Ben Okafor', 'Chloe Martin', 'Dan Weiss', 'Eva Lind', 'Finn Berg'];

export function Assignees() {
  const [all, setAll] = useState(false);
  return (
    <AvatarGroup
      aria-label="Assignees"
      avatars={PEOPLE.map((name) => ({ name }))}
      max={all ? PEOPLE.length : 4}
      onOverflowClick={() => setAll(true)}
    />
  );
}
