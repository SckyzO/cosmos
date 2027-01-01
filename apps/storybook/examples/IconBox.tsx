// An icon on a tinted square, at the start of a title.

import { Database } from 'lucide-react';
import { IconBox } from '@sckyzo/cosmos-react';

export const StorageTitle = () => (
  <div className="flex items-center gap-3">
    <IconBox icon={Database} />
    <h2>Storage</h2>
  </div>
);
