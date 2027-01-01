// The theme, the accent and the density, behind a button of the top bar. `applyAppearance` puts
// them on `<html>`; keep the choice where the app keeps its settings.

import { useState } from 'react';
import {
  AppearanceMenu,
  applyAppearance,
  type CosmosAccent,
  type CosmosDensity,
  type CosmosTheme,
} from '@sckyzo/cosmos-react';

type Look = { theme: CosmosTheme; accent: CosmosAccent; density: CosmosDensity };

export function Appearance() {
  const [look, setLook] = useState<Look>({ theme: 'light', accent: 'blue', density: 'default' });
  const change = (next: Partial<Look>) => {
    const changed = { ...look, ...next };
    setLook(changed);
    applyAppearance(changed);
  };
  return (
    <AppearanceMenu
      {...look}
      onThemeChange={(theme) => change({ theme })}
      onAccentChange={(accent) => change({ accent })}
      onDensityChange={(density) => change({ density })}
    />
  );
}
