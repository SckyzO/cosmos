// The color, the fill and the shape of a state of `NodeGrid`, for the people who name their own.

import { useState } from 'react';
import { MarkStylePicker, type MarkStyle } from '@sckyzo/cosmos-react';

export function StateStyle() {
  const [style, setStyle] = useState<MarkStyle>({
    intent: 'violet',
    fill: 'hatched',
    shape: 'square',
  });
  return <MarkStylePicker value={style} onChange={setStyle} />;
}
