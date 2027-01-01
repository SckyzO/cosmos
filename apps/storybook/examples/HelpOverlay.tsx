// The keyboard shortcuts of the app, opened with `?`.

import { HelpOverlay, Kbd } from '@sckyzo/cosmos-react';

export const Shortcuts = () => (
  <>
    <p>
      Press <Kbd>?</Kbd> for the shortcuts.
    </p>
    <HelpOverlay hotkey="?">
      <HelpOverlay.Section title="Navigation">
        <HelpOverlay.Shortcut keys={['G', 'H']} description="Go to the hosts" />
        <HelpOverlay.Shortcut keys={['G', 'A']} description="Go to the alerts" />
      </HelpOverlay.Section>
      <HelpOverlay.Section title="Actions">
        <HelpOverlay.Shortcut keys="/" description="Search" />
      </HelpOverlay.Section>
    </HelpOverlay>
  </>
);
