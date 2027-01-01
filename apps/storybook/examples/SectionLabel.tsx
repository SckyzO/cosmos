// A small heading over a list. `as` gives it its level in the page.

import { SectionLabel } from '@sckyzo/cosmos-react';

export const Racks = () => (
  <section className="space-y-2">
    <SectionLabel as="h3">Racks</SectionLabel>
    <ul>
      <li>Rack A</li>
      <li>Rack B</li>
    </ul>
  </section>
);
