# Feedback: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Feedback group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../feedback.md).

## AlertBannerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dismiss` | `string` | `'Dismiss alert'` | Name of the close button, shown with `onDismiss`. Default `Dismiss alert`. |

## AnnouncementBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dismiss` | `string` | `'Dismiss announcement'` | Name of the close button, shown with `dismissible`. Default `Dismiss announcement`. |

## CookieBannerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'We use cookies'` | The title when the host gives none. Default `We use cookies`. |
| `settings` | `string` | `'Cookie settings'` | The settings button, shown with `onSettings`. Default `Cookie settings`. |
| `deny` | `string` | `'Deny all'` | The deny button, shown with `onDeny`. Default `Deny all`. |
| `accept` | `string` | `'Accept all'` | The accept button. Default `Accept all`. |

## EmptyStateLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'No data'` | The title when the host gives none. Default `No data`. |

## ErrorStateLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Something went wrong.'` | The title when the host gives none. Default `Something went wrong.` |
| `retry` | `string` | `'Try again'` | The retry button, shown with `onRetry`. Default `Try again`. |

## LoadingStateLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Loading…'` | The line next to the spinner when the host gives none. Default `Loading…` |

## NotificationCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dismiss` | `string` | `'Dismiss notification'` | Name of the close button, shown with `onDismiss`. Default `Dismiss notification`. |

## ProgressBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `free` | `string` | `'Free'` | What is left on the track of a segmented bar, when `free.label` is not given. Default `Free`. |
| `steps` | `(done: number, total: number) => string` | `2 of 6` | The value of a bar of `steps`, read and written beside it. Default `2 of 6`. |

## RatingLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `group` | `string` | `'Rating'` | Name of the group of stars when the host gives no `label`. Default `Rating`. |
| `rated` | `(value: number, max: number) => string` | `Rated 4.5 out of 5` | Name of a read-only rating with no `label`. Default `Rated 4.5 out of 5`. |
| `ratedSubject` | `(subject: string, value: number, max: number) => string` | `Product: 4.5 out of 5` | Name of a read-only rating, from its `label`. Default `Product: 4.5 out of 5`. |
| `star` | `(value: number) => string` | `1 star` | Name of the star (or half star) that picks `value`. Default `1 star`, `3.5 stars`. |

## ToasterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `close` | `string` | `'Close toast'` | Name of the close button of a toast. Default `Close toast`. |
| `region` | `string` | `'Notifications'` | Name of the region that holds the toasts, before the hotkey. Default `Notifications`. |

## TooltipHelpLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Help'` | Name of the help button. Default `Help`. |
| `info` | `string` | `'More information'` | Name of the button when `icon="info"`. Default `More information`. |
