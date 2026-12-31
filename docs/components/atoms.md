# Atoms

Storybook group: Atoms.

## Button

Storybook: [Button](https://sckyzo.github.io/cosmos/?path=/docs/atoms-button--docs). Props: [Button](../api/atoms.md#button).

`variant` is how loud the button is, `intent` what it means, `size` its height. `icon` takes the
icon component itself, not an element, and the button sizes it.

```tsx
import { useState } from 'react';
import { Plus, Settings, Trash2 } from 'lucide-react';
import { Button } from '@sckyzo/cosmos-react';

export function HostActions({ save }: { save: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        loading={saving}
        onClick={async () => {
          setSaving(true);
          await save().finally(() => setSaving(false));
        }}
      >
        {saving ? 'Saving…' : 'Save'}
      </Button>
      <Button variant="secondary" icon={Plus}>
        Add a host
      </Button>
      <Button variant="ghost" intent="danger" size="sm" icon={Trash2}>
        Delete
      </Button>
      <Button variant="secondary" shape="square" icon={Settings} aria-label="Settings" />
    </div>
  );
}
```

- `loading` puts a spinner in place of the icon and disables the button. The spinner is not read
  aloud, so change the label when the wait has to be heard.
- An icon alone (`shape="square"` or `"circle"`) needs an `aria-label`. For one with no frame, or
  with a tooltip, take [`IconButton`](actions.md#icon-button).
- `type` is `button` by default: give `type="submit"` to the one that submits a form.
- For a link that looks like a button, put `buttonClass()` on the link: see
  [Variants worth knowing](variants.md).
