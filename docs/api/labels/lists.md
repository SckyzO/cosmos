# Lists: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Lists group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../lists.md).

## ChecklistLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `list` | `string` | `'Steps'` | Name of the list of the steps left, when the host gives no `aria-label`. Default `Steps`. |
| `done` | `string` | `'Done:'` | Read before the facts of the steps done. Default `Done:`. |
| `step` | `(step: number, state: string) => string` | `Step 2, next:` | Read before the title of a step left, from its number and its state. Default `Step 2, next:`. |
| `active` | `string` | `'next'` | The state of the `active` step. Default `next`. |
| `pending` | `string` | `'to do'` | The state of a `pending` step. Default `to do`. |
| `running` | `string` | `'running'` | The state of a `running` step. Default `running`. |
| `failed` | `string` | `'failed'` | The state of a `failed` step. Default `failed`. |

## CommentLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `reply` | `string` | `'Reply'` | Reply action. Default `Reply`. |
| `edit` | `string` | `'Edit'` | Edit action. Default `Edit`. |
| `delete` | `string` | `'Delete'` | Delete action. Default `Delete`. |
| `internal` | `string` | `'Internal note'` | Mark on an `internal` comment. Default `Internal note`. |
| `edited` | `string` | `'edited'` | Mark after the time of an edited comment. Default `edited`. |
| `replyPlaceholder` | `string` | `'Write a reply…'` | Placeholder of the reply field. Default `Write a reply…`. |
| `replySubmit` | `string` | `'Post reply'` | Submit button of the reply composer. Default `Post reply`. |
| `editSubmit` | `string` | `'Save'` | Submit button of the edit composer. Default `Save`. |
| `cancel` | `string` | `'Cancel'` | Cancel button of both composers. Default `Cancel`. |
| `replyField` | `(author: string) => string` | `Reply to <author>` | Accessible name of the reply field. Default `Reply to <author>`. |
| `editField` | `string` | `'Edit comment'` | Accessible name of the edit field. Default `Edit comment`. |
| `replies` | `(author: string) => string` | `Replies to <author>` | Accessible name of the list of replies. Default `Replies to <author>`. |
| `showReplies` | `(hidden: number) => string` | `Show 3 more replies` | The button that unfolds the replies past `maxReplies`. Default `Show 3 more replies`. |
| `showEarlierReplies` | `(hidden: number) => string` | `Show 3 earlier replies` | The same button with `keepReplies="last"`, where the folded replies are the older ones. Default `Show 3 earlier replies`. |
| `hideReplies` | `string` | `'Show fewer replies'` | The same button once they are unfolded. Default `Show fewer replies`. |

## CommentComposerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modeLabel` | `string` | `'Type of message'` | Accessible name of the modes' control. Default `Type of message`. |
| `internalNotice` | `string` | `'Internal note: only your team sees this.'` | Said, and announced when the mode changes, while an `internal` mode is selected. Default `Internal note: only your team sees this.` |
| `field` | `string` | `'Comment'` | Accessible name of the field when the host passes no `label`. Default `Comment`. |
| `placeholder` | `string` | `'Write a comment…'` | Placeholder of the field. Default `Write a comment…`. |
| `submit` | `string` | `'Comment'` | The submit button. Default `Comment`. |
| `cancel` | `string` | `'Cancel'` | The Cancel button, shown with `onCancel`. Default `Cancel`. |
| `count` | `(length: number, max: number) => string` | `12 / 1000` | The counter shown with `maxLength`, from the characters typed and the limit. Default `12 / 1000`. |

## FileTileLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `shared` | `string` | `'Shared'` | The badge of a shared file, given `shared`. Default `Shared`. |
| `star` | `(name: string) => string` | `Star report.pdf` | Name of the star button, given the file's name. Default `Star report.pdf`. |

## NotificationRowLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `unread` | `string` | `'Unread:'` | Read out before the title of an unread row. Default `Unread:`. |
| `crit` | `string` | `'CRIT'` | The badge of a `danger` row when the host gives no `badgeLabel`. Default `CRIT`. |
| `warn` | `string` | `'WARN'` | The badge of a `warning` row. Default `WARN`. |
| `info` | `string` | `'INFO'` | The badge of an `info` row. Default `INFO`. |
| `ok` | `string` | `'OK'` | The badge of a `success` row. Default `OK`. |

## OutcomeListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `list` | `string` | `'Results'` | Name of the list, when the host gives no `aria-label`. Default `Results`. |
| `pending` | `string` | `'Waiting'` | The state of a `pending` row. Default `Waiting`. |
| `running` | `string` | `'Running'` | The state of a `running` row. Default `Running`. |
| `done` | `string` | `'Done'` | The state of a `done` row. Default `Done`. |
| `failed` | `string` | `'Failed'` | The state of a `failed` row. Default `Failed`. |
| `beforeDetail` | `(state: string) => string` | `Failed:` | Read before the `detail` of a row, from its state. Default `Failed:`. |

## StackedListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `selectAll` | `string` | `'Select all'` | Name of the select-all checkbox of a selection bar (`StackedList.Header`). Default `Select all`. |
| `select` | `string` | `'Select'` | The word a row's checkbox is named with, before the title: `Select Ana Ruiz`. When the box does something else than pick the row, say it (`Mark done:` for a task). Default `Select`. |
| `unread` | `string` | `'Unread:'` | Read before the title of an unread row. Default `Unread:`. |
| `star` | `string` | `'Star'` | The word a row's star is named with, before the title: `Star Ana Ruiz`. Default `Star`. |
| `moreActions` | `string` | `'More actions'` | Name of the menu a phone folds the row's actions into. Default `More actions`. |
