// `variant` is the emphasis and `intent` the meaning: a destructive button is a danger `primary`.
// `icon` takes the component, not an element, and `loading` disables the button while it works.

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@sckyzo/cosmos-react';

export function HostActions({ save }: { save?: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    await save?.().finally(() => setSaving(false));
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading={saving} onClick={submit}>
        Save
      </Button>
      <Button variant="secondary" icon={Plus}>
        Add a host
      </Button>
      <Button variant="ghost">Cancel</Button>
      <Button intent="danger" icon={Trash2}>
        Delete
      </Button>
      <Button variant="secondary" shape="square" icon={Trash2} aria-label="Delete" />
      <Button variant="soft" size="sm">
        Small
      </Button>
    </div>
  );
}
