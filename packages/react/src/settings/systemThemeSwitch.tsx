// The System switch on a Theme row, shared by the Customizer's `sliders` variant and
// AppearanceSettings' `systemSwitch`. Internal to the package, not exported.

import { Toggle } from '../forms/Toggle';
import { useMediaQuery } from '../hooks/useMediaQuery';
import {
  resolveTheme,
  type CosmosSystemThemes,
  type CosmosThemeChoice,
  type CosmosThemeMeta,
  type CosmosSystemThemeMeta,
} from './appearance';
import { systemSwitchTheme } from './customizerModel';

/**
 * The state of the System switch. `shown` when it is asked for and `themes` holds System; then
 * `cards` are the other themes. While it is on (`followsSystem`), `shownTheme` is the theme the
 * system resolves to, which follows the device as it changes, so its card is the marked one.
 * `themeFor(on)` is the theme the switch sets.
 */
export const useSystemThemeSwitch = <M extends CosmosThemeMeta | CosmosSystemThemeMeta>(
  asked: boolean,
  themes: M[],
  theme: CosmosThemeChoice,
  systemThemes?: CosmosSystemThemes
) => {
  const shown = asked && themes.some((t) => t.id === 'system');
  const cards = shown ? themes.filter((t) => t.id !== 'system') : themes;
  const followsSystem = shown && theme === 'system';
  const prefersDark = useMediaQuery(followsSystem ? '(prefers-color-scheme: dark)' : null, false);
  const shownTheme = followsSystem ? resolveTheme('system', prefersDark, systemThemes) : theme;
  return {
    shown,
    cards,
    followsSystem,
    shownTheme,
    themeFor: (on: boolean) => systemSwitchTheme(on, prefersDark, systemThemes),
  };
};

/** The switch itself, at the end of the Theme heading's row. */
export const SystemThemeToggle = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) => (
  <Toggle
    size="sm"
    labelPosition="start"
    label={label}
    checked={checked}
    onChange={(on) => onChange(on)}
  />
);
