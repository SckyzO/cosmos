// The labels of a host, each with a button that removes it.

import { useState } from 'react';
import { Tag } from '@sckyzo/cosmos-react';

export function HostTags() {
  const [tags, setTags] = useState(['gpu', 'paris', 'production']);
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Tag key={tag} onRemove={() => setTags(tags.filter((other) => other !== tag))}>
          {tag}
        </Tag>
      ))}
    </div>
  );
}
