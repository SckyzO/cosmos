// The theme and the accent kept in `localStorage`, and read back on the next visit. The script of
// "Remember the choice" in the Appearance guide sets them before the first paint, so that a dark
// page does not flash white.

import { useEffect, useState } from 'react';
import {
  AppearanceSettings,
  applyAppearance,
  type CosmosAccent,
  type CosmosTheme,
} from '@sckyzo/cosmos-react';

type Look = { theme: CosmosTheme; accent: CosmosAccent };

const KEY = 'appearance';
const DEFAULTS: Look = { theme: 'light', accent: 'blue' };

const saved = (): Look => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return DEFAULTS; // storage blocked, or a value that is not ours
  }
};

export function SavedAppearance() {
  const [look, setLook] = useState(saved);

  useEffect(() => {
    applyAppearance(look);
    try {
      localStorage.setItem(KEY, JSON.stringify(look));
    } catch {
      // Storage blocked: the choice lasts until the page is closed.
    }
  }, [look]);

  return (
    <AppearanceSettings
      {...look}
      onThemeChange={(theme) => setLook({ ...look, theme })}
      onAccentChange={(accent) => setLook({ ...look, accent })}
    />
  );
}
