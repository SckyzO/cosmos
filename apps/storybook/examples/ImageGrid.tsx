// Photos in a grid, and the one clicked in full screen.

import { useState } from 'react';
import { ImageGrid, Lightbox } from '@sckyzo/cosmos-react';

const PHOTOS = [
  { src: '/images/room-1.jpg', alt: 'Room 1, two rows of racks' },
  { src: '/images/room-2.jpg', alt: 'Room 2, still empty' },
];

export function RoomPhotos() {
  const [index, setIndex] = useState<number>();
  return (
    <>
      <ImageGrid>
        {PHOTOS.map(({ src, alt }, position) => (
          <ImageGrid.Item key={src} onClick={() => setIndex(position)}>
            <img src={src} alt={alt} />
          </ImageGrid.Item>
        ))}
      </ImageGrid>
      <Lightbox
        items={PHOTOS}
        open={index !== undefined}
        onOpenChange={() => setIndex(undefined)}
        index={index}
        onIndexChange={setIndex}
      />
    </>
  );
}
