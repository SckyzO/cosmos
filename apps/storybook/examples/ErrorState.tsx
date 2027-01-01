// The three states of a block that loads: waiting, failed with a way to try again, and there.

import { useCallback, useEffect, useState } from 'react';
import { ErrorState, LoadingState } from '@sckyzo/cosmos-react';

const fetchHosts = () =>
  fetch('/api/hosts').then((response) => response.json() as Promise<string[]>);

export function Hosts() {
  const [hosts, setHosts] = useState<string[] | 'failed'>();
  const load = useCallback(() => {
    fetchHosts().then(setHosts, () => setHosts('failed'));
  }, []);
  useEffect(load, [load]);

  if (hosts === undefined) return <LoadingState message="Loading the hosts" />;
  if (hosts === 'failed')
    return (
      <ErrorState
        message="The hosts could not be loaded"
        description="Check your connection."
        onRetry={() => {
          setHosts(undefined);
          load();
        }}
      />
    );
  return (
    <ul>
      {hosts.map((host) => (
        <li key={host}>{host}</li>
      ))}
    </ul>
  );
}
