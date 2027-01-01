// A text of several lines that grows with what is typed, up to eight, and counts its characters.

import { useState } from 'react';
import { Textarea } from '@sckyzo/cosmos-react';

export function IncidentNote() {
  const [note, setNote] = useState('');
  return (
    <Textarea
      label="What happened"
      value={note}
      onChange={(event) => setNote(event.target.value)}
      autoResize
      maxRows={8}
      maxLength={500}
      showCount
    />
  );
}
