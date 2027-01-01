// A color as a hexadecimal code, typed or picked, with a few ready.

import { useState } from 'react';
import { ColorInput } from '@sckyzo/cosmos-react';

export function LabelColorField() {
  const [color, setColor] = useState('#2563eb');
  return (
    <ColorInput
      label="Color"
      value={color}
      onChange={setColor}
      presets={[
        { value: '#2563eb', label: 'Blue' },
        { value: '#0d9488', label: 'Teal' },
      ]}
    />
  );
}
