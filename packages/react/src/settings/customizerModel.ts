// The pure parts of the Customizer's `sliders` variant, kept apart from the component so they run
// in Node. Internal to the package, not exported.

import { resolveTheme, type CosmosSystemThemes, type CosmosThemeChoice } from './appearance';

/**
 * Where a slider of stops sits: `at`, the stop of `value`, and `reference`, the stop of the value
 * Reset returns to (none when the list does not hold it). A value the list does not hold sits on
 * the reference, or on the first stop, since a handle has to be somewhere.
 */
export const sliderStops = <T extends string>(
  stops: readonly { id: T }[],
  value: T | undefined,
  reference: T | undefined
): { at: number; reference: number | undefined } => {
  const stopOf = (id: T | undefined) => {
    const index = stops.findIndex((stop) => stop.id === id);
    return index < 0 ? undefined : index;
  };
  const referenceStop = stopOf(reference);
  return { at: stopOf(value) ?? referenceStop ?? 0, reference: referenceStop };
};

/**
 * The theme the System switch sets: `system` when it turns on; when it turns off, the theme the
 * system resolves to right now (`systemThemes`, by `prefersDark`), so the page does not change.
 */
export const systemSwitchTheme = (
  on: boolean,
  prefersDark: boolean,
  systemThemes?: CosmosSystemThemes
): CosmosThemeChoice => (on ? 'system' : resolveTheme('system', prefersDark, systemThemes));
