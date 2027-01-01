// Lines with a person or an icon, a badge, and a page behind each.

import { Avatar, Badge, StackedList } from '@sckyzo/cosmos-react';

const MEMBERS = [
  { id: 1, name: 'Ana Ruiz', email: 'ana@example.com', admin: true },
  { id: 2, name: 'Ben Okafor', email: 'ben@example.com', admin: false },
];

export const Members = () => (
  <StackedList title="Members" card>
    {MEMBERS.map(({ id, name, email, admin }) => (
      <StackedList.Item
        key={id}
        avatar={<Avatar name={name} />}
        title={name}
        subtitle={email}
        badge={admin && <Badge intent="brand">Admin</Badge>}
        href={`/members/${id}`}
        chevron
      />
    ))}
  </StackedList>
);
