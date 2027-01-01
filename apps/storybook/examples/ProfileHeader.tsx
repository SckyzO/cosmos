// The top of the page of a person: the cover, the photo, a few figures and what one can do.

import { Badge, Button, ProfileHeader } from '@sckyzo/cosmos-react';

export const MemberHeader = ({ onMessage }: { onMessage?: () => void }) => (
  <ProfileHeader
    cover="/images/cover.jpg"
    avatar={{ name: 'Ana Ruiz', src: '/images/ana.jpg' }}
    name="Ana Ruiz"
    headline="Head of operations"
    badges={<Badge intent="success">Active</Badge>}
    stats={[
      { label: 'Projects', value: 12 },
      { label: 'Jobs', value: '4,821' },
    ]}
    actions={<Button onClick={onMessage}>Message</Button>}
  />
);
