// A few colors to pick from, as buttons that say which one is picked.

import { useState } from 'react';
import { ColorSwatch } from '@sckyzo/cosmos-react';

const COLORS = [
  { hex: '#2563eb', label: 'Blue' },
  { hex: '#0d9488', label: 'Teal' },
  { hex: '#e11d48', label: 'Rose' },
];

export function LabelColor() {
  const [color, setColor] = useState('#2563eb');
  return (
    <div role="group" aria-label="Color of the label" className="flex gap-2">
      {COLORS.map(({ hex, label }) => (
        <ColorSwatch
          key={hex}
          hex={hex}
          label={label}
          active={color === hex}
          onClick={() => setColor(hex)}
        />
      ))}
    </div>
  );
}
