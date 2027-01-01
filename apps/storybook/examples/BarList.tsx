// The biggest first, each with a bar as long as its value.

import { BarList } from '@sckyzo/cosmos-react';

export const DiskByProject = () => (
  <BarList
    sort="desc"
    showRank
    formatValue={(value) => `${value} TB`}
    items={[
      { id: 'climate', label: 'Climate', value: 42, href: '/projects/climate' },
      { id: 'genomics', label: 'Genomics', value: 87, href: '/projects/genomics' },
      { id: 'render', label: 'Render', value: 12, hint: 'Cleaned on Friday' },
    ]}
  />
);
