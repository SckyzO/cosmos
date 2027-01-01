// A choice between two to five short options, all in view. The type of the value follows the
// options.

import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { SegmentedControl } from '@sckyzo/cosmos-react';

type View = 'grid' | 'list';

export function ViewSwitch() {
  const [view, setView] = useState<View>('grid');
  return (
    <SegmentedControl<View>
      aria-label="View"
      value={view}
      onChange={setView}
      options={[
        { value: 'grid', label: 'Grid', icon: LayoutGrid },
        { value: 'list', label: 'List', icon: List },
      ]}
    />
  );
}
