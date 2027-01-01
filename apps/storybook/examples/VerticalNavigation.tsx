// The sections of a settings page, beside it. `active` marks the one in view.

import { useState } from 'react';
import { Bell, Key, User } from 'lucide-react';
import { Badge, VerticalNavigation } from '@sckyzo/cosmos-react';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'keys', label: 'API keys', icon: Key },
  { id: 'alerts', label: 'Alerts', icon: Bell, badge: <Badge>3</Badge> },
];

export function SettingsNavigation() {
  const [section, setSection] = useState('profile');
  return (
    <VerticalNavigation aria-label="Settings">
      {SECTIONS.map(({ id, label, icon, badge }) => (
        <VerticalNavigation.Item
          key={id}
          href={`#${id}`}
          icon={icon}
          badge={badge}
          active={section === id}
          onClick={() => setSection(id)}
        >
          {label}
        </VerticalNavigation.Item>
      ))}
    </VerticalNavigation>
  );
}
