# Actions: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Actions group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../actions.md).

## RefreshButtonLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `refresh` | `string` | `'Refresh'` | The text of the button. Default `Refresh`. |
| `chooseInterval` | `string` | `'Choose refresh interval'` | Name of the button that opens the intervals. Default `Choose refresh interval`. |
| `off` | `string` | `'Off'` | The default option that stops the refresh. Default `Off`. |

## RowActionButtonLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `view` | `string` | `'View'` | The text when the host gives no `children`. Default `View`. |

## StatefulSaveButtonLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `save` | `string` | `'Save Changes'` | The idle and dirty states. Default `Save Changes`. |
| `saving` | `string` | `'Saving…'` | The saving state. Default `Saving…`. |
| `saved` | `string` | `'Saved'` | The saved state. Default `Saved`. |
| `retry` | `string` | `'Try again'` | The error state, what the click does next. Default `Try again`. |

## UnsavedIndicatorLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `unsaved` | `string` | `'Unsaved changes'` | The text. Default `Unsaved changes`. |
