// Boxes that stand for the columns of a layout, to try its proportions before its content.

import { ColBox } from '@sckyzo/cosmos-react';

export const ThreeColumns = () => (
  <div className="grid gap-4 md:grid-cols-[1fr_3fr_1fr]">
    <ColBox label="20%" />
    <ColBox label="60%" />
    <ColBox label="20%" />
  </div>
);
