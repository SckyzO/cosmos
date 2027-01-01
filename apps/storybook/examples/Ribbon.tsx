// A ribbon in the corner of a card. The card is its frame: give it `relative` and clip its corners.

import { Card, Ribbon } from '@sckyzo/cosmos-react';

export const NewPlan = () => (
  <Card className="relative overflow-hidden">
    <Ribbon position="top-end" intent="brand">
      New
    </Ribbon>
    <Card.Body>GPU nodes by the hour.</Card.Body>
  </Card>
);
