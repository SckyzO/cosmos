// Pictures in full screen, opened by a button of yours. The page holds `open`, and the viewer moves
// from one picture to the next by itself.

import { useState } from 'react';
import { Button, Lightbox } from '@sckyzo/cosmos-react';

const PHOTOS = [
  {
    src: '/images/room-1.jpg',
    alt: 'Room 1, two rows of racks',
    caption: 'Room 1 before the move',
  },
  { src: '/images/room-2.jpg', alt: 'Room 2, still empty', caption: 'Room 2' },
];

export function RoomViewer() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        See the photos
      </Button>
      <Lightbox items={PHOTOS} open={open} onOpenChange={setOpen} thumbnails />
    </>
  );
}
