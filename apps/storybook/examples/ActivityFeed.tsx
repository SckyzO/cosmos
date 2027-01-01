// What happened lately, the newest first.

import { Rocket, UserPlus } from 'lucide-react';
import { ActivityFeed, RelativeTime } from '@sckyzo/cosmos-react';

export const ProjectActivity = () => (
  <ActivityFeed>
    <ActivityFeed.Item
      icon={Rocket}
      intent="success"
      timestamp={<RelativeTime value="2027-01-01T14:20:00Z" />}
    >
      Ana deployed version 2.4
    </ActivityFeed.Item>
    <ActivityFeed.Item
      icon={UserPlus}
      intent="info"
      timestamp={<RelativeTime value="2026-12-31T09:05:00Z" />}
    >
      Ben joined the project
    </ActivityFeed.Item>
  </ActivityFeed>
);
