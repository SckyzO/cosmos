// A line of a short list: an icon, a title, a state, and the page it opens.

import { Server } from 'lucide-react';
import { Card, Row } from '@sckyzo/cosmos-react';

export const RecentHosts = () => (
  <Card>
    <Row icon={Server} title="node-a01" subtitle="Paris" status="OK" href="/hosts/a01" />
    <Row icon={Server} title="node-a02" subtitle="Paris" status="CRIT" href="/hosts/a02" />
  </Card>
);
