// A block of a page, with its title and its action. It draws its own skeleton, empty message and
// error with a retry, so the header stays while the data comes.

import { RefreshCw, Server } from 'lucide-react';
import { Button, SectionCard } from '@sckyzo/cosmos-react';

type HostsCardProps = {
  hosts?: string[];
  loading?: boolean;
  error?: boolean;
  reload?: () => void;
};

export const HostsCard = ({
  hosts = ['node-a01', 'node-a02'],
  loading,
  error,
  reload,
}: HostsCardProps) => (
  <SectionCard
    title="Hosts"
    desc="The ones that answered in the last minute."
    icon={Server}
    action={
      <Button size="sm" variant="secondary" icon={RefreshCw} onClick={reload}>
        Refresh
      </Button>
    }
    loading={loading}
    error={error}
    errorMessage="The hosts could not be loaded."
    onRetry={reload}
    empty={hosts.length === 0}
  >
    <ul className="space-y-1">
      {hosts.map((host) => (
        <li key={host}>{host}</li>
      ))}
    </ul>
  </SectionCard>
);
