// The details of one thing, a name and a value per row. `mono` is for an id or a path.

import { Badge, DescriptionList } from '@sckyzo/cosmos-react';

export const HostDetails = () => (
  <DescriptionList title="node-a01" description="Compute node" inCard>
    <DescriptionList.Item label="State">
      <Badge intent="success">Up</Badge>
    </DescriptionList.Item>
    <DescriptionList.Item label="Site">Paris, rack A</DescriptionList.Item>
    <DescriptionList.Item label="Address" mono>
      10.0.4.17
    </DescriptionList.Item>
    <DescriptionList.Item label="Memory">256 GB</DescriptionList.Item>
  </DescriptionList>
);
