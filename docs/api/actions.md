# Actions: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Actions group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## IconButton

An icon-only control: the end of a row (mark as read, delete, star, remove) or a
top bar's button. A 32px box around a 16px icon, muted at rest, tinted on hover, with the focus
indicator; `outline` adds a frame, `lg` is the 40px box around a 20px icon. Its icon is its
child (any `svg` takes the size); the name is required, since there is no text.

A button with an icon alone. Its name is read by a screen reader: say what it does.

```tsx
import { Trash2 } from 'lucide-react';
import { IconButton } from '@sckyzo/cosmos-react';

export const DeleteHost = ({ onDelete }: { onDelete?: () => void }) => (
  <IconButton aria-label="Delete node-a01" intent="danger" tooltip onClick={onDelete}>
    <Trash2 />
  </IconButton>
);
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

The actions of a page, at the end of its header. An action with an icon alone needs a name.

```tsx
import { Download, Plus, RotateCw } from 'lucide-react';
import { PageActionButton, PageActionIconButton, PageHeader } from '@sckyzo/cosmos-react';

export function HostsHeader({ onAdd, onReload }: { onAdd?: () => void; onReload?: () => void }) {
  return (
    <PageHeader
      title="Hosts"
      actions={
        <>
          <PageActionIconButton icon={RotateCw} aria-label="Reload" onClick={onReload} />
          <PageActionButton icon={Download}>Export</PageActionButton>
          <PageActionButton icon={Plus} variant="primary" onClick={onAdd}>
            Add a host
          </PageActionButton>
        </>
      }
    />
  );
}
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

Used in the example of [`PageActionButton`](#pageactionbutton).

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

A reload now, and one every so often: the menu beside the button picks the interval. `useAutoRefresh` runs the timer, and remembers the interval under the key you give it.

```tsx
import { useState } from 'react';
import { RefreshButton, useAutoRefresh } from '@sckyzo/cosmos-react';

export function AlertsRefresh({ load = async () => {} }: { load?: () => Promise<void> }) {
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => {
    setRefreshing(true);
    return load().finally(() => setRefreshing(false));
  };
  const { autoRefreshMs, onIntervalChange } = useAutoRefresh('alerts', refresh);
  return (
    <RefreshButton
      refreshing={refreshing}
      onRefresh={refresh}
      autoRefreshMs={autoRefreshMs}
      onIntervalChange={onIntervalChange}
    />
  );
}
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

The action at the end of each row of a table.

```tsx
import { DataTable, RowActionButton } from '@sckyzo/cosmos-react';

const JOBS = [
  { id: 4821, name: 'train-gpt' },
  { id: 4822, name: 'render-04' },
];

export function JobsTable({ open }: { open?: (id: number) => void }) {
  return (
    <DataTable
      aria-label="Jobs"
      rows={JOBS}
      columns={[{ key: 'name', label: 'Job', render: (job) => job.name }]}
      rowKey={(job) => job.id}
      renderRowAction={(job) => (
        <RowActionButton aria-label={`Open ${job.name}`} onClick={() => open?.(job.id)}>
          Open
        </RowActionButton>
      )}
    />
  );
}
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

A save button that says where the save is: nothing to save, changes, saving, saved or failed.

```tsx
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

Used in the example of [`StatefulSaveButton`](#statefulsavebutton).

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
