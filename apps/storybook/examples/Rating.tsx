// Stars to pick, and the average of everyone beside it.

import { useState } from 'react';
import { Rating } from '@sckyzo/cosmos-react';

export function Review() {
  const [stars, setStars] = useState(0);
  return (
    <div className="flex flex-col items-start gap-2">
      <Rating label="Your rating" value={stars} onChange={setStars} />
      <Rating label="Average" value={4.5} allowHalf readOnly showValue count="128 ratings" />
    </div>
  );
}
