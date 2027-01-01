// Themes of your own to pick from, each drawn in small from four colors.

import { useState } from 'react';
import { PalettePicker, type PaletteMeta } from '@sckyzo/cosmos-react';

const PALETTES: PaletteMeta[] = [
  {
    id: 'day',
    label: 'Day',
    desc: 'White and gray',
    preview: { bg: '#f9fafb', surface: '#ffffff', border: '#e5e7eb', text: '#111827' },
  },
  {
    id: 'night',
    label: 'Night',
    desc: 'Black and gray',
    preview: { bg: '#0a0a0a', surface: '#171717', border: '#262626', text: '#fafafa' },
  },
];

export function ThemeSetting() {
  const [palette, setPalette] = useState('day');
  return <PalettePicker palettes={PALETTES} value={palette} onChange={setPalette} cols={2} />;
}
