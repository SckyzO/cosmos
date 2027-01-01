// A save button that says where the save is: nothing to save, changes, saving, saved or failed.

import { useState } from 'react';
import { Input, StatefulSaveButton, UnsavedIndicator, type SaveState } from '@sckyzo/cosmos-react';

export function ClusterName({ save = async () => {} }: { save?: (name: string) => Promise<void> }) {
  const [name, setName] = useState('atlas');
  const [state, setState] = useState<SaveState>('idle');
  const submit = async () => {
    setState('saving');
    try {
      await save(name);
      setState('saved');
    } catch {
      setState('error');
    }
  };
  return (
    <div className="space-y-3">
      <Input
        label="Cluster name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setState('dirty');
        }}
      />
      <div className="flex items-center gap-3">
        <StatefulSaveButton state={state} onClick={submit} />
        <UnsavedIndicator visible={state === 'dirty'} />
      </div>
    </div>
  );
}
