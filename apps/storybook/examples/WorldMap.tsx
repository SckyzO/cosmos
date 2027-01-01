// Countries colored by value, with a city on top. The shapes come from a file the app loads, here
// `countries-110m.json` of the `world-atlas` package, put in its public folder.

import { useEffect, useState, type ComponentProps } from 'react';
import { Spinner } from '@sckyzo/cosmos-react';
import { WorldMap } from '@sckyzo/cosmos-charts';

type Geography = ComponentProps<typeof WorldMap>['geography'];

export function UsersByCountry() {
  const [geography, setGeography] = useState<Geography>();
  useEffect(() => {
    fetch('/countries-110m.json')
      .then((response) => response.json())
      .then(setGeography);
  }, []);

  if (!geography) return <Spinner />;
  return (
    <WorldMap
      ariaLabel="Users by country"
      label="users"
      geography={geography}
      data={{ FR: 1640, DE: 2130, US: 4820 }}
      markers={[{ id: 'par', label: 'Paris', coordinates: [2.35, 48.86], value: 620 }]}
    />
  );
}
