// A person's photo, or their initials without one, with their presence; then a team, cut at three.

import { Avatar, AvatarGroup } from '@sckyzo/cosmos-react';

const TEAM = ['Ana Ruiz', 'Ben Okafor', 'Chloe Martin', 'Dan Weiss', 'Eva Lind'];

export const Team = () => (
  <div className="flex items-center gap-4">
    <Avatar name="Ana Ruiz" src="/images/ana.jpg" status="online" />
    <AvatarGroup max={3} size="sm" avatars={TEAM.map((name) => ({ name }))} />
  </div>
);
