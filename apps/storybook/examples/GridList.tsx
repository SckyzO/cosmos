// Cards in a grid, with two actions at the foot of each.

import { Mail, Phone } from 'lucide-react';
import { GridList } from '@sckyzo/cosmos-react';

const TEAM = [
  { name: 'Ana Ruiz', role: 'Operations', email: 'ana@example.com', phone: '+33100000001' },
  { name: 'Ben Okafor', role: 'Network', email: 'ben@example.com', phone: '+33100000002' },
];

export const TeamCards = () => (
  <GridList cols={2}>
    {TEAM.map(({ name, role, email, phone }) => (
      <GridList.Card key={name}>
        <div className="p-4">
          <h3>{name}</h3>
          <p>{role}</p>
        </div>
        <GridList.Footer>
          <GridList.FooterAction index={0} href={`mailto:${email}`}>
            <Mail className="h-4 w-4" aria-hidden /> Email
          </GridList.FooterAction>
          <GridList.FooterAction index={1} href={`tel:${phone}`}>
            <Phone className="h-4 w-4" aria-hidden /> Call
          </GridList.FooterAction>
        </GridList.Footer>
      </GridList.Card>
    ))}
  </GridList>
);
