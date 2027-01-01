// A button that goes from light to dark. `applyAppearance` puts the theme on `<html>`.

import { useState } from 'react';
import { applyAppearance, ThemeToggle } from '@sckyzo/cosmos-react';

export function ThemeButton() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  return (
    <ThemeToggle
      theme={theme}
      themes={['light', 'dark']}
      onChange={(next) => {
        setTheme(next);
        applyAppearance({ theme: next, accent: 'blue' });
      }}
    />
  );
}
