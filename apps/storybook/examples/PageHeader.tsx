// The top of a page: where it is, its title, what it is about and its actions.

import { MapPin, Plus, Server } from 'lucide-react';
import { Badge, Breadcrumb, Button, PageHeader } from '@sckyzo/cosmos-react';

export const ClusterHeader = ({ addHost }: { addHost?: () => void }) => (
  <PageHeader
    as="h1"
    breadcrumb={
      <Breadcrumb items={[{ label: 'Clusters', href: '/clusters' }, { label: 'atlas' }]} />
    }
    title="atlas"
    badge={<Badge intent="success">Up</Badge>}
    description="The cluster of the research teams."
    meta={
      <div className="flex flex-wrap gap-x-6">
        <PageHeader.MetaItem icon={MapPin}>Paris</PageHeader.MetaItem>
        <PageHeader.MetaItem icon={Server}>128 hosts</PageHeader.MetaItem>
      </div>
    }
    actions={
      <Button icon={Plus} onClick={addHost}>
        Add a host
      </Button>
    }
  />
);
