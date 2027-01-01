// Slides with arrows and dots. `basis` is the width of a slide: half the frame here, from 640px.

import { Card, Carousel } from '@sckyzo/cosmos-react';

export const RoomTour = () => (
  <Carousel options={{ loop: true, align: 'start' }} aria-label="The rooms">
    <Carousel.Viewport>
      {['Room 1', 'Room 2', 'Room 3'].map((room) => (
        <Carousel.Slide key={room} basis="basis-full sm:basis-1/2">
          <Card>
            <Card.Body>{room}</Card.Body>
          </Card>
        </Carousel.Slide>
      ))}
    </Carousel.Viewport>
    <Carousel.Controls />
    <Carousel.Indicators />
  </Carousel>
);
