// A card with its parts. `Card.Header`, `Card.Body` and `Card.Footer` pad themselves, so the card
// takes no padding of its own. For a block of a page with a title, use `SectionCard`.

import { Badge, Button, Card } from '@sckyzo/cosmos-react';

export const ClusterCard = ({ open }: { open?: () => void }) => (
  <Card padding="none">
    <Card.Header>
      <h2 className="font-semibold">atlas</h2>
      <Badge intent="success">Up</Badge>
    </Card.Header>
    <Card.Body>128 hosts in Paris, four of them down.</Card.Body>
    <Card.Footer>
      <Button size="sm" variant="secondary" onClick={open}>
        Open
      </Button>
    </Card.Footer>
  </Card>
);
