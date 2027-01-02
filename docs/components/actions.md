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

## Split button

Storybook: [Split Button](https://sckyzo.github.io/cosmos/?path=/docs/actions-split-button--docs). Props: [SplitButton](../api/actions.md#splitbutton).

`SplitButton` is an action with an arrow beside it, which opens a menu of the other ways to do it:
Save and "Save as…", Run and "Run with options". It takes the props of a `Button`, and they go to the
action. `menu` holds the `Menu.Item`s, and `menuLabel` names the arrow, which shows no text.

```tsx
import { Menu, SplitButton } from '@sckyzo/cosmos-react';

<SplitButton
  onClick={() => save()}
  menuLabel="More ways to save"
  menu={<Menu.Item onSelect={() => saveAs()}>Save as…</Menu.Item>}
>
  Save
</SplitButton>;
```

`disabled` turns the action off and `menuDisabled` the arrow. With `loading`, the spinner is on the
action and the arrow is off. An item that can't be used stays in the menu, `disabled`, with the reason
in its `description`. For actions that have nothing to do with one another, use a
[`Menu`](overlays.md#menu).
