// The actions of a page, at the end of its header. An action with an icon alone needs a name.

import { Download, Plus, RotateCw } from 'lucide-react';
import { PageActionButton, PageActionIconButton, PageHeader } from '@sckyzo/cosmos-react';

export function HostsHeader({ onAdd, onReload }: { onAdd?: () => void; onReload?: () => void }) {
  return (
    <PageHeader
      title="Hosts"
      actions={
        <>
          <PageActionIconButton icon={RotateCw} aria-label="Reload" onClick={onReload} />
          <PageActionButton icon={Download}>Export</PageActionButton>
          <PageActionButton icon={Plus} variant="primary" onClick={onAdd}>
            Add a host
          </PageActionButton>
        </>
      }
    />
  );
}
