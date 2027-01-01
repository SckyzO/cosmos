// The part of a result that matches what was typed.

import { Highlight } from '@sckyzo/cosmos-react';

export function Results({ query = 'rack' }: { query?: string }) {
  return (
    <ul>
      {['Disk alert on rack B4', 'Fan alert on rack A2'].map((title) => (
        <li key={title}>
          <Highlight text={title} query={query} />
        </li>
      ))}
    </ul>
  );
}
