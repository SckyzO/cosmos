// A choice in a menu, for a filter or a view. In a form, use `Select`.

import { useState } from 'react';
import { ArrowDownAZ, Clock } from 'lucide-react';
import { Dropdown } from '@sckyzo/cosmos-react';

export function SortMenu() {
  const [order, setOrder] = useState('recent');
  return (
    <Dropdown
      label="Sort by"
      value={order}
      onChange={setOrder}
      options={[
        { value: 'recent', label: 'Most recent', icon: Clock },
        { value: 'name', label: 'Name', icon: ArrowDownAZ },
      ]}
    />
  );
}
