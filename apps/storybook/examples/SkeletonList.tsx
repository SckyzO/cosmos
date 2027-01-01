// The skeletons ready made: a list, a table, and a person with two lines of text.

import { SkeletonAvatarText, SkeletonList, SkeletonTable } from '@sckyzo/cosmos-react';

export const PageLoading = () => (
  <div aria-busy="true" className="space-y-6">
    <span role="status" className="sr-only">
      Loading…
    </span>
    <SkeletonAvatarText lines={2} />
    <SkeletonList rows={3} showAction />
    <SkeletonTable rows={5} cols={4} />
  </div>
);
