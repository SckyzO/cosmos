// The same choices as `AppearanceMenu`, in a page of settings.

import { useState } from 'react';
import {
  AppearanceSettings,
  applyAppearance,
  SectionCard,
  type CosmosAccent,
  type CosmosTheme,
} from '@sckyzo/cosmos-react';

export function AppearancePage() {
  const [look, setLook] = useState<{ theme: CosmosTheme; accent: CosmosAccent }>({
    theme: 'light',
    accent: 'blue',
  });
  const change = (next: Partial<typeof look>) => {
    const changed = { ...look, ...next };
    setLook(changed);
    applyAppearance(changed);
  };
  return (
    <SectionCard title="Appearance">
      <AppearanceSettings
        {...look}
        onThemeChange={(theme) => change({ theme })}
        onAccentChange={(accent) => change({ accent })}
      />
    </SectionCard>
  );
}
