# Overlays: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Overlays group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../overlays.md).

## CommandPaletteLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dialog` | `string` | `'Command palette'` | Name of the dialog when the host gives no `label`. Default `Command palette`. |
| `close` | `string` | `'Close'` | Name of the close button of the input. Default `Close`. |

## CommandPaletteTriggerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Search…'` | The text of the field-like button. Below `sm` it is read out only. Default `Search…`. |

## ConfirmationModalLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Unsaved changes'` | The title when the host gives none. Default `Unsaved changes`. |
| `message` | `string` | `'You have unsaved changes. What would you like to do?'` | The message when the host gives none. Default `You have unsaved changes. What would you like to do?` |
| `stay` | `string` | `'Stay'` | The button that closes the dialog and changes nothing. Default `Stay`. |
| `discard` | `string` | `'Discard'` | The button that calls `onDiscard`. Default `Discard`. |
| `save` | `string` | `'Save & go'` | The button that calls `onSave`. Default `Save & go`. |
| `requireText` | `(text: string) => string` | `Type "name" to confirm` | Label of the field that gates the discard button, from the `requireText`. Default `Type "name" to confirm`. |
| `close` | `string` | `'Close'` | Name of the close icon. Default `Close`. |

## DrawerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `close` | `string` | `'Close drawer'` | Name of the close buttons (the header's and the one on the scrim). Default `Close drawer`. |

## DropdownLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Select…'` | The trigger's text when nothing is selected and the host gives no `placeholder` or `label`. Default `Select…`. |

## HelpOverlayLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Keyboard shortcuts'` | The title when the host gives none. Default `Keyboard shortcuts`. |
| `close` | `string` | `'Close keyboard shortcuts'` | Name of the close button. Default `Close keyboard shortcuts`. |
| `closeHintBefore` | `string` | `'Press'` | The words before the Esc key in the footer hint. Default `Press`. |
| `closeHintAfter` | `string` | `'to close'` | The words after the Esc key in the footer hint. Default `to close`. |
| `then` | `string` | `'then'` | Between the two combos of a sequence (`g` then `h`). Default `then`. |

## ModalLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `close` | `string` | `'Close modal'` | Name of the close button of `Modal.Header`. Default `Close modal`. |
| `confirm` | `string` | `'OK'` | The primary button of `Modal.Alert`. Default `OK`. |

## NotificationsPanelLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `(count: string, muted: boolean) => string` | `Notifications` | Name of the trigger. `count` is the number as the badge shows it (`9999+` past 9999) and '' when there is none. Default `Notifications`, `Notifications (muted), 12`. |
| `panel` | `string` | `'Notifications'` | Name of the panel. Default `Notifications`. |
| `markAllRead` | `string` | `'Mark all as read'` | The button of the header, shown with `onMarkAllRead`. Default `Mark all as read`. |
| `emptyTitle` | `string` | `'No active alerts'` | The title of `Empty` when the host gives none. Default `No active alerts`. |
| `emptySubtitle` | `string` | `'All systems nominal.'` | The line under it when the host gives none. Default `All systems nominal.` |

## UserMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `string` | `'User menu for'` | Read out before the user's name in the trigger's name. Default `User menu for`. |
| `menu` | `string` | `'User menu'` | Name of the menu. Default `User menu`. |
