// Files as tiles in a list, with a star and a click that opens them.

import { FileTile } from '@sckyzo/cosmos-react';

export const RecentFiles = ({ open }: { open?: (name: string) => void }) => (
  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <FileTile name="Reports" kind="folder" meta="12 files" onOpen={() => open?.('Reports')} />
    <FileTile
      name="plan.pdf"
      kind="pdf"
      meta="1.2 MB"
      defaultStarred
      onOpen={() => open?.('plan.pdf')}
    />
  </ul>
);
