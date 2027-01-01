// The sections of a long page, beside it: the one in view is marked. Each `id` is the one of a
// section.

import { StickyScrollNav } from '@sckyzo/cosmos-react';

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'alerts', label: 'Alerts' },
];

export const SettingsPage = () => (
  <div className="grid gap-8 lg:grid-cols-[12rem_1fr]">
    <StickyScrollNav sections={SECTIONS} orientation="vertical" topOffset={80} />
    <div>
      {SECTIONS.map(({ id, label }) => (
        <section key={id} id={id} className="min-h-96">
          <h2>{label}</h2>
        </section>
      ))}
    </div>
  </div>
);
