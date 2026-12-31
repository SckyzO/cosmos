# Actions

Storybook group: Actions.

## Icon button

Storybook: [Icon Button](https://sckyzo.github.io/cosmos/?path=/docs/actions-icon-button--docs). Props: [IconButton](../api/actions.md#iconbutton).

`IconButton` is a button that shows an icon alone. The icon is its child, an element, and its name is
`aria-label`, which TypeScript asks for. `tooltip` shows that name on hover and keyboard focus.

```tsx
import { ExternalLink, Trash2 } from 'lucide-react';
import { IconButton } from '@sckyzo/cosmos-react';

<>
  <IconButton aria-label="Open in Grafana" tooltip onClick={() => window.open('/grafana')}>
    <ExternalLink />
  </IconButton>
  <IconButton aria-label="Delete web-01" intent="danger" size="sm">
    <Trash2 />
  </IconButton>
</>;
```
