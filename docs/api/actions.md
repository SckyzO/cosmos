# Actions: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Actions group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## IconButton

An icon-only control: the end of a row (mark as read, delete, star, remove) or a
top bar's button. A 32px box around a 16px icon, muted at rest, tinted on hover, with the focus
indicator; `outline` adds a frame, `lg` is the 40px box around a 20px icon. Its icon is its
child (any `svg` takes the size); the name is required, since there is no text.

```tsx
import { IconButton } from '@sckyzo/cosmos-react';
```

[Actions/Icon Button in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/actions-icon-button--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'ghost'`, `'outline'` | `'ghost'`\* | `ghost` (default): no frame, muted at rest. `outline`: a 1px border of `--color-border`, the look of a top bar's controls. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'`\* | `md` (default) is a 32px box; `sm` is the dense control height (28px, following the density setting), for a row that is already tight; `lg` is the 40px control height (36px in compact density) around a 20px icon, the size of a top bar's controls. |
| `intent` | `'neutral'`, `'danger'` | `'neutral'`\* | `neutral` (default), or `danger`: also neutral at rest, red only on hover and focus, so a list of delete buttons does not shout. |
| `tooltip` | `boolean \| ReactNode` | – | A `Tooltip` on hover and keyboard focus. `true` shows the button's `aria-label`, so a sighted user learns what the icon does (a button named by `aria-labelledby` has none to show: give it a text); a text of its own says more, and is also read as the button's description. Default: none. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `type` | `'submit'`, `'reset'`, `'button'` | `'button'` | |

These sets of props exclude each other.

With `aria-label`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `aria-label` | `string` | **required** | What the button does, since its icon does not say it. This or `aria-labelledby` is required. |

With `aria-labelledby`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `aria-labelledby` | `string` | **required** | Id of the element whose text names the button, in place of `aria-label`. |

Also takes the other props of `<button>`.

## PageActionButton

```tsx
import { PageActionButton } from '@sckyzo/cosmos-react';
```

[Actions/Page Action Button in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/actions-page-action-button--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The text of the button. |
| `icon` | `ElementType` | – | Icon before the text: any component taking `className` (a lucide icon). None when omitted. |
| `variant` | `'outline'`, `'primary'` | `'outline'` | Emphasis. Default `outline`. |
| `intent` | `'brand'`, `'danger'` | – | Meaning. `brand` tints an `outline` with the accent, `danger` turns either variant red. Unset keeps a neutral `outline` and a brand `primary`. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button>`. |
| `type` | `'submit'`, `'reset'`, `'button'` | `'button'` | |
| `className` | `string` | – | |

Also takes the other props of `<button>`.

## PageActionIconButton

```tsx
import { PageActionIconButton } from '@sckyzo/cosmos-react';
```

[Actions/Page Action Button in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/actions-page-action-button--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ElementType` | **required** | The icon, 16px. It names nothing: give the button an `aria-label`. |
| `variant` | `'outline'`, `'primary'` | `'outline'` | Emphasis. Default `outline`. |
| `intent` | `'brand'`, `'danger'` | – | Meaning, as on `PageActionButton`. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button>`. |
| `className` | `string` | – | |
| `type` | `'submit'`, `'reset'`, `'button'` | `'button'` | |

Also takes the other props of `<button>`, except `children`.

## RefreshButton

```tsx
import { RefreshButton } from '@sckyzo/cosmos-react';
```

[Actions/Refresh Button in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/actions-refresh-button--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `refreshing` | `boolean` | `false` | Spins the icon and disables the button, while the data is on its way. |
| `autoRefreshMs` | `number` | **required** | The interval picked, in milliseconds: the `ms` of one of the `options`, `0` for off. `useAutoRefresh` holds it. |
| `onRefresh` | `() => void \| Promise<void>` | **required** | Called when the button is pressed. The component runs no timer: `useAutoRefresh` calls it at each interval. |
| `onIntervalChange` | `(ms: number) => void` | **required** | Called with the `ms` of the interval picked in the menu. |
| `options` | `RefreshOption[]` | `REFRESH_OPTIONS`\* | The intervals offered. Default `REFRESH_OPTIONS`, whose "Off" reads `labels.off`. |
| `labels` | `Partial<RefreshButtonLabels>` | – | The texts it writes, over `LabelsProvider`'s `refreshButton` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`RefreshOption`](#refreshoption-type), [`RefreshButtonLabels`](#refreshbuttonlabels-type).

### RefreshOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The interval as the menu and the button write it: `30s`. |
| `ms` | `number` | **required** | The interval in milliseconds. `0` turns the refresh off. |

### RefreshButtonLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `refresh` | `string` | `'Refresh'` | The text of the button. Default `Refresh`. |
| `chooseInterval` | `string` | `'Choose refresh interval'` | Name of the button that opens the intervals. Default `Choose refresh interval`. |
| `off` | `string` | `'Off'` | The default option that stops the refresh. Default `Off`. |

## RowActionButton

Compact action button for the right edge of table rows
or list items. Defaults to a chevron indicator suggesting navigation, pointing along the reading direction.

```tsx
import { RowActionButton } from '@sckyzo/cosmos-react';
```

[Actions/Row Action Button in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/actions-row-action-button--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | `labels.view`\* | The text. Default `labels.view`, 'View'. |
| `hideChevron` | `boolean` | `false` | Leaves out the chevron after the text, for an action that goes nowhere. |
| `labels` | `Partial<RowActionButtonLabels>` | – | The texts it writes, over `LabelsProvider`'s `rowActionButton` and the English defaults. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button>`. |
| `type` | `'submit'`, `'reset'`, `'button'` | `'button'` | |
| `className` | `string` | – | |

Also takes the other props of `<button>`.

Types: [`RowActionButtonLabels`](#rowactionbuttonlabels-type).

### RowActionButtonLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `view` | `string` | `'View'` | The text when the host gives no `children`. Default `View`. |

## StatefulSaveButton

A `Button` with 5 visual states cycling
idle → dirty → saving → saved → idle (or error on failure).

```tsx
import { StatefulSaveButton } from '@sckyzo/cosmos-react';
```

[Actions/Stateful Save Button in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/actions-stateful-save-button--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `state` | `'idle'`, `'dirty'`, `'saving'`, `'saved'`, `'error'` | **required** | Where the save is: the text, the icon and the color. The button ignores a click in `saving` and `saved`. |
| `onClick` | `() => void` | **required** | Called on a click, to save, or to save again after an `error`. |
| `labels` | `Partial<StatefulSaveButtonLabels>` | – | The texts it writes, over `LabelsProvider`'s `statefulSaveButton` and the English defaults. |
| `className` | `string` | – | Classes added to the button. |
| `type` | `'button'`, `'submit'` | `'button'` | The native button type. Default `'button'`. With `'submit'`, Enter in a field of the form submits it through the button; in `saving` and `saved` the button ignores the activation, a submit included. |
| `aria-describedby` | `string` | – | The id of the text that says why a save is blocked (a field in error, two states that look the same), written next to the button. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button>`. |

Types: [`StatefulSaveButtonLabels`](#statefulsavebuttonlabels-type).

### StatefulSaveButtonLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `save` | `string` | `'Save Changes'` | The idle and dirty states. Default `Save Changes`. |
| `saving` | `string` | `'Saving…'` | The saving state. Default `Saving…`. |
| `saved` | `string` | `'Saved'` | The saved state. Default `Saved`. |
| `retry` | `string` | `'Try again'` | The error state, what the click does next. Default `Try again`. |

## UnsavedIndicator

Small amber label shown when a form has unsaved changes.
Pair with StatefulSaveButton in a header or toolbar.

```tsx
import { UnsavedIndicator } from '@sckyzo/cosmos-react';
```

[Actions/Unsaved Indicator in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/actions-unsaved-indicator--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `visible` | `boolean` | **required** | Whether there are changes to save. Nothing is drawn while `false`. |
| `labels` | `Partial<UnsavedIndicatorLabels>` | – | The texts it writes, over `LabelsProvider`'s `unsavedIndicator` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`UnsavedIndicatorLabels`](#unsavedindicatorlabels-type).

### UnsavedIndicatorLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `unsaved` | `string` | `'Unsaved changes'` | The text. Default `Unsaved changes`. |
