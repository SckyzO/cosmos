// Buttons that belong together, joined into one block.

import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { Button, ButtonGroup } from '@sckyzo/cosmos-react';

export const Alignment = () => (
  <ButtonGroup attached aria-label="Alignment">
    <Button variant="secondary" shape="square" icon={AlignLeft} aria-label="Left" />
    <Button variant="secondary" shape="square" icon={AlignCenter} aria-label="Center" />
    <Button variant="secondary" shape="square" icon={AlignRight} aria-label="Right" />
  </ButtonGroup>
);
