// An icon picked by its name among the ones you give. The value is the name, so it can be stored.

import { useState } from 'react';
import { Cpu, Database, HardDrive, Server } from 'lucide-react';
import { IconPicker } from '@sckyzo/cosmos-react';

const ICONS = { Cpu, Database, HardDrive, Server };

export function GroupIcon() {
  const [icon, setIcon] = useState('Server');
  return <IconPicker icons={ICONS} value={icon} onChange={setIcon} />;
}
