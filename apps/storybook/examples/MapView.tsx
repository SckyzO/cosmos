// Places on a map, and the same places in a list beside it. It needs `maplibre-gl` and the address
// of a map style.

import { useState } from 'react';
import { MapMarkerList, MapView, type MapMarker } from '@sckyzo/cosmos-react/map';

const SITES: MapMarker[] = [
  { id: 'par', position: [2.35, 48.86], label: 'Paris', description: '64 hosts' },
  { id: 'lyo', position: [4.84, 45.76], label: 'Lyon', description: '2 down', intent: 'danger' },
];

export function SitesMap() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
      <MapView
        markers={SITES}
        style="https://tiles.example.com/styles/light.json"
        ariaLabel="Sites"
        height={360}
        selectedId={selected}
        onSelectedIdChange={setSelected}
      />
      <MapMarkerList
        markers={SITES}
        ariaLabel="List of the sites"
        selectedId={selected}
        onSelect={setSelected}
      />
    </div>
  );
}
