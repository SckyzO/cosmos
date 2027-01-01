// A choice between a few looks, each a card with a small preview.

import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { OptionPicker } from '@sckyzo/cosmos-react';

export function ViewSetting() {
  const [view, setView] = useState('grid');
  return (
    <OptionPicker
      cols={2}
      value={view}
      onChange={setView}
      options={[
        {
          id: 'grid',
          label: 'Grid',
          desc: 'One card a host.',
          preview: <LayoutGrid className="h-8 w-8" aria-hidden />,
        },
        {
          id: 'list',
          label: 'List',
          desc: 'One line a host.',
          preview: <List className="h-8 w-8" aria-hidden />,
        },
      ]}
    />
  );
}
