// Every setting of the theme in a drawer, for an admin or a demo.

import { useState } from 'react';
import { Palette } from 'lucide-react';
import { applyAppearance, Button, Customizer, type CustomizerValue } from '@sckyzo/cosmos-react';

const DEFAULT: CustomizerValue = { theme: 'light', accent: 'blue' };

export function ThemeCustomizer() {
  const [open, setOpen] = useState(false);
  const [look, setLook] = useState(DEFAULT);
  return (
    <>
      <Button icon={Palette} onClick={() => setOpen(true)}>
        Customize
      </Button>
      <Customizer
        open={open}
        onClose={() => setOpen(false)}
        value={look}
        defaultValue={DEFAULT}
        onChange={(next) => {
          setLook(next);
          applyAppearance(next);
        }}
      />
    </>
  );
}
