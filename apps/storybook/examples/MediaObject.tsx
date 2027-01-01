// A picture beside a title and a text.

import { Server } from 'lucide-react';
import { MediaObject } from '@sckyzo/cosmos-react';

export const Partition = () => (
  <MediaObject align="center">
    <MediaObject.Image>
      <Server className="h-8 w-8" aria-hidden />
    </MediaObject.Image>
    <MediaObject.Body>
      <MediaObject.Title>GPU partition</MediaObject.Title>
      <MediaObject.Description>Eight nodes, four of them free.</MediaObject.Description>
    </MediaObject.Body>
  </MediaObject>
);
