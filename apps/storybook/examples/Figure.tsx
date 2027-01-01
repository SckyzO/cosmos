// An image with its caption. `alt` says what the image shows, for those who can't see it.

import { Figure } from '@sckyzo/cosmos-react';

export const RoomPhoto = () => (
  <Figure
    src="/images/room-1.jpg"
    alt="Two rows of racks, the left one lit in blue"
    caption="Room 1 after the move."
    size="lg"
    radius="lg"
  />
);
