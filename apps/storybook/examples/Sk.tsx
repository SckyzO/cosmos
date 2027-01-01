// A skeleton in the shape of what is coming. The region is `aria-busy` while it loads, and a hidden
// text says so: a skeleton alone says nothing to a screen reader.

import { Card, Sk, SkeletonText } from '@sckyzo/cosmos-react';

export const ArticleLoading = () => (
  <Card aria-busy="true">
    <Card.Body className="space-y-4">
      <span role="status" className="sr-only">
        Loading the article…
      </span>
      <Sk h="h-40" w="w-full" />
      <Sk h="h-6" w="w-2/3" />
      <SkeletonText lines={4} />
    </Card.Body>
  </Card>
);
