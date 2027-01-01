// One theme as a card. `PalettePicker` lays several out and keeps the choice.

import { PaletteCard } from '@sckyzo/cosmos-react';

export const CurrentTheme = ({ onChange }: { onChange?: () => void }) => (
  <PaletteCard
    meta={{
      id: 'night',
      label: 'Night',
      desc: 'Black and gray',
      preview: { bg: '#0a0a0a', surface: '#171717', border: '#262626', text: '#fafafa' },
    }}
    active
    onClick={onChange}
  />
);
