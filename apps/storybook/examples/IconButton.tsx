// A button with an icon alone. Its name is read by a screen reader: say what it does.

import { Trash2 } from 'lucide-react';
import { IconButton } from '@sckyzo/cosmos-react';

export const DeleteHost = ({ onDelete }: { onDelete?: () => void }) => (
  <IconButton aria-label="Delete node-a01" intent="danger" tooltip onClick={onDelete}>
    <Trash2 />
  </IconButton>
);
