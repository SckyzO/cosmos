// The accent color of the app. The id goes on `<html>` as `data-accent`, where the theme reads it.

import { useState } from 'react';
import { AccentPicker, COSMOS_ACCENTS } from '@sckyzo/cosmos-react';

export function AccentSetting() {
  const [accent, setAccent] = useState('blue');
  return (
    <AccentPicker
      colors={COSMOS_ACCENTS}
      value={accent}
      onChange={(id) => {
        setAccent(id);
        document.documentElement.dataset.accent = id;
      }}
    />
  );
}
