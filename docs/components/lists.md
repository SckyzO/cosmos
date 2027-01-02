# Lists

Storybook group: Lists, with the upload components of Forms that go with the file tiles and the
notifications panel of Overlays that goes with the notification row.

The words these components write ("Select", "Star", "Unread:", "More actions", "Shared") are their
`labels`: `<StackedList.Item labels={{ star: 'Favori' }} />` for one, or the `stackedList`, `checklist`,
`outcomeList` and `fileTile` keys of `LabelsProvider` for every one; see [Translating](../guides/translating.md).

## Stacked list rows

Storybook: [Stacked List](https://sckyzo.github.io/cosmos/?path=/docs/lists-stacked-list--docs).

`StackedList.Item` also serves a triage list (a mail inbox, a notifications page). The host keeps
all of the state: the list holds no selection, no read flags and no open row of its own. Props:
[`StackedList`](../api/lists.md#stackedlist), [`StackedList.Item`](../api/lists.md#stackedlistitem).

```tsx
import { Archive, Trash2 } from 'lucide-react';
import { StackedList } from '@sckyzo/cosmos-react';

<StackedList card>
  <StackedList.Header
    checked={picked.size === mails.length}
    indeterminate={picked.size > 0 && picked.size < mails.length}
    onCheckedChange={(on) => setPicked(on ? new Set(ids) : new Set())}
    actions={picked.size > 0 && <BulkButtons />}
  >
    {picked.size > 0 ? `${picked.size} selected` : 'Inbox'}
  </StackedList.Header>
  {mails.map((m) => (
    <StackedList.Item
      key={m.id}
      title={m.from}
      timestamp={m.time}
      description={m.text}
      unread={m.unread}
      selected={m.id === openId}
      onClick={() => open(m.id)}
      checked={picked.has(m.id)}
      onCheckedChange={(on) => pick(m.id, on)}
      starred={m.starred}
      onStarredChange={(starred) => star(m.id, starred)}
      actions={[
        { label: 'Archive', icon: Archive, onSelect: () => archive(m.id) },
        { label: 'Delete', icon: Trash2, intent: 'danger', onSelect: () => remove(m.id) },
      ]}
    />
  ))}
</StackedList>;
```

- `unread` adds no background tint: the open and the picked rows already use one. The bar of the
  `selected` row is 3px wide.
- A picked row takes a light accent tint. The star toggle has `aria-pressed`; a set star always
  shows, an empty one shows when the row is hovered or has focus.
- The `actions` take the place of the `timestamp` and take no pointer until they are shown: a tap
  near the time, on a touch screen that still reports hover, lands on the row and not on an action
  nobody can see. Below `sm` their "More actions" menu sits next to the star. A `timestamp` ends at
  the end of the row, in a row with or without content after it.
- `checked` or `onCheckedChange` makes `StackedList.Header` a selection bar.
- Nothing is nested. The title is the row's one link (`href`) or button (`onClick`), stretched over
  the row; the checkbox, the star and the actions are its siblings, above it. Each control is one tab
  stop, in the order they sit on the line: checkbox, title, actions, star. Every control is named
  after the row, so a list of them reads "Archive Ana Ruiz", "Star Ana Ruiz".
- `density="compact"` adds to the page's density setting, which still scales the rows.
- A bare list gets no inset from its container: give its rows and its header a `className` such as
  `px-4`, as in a `SplitView` pane. A `card` list insets them itself.

**`onClick` moved.** On a `StackedList.Item` it used to land on the `<li>`, with no keyboard access.
It is now the handler of the title, which becomes a button (and with `href`, the link's handler).
The title stretches over the whole row, so a click anywhere on it still reaches `onClick`, on the
description, the avatar, the time or the `meta` as much as on the title itself. The exceptions are
the controls drawn above it: the checkbox, the star, the actions (and the "More actions" menu they
fold into) and what `trailing` holds. A click on one of them goes to that control and no longer
reaches `onClick`: a handler that must see those clicks belongs on your own wrapper.

## Checklist

Storybook: [Checklist](https://sckyzo.github.io/cosmos/?path=/docs/lists-checklist--docs).

`Checklist` shows steps to work through in any order. The ones done fold into one line, their
`fact`s joined by " · ". The host keeps the state and gives each step its `status`, the same as
[`StepMark`](navigation.md#step-mark)'s. Props: [`Checklist`](../api/lists.md#checklist).

```tsx
import { Button, Checklist } from '@sckyzo/cosmos-react';

<Checklist
  steps={[
    { id: 'drain', title: 'Drain', status: 'done', fact: 'Drained 2 h ago' },
    {
      id: 'record',
      title: 'Write down the repair',
      status: 'active',
      description: 'A note, or a logbook entry',
      action: <Button size="sm">Add a note</Button>,
    },
    { id: 'resume', title: 'Resume', statusLabel: 'blocked', description: 'After the repair note' },
  ]}
/>;
```

- A screen reader hears the number and the state before each title ("Step 2, next: Write down the
  repair").
- From 40rem wide, the list's own width and not the screen's, the action is at the end of the row;
  below, it goes under the text. The list has no width of its own to give a parent that shrinks to its
  content (`items-start`, an inline flex): give it one there, such as `className="w-full"`.
- A step that becomes `done` leaves the list with its action. If that button had the focus, move the
  focus yourself, to the next step's button for instance.

## Outcome list

Storybook: [Outcome List](https://sckyzo.github.io/cosmos/?path=/docs/lists-outcome-list--docs).

`OutcomeList` shows what an action did, one row per item it ran on. The host keeps the state. Props:
[`OutcomeList`](../api/lists.md#outcomelist).

```tsx
import { Button, OutcomeList, ProgressBar } from '@sckyzo/cosmos-react';

<ProgressBar value={1} max={3} intent="success" size="sm" aria-label="Servers done" />
<OutcomeList
  aria-label="Servers"
  items={[
    { id: 'web-01', name: 'web-01', status: 'done', detail: 'Back in 42 s' },
    {
      id: 'web-02',
      name: 'web-02',
      status: 'failed',
      detail: 'No answer after 5 minutes',
      action: (
        <Button variant="secondary" size="xs" aria-label="Retry web-02" onClick={() => retry('web-02')}>
          Retry
        </Button>
      ),
    },
    { id: 'web-03', name: 'web-03', status: 'pending', detail: 'Batch 2 of 2, at 14:05' },
  ]}
/>
```

- A screen reader hears the state before the detail ("Failed: No answer after 5 minutes").
- The names share one column, so the marks line up. Below 24rem, the list's own width and not the
  screen's, the detail goes under the name. The list has no width of its own to give a parent that
  shrinks to its content: give it one there, such as `className="w-full"`.
- If a click takes an `action` button away, move the focus yourself.
- For files on their way up, with a size and a progress, use `UploadQueue`; for steps to work through,
  [`Checklist`](#checklist).

## Files and uploads

Storybook: [File Tile](https://sckyzo.github.io/cosmos/?path=/docs/lists-file-tile--docs), [Grid List](https://sckyzo.github.io/cosmos/?path=/docs/lists-grid-list--docs), [Upload Queue](https://sckyzo.github.io/cosmos/?path=/docs/forms-upload-queue--docs), [Dropzone](https://sckyzo.github.io/cosmos/?path=/docs/forms-dropzone--docs).

`FileTile` is one file or folder, in a grid or in a list. The preview of a tile is 128px. Props:
[`FileTile`](../api/lists.md#filetile).

```tsx
import { FileTile, GridList } from '@sckyzo/cosmos-react';

<GridList cols={4}>
  <FileTile
    name="Q3 report.pdf"
    kind="pdf"
    meta="2.4 MB · Edited yesterday"
    defaultStarred
    onOpen={() => open(file)}
    actions={<FileMenu file={file} />}
  />
</GridList>;
```

`UploadQueue` lists uploads in progress, failed and done in one card. A row says its status in text
first, and a polite live region announces the rows that finish or fail. Pair it with a `Dropzone`
set to `hideFileList`. Props: [`UploadQueue`](../api/forms.md#uploadqueue),
[`Dropzone`](../api/forms.md#dropzone).

```tsx
import { Dropzone, UploadQueue } from '@sckyzo/cosmos-react';

<Dropzone multiple hideFileList accept=".pdf,.png" maxSize={25 * 1024 * 1024}
  onFilesAdded={(files) => files.forEach(upload)}
  onReject={(rejections) => report(rejections)} />
<UploadQueue items={uploads} onRetry={retry} onRemove={cancelOrDismiss} />
```

## Comments

Storybook: [Comment Thread](https://sckyzo.github.io/cosmos/?path=/docs/lists-comment-thread--docs).

`CommentThread`, `Comment` and `CommentComposer` build the discussion under a record (a ticket, a
task, an order). The host owns the data: the components keep only which replies are unfolded and
which composer is open. Props: [`CommentThread`](../api/lists.md#commentthread),
[`Comment`](../api/lists.md#comment), [`CommentComposer`](../api/lists.md#commentcomposer).

```tsx
import { Comment, CommentComposer, CommentThread } from '@sckyzo/cosmos-react';

<CommentThread composer={<CommentComposer onSubmit={(text) => add(text)} />}>
  {comments.map((c) => (
    <Comment
      key={c.id}
      author={c.author}
      role={c.role}
      time={<time dateTime={c.createdAt}>{format(c.createdAt)}</time>}
      edited={c.edited}
      variant={c.internal ? 'internal' : 'default'}
      text={c.text}
      onReply={(text) => reply(c.id, text)}
      onEdit={c.mine ? (text) => edit(c.id, text) : undefined}
      onDelete={c.mine ? () => remove(c.id) : undefined}
      replies={c.replies.map((r) => (
        <Comment key={r.id} author={r.author} text={r.text} />
      ))}
    />
  ))}
</CommentThread>;
```

- In the composers that Reply and Edit open, Cancel and Escape return the focus to the button that
  opened them.
- A thread line runs from just under the parent's avatar, at its centre, to the end of the last
  reply (or of the open composer, or of the fold button), and the replies start where the parent's
  text does.
- An action shows only when its callback is given, so a host lets people edit only their own
  comments.
- The `maxLength` counter is linked to the field, so it is read with it.
- The host can refuse a comment, and the text then stays to be fixed:

  ```tsx
  import { CommentComposer } from '@sckyzo/cosmos-react';

  <CommentComposer
    maxLength={1000}
    error={error}
    onChange={() => setError(undefined)}
    onSubmit={async (text) => {
      try {
        await save(text);
      } catch (e) {
        setError(messageOf(e));
        throw e; // keeps the text
      }
    }}
  />;
  ```

- With `submitOnEnter`, a touch screen is one with `pointer: coarse`, whatever the width, and
  `aria-keyshortcuts` follows.
- An `internal` mode of `modes` (`{ value: 'note', label: 'Internal note', internal: true }`) also
  shows a lock.

## Notifications

Storybook: [Notification Row](https://sckyzo.github.io/cosmos/?path=/docs/lists-notification-row--docs), [Notifications Panel](https://sckyzo.github.io/cosmos/?path=/docs/overlays-notifications-panel--docs).

`NotificationRow` is the row of the topbar panel taken out of it, for a notifications page:
`NotificationsPanel.Item` renders one and adds only `closeOnClick`. The row reads no context. Props:
[`NotificationRow`](../api/lists.md#notificationrow).

```tsx
import { MessageSquare } from 'lucide-react';
import { NotificationRow } from '@sckyzo/cosmos-react';

<NotificationRow
  intent="info"
  icon={MessageSquare}
  title="Ana Costa commented on “Q3 rollout plan”"
  subtitle="“Can we move the cutover to Thursday?”"
  time="5 min ago"
  unread
  onClick={() => open(notification)}
/>;
```

- Give every row of a list the same `actions`, so the badges line up. In a panel an action does not
  close it. The actions are centred on the badge's line, not on the middle of the row, and the last
  one ends where the badge of a row without actions does.
- The stories draw the actions with the package's internal icon button: a 32px box around a 16px
  icon, muted at rest, tinted on hover, and for a delete the red only on hover and focus, so six
  rows do not show six red icons. It is not exported; an `<button>` with those classes, or your own
  `Button` with `variant="ghost"`, does the same.
- `interactive={false}` is for a notification such as "The export is done": `onClick` is not called,
  and in a panel a click on the row leaves the panel open. Compute it from the data, row by row:
  `interactive={Boolean(n.href)}`.

### A notifications page

The page owns the notifications and what to show of them. The recipe in the `Lists/Notification
Row` stories (`Page`, and `PageOnAPhone` at the `mobile` viewport) is a `Card` with the filter
`Tabs` (the strip `DataTable` uses for its status tabs, with a count in each), "Mark all as read" in
the header, and the rows in a list:

```tsx
import { CheckCheck, MailOpen, Trash2 } from 'lucide-react';
import { Button, Card, NotificationRow, Tabs } from '@sckyzo/cosmos-react';

<Card padding="none">
  <Card.Header>
    <h2>Notifications</h2>
    <Button
      variant="ghost"
      size="sm"
      icon={CheckCheck}
      disabled={unread === 0}
      onClick={markAllRead}
    >
      Mark all as read
    </Button>
  </Card.Header>
  <Tabs value={filter} onChange={(next) => setFilter(next === 'unread' ? 'unread' : 'all')}>
    <Tabs.List className="px-4">
      <Tabs.Trigger value="all" badge={notices.length}>
        All
      </Tabs.Trigger>
      <Tabs.Trigger value="unread" badge={unread}>
        Unread
      </Tabs.Trigger>
    </Tabs.List>
  </Tabs>
  <ul role="list" className="divide-y divide-[var(--color-border)]">
    {shown.map((n) => (
      <li key={n.id}>
        <NotificationRow
          intent={n.intent}
          icon={n.icon}
          title={n.title}
          time={n.time}
          unread={n.unread}
          onClick={() => open(n)}
          actions={
            <>
              <Button
                variant="ghost"
                shape="square"
                size="sm"
                icon={MailOpen}
                aria-label={`Mark as read: ${n.title}`}
                onClick={() => markRead(n.id)}
              />
              <Button
                variant="ghost"
                intent="danger"
                shape="square"
                size="sm"
                icon={Trash2}
                aria-label={`Delete: ${n.title}`}
                onClick={() => remove(n.id)}
              />
            </>
          }
        />
      </li>
    ))}
  </ul>
</Card>;
```

- The filter is data: `shown` is `notices` or its unread ones, and the counts come from the
  host, as on the `DataTable` tabs. Show an `EmptyState` when the filtered list is empty.
- A row that an action removes, or a button that disables itself ("Mark all as read" once nothing
  is unread), takes the focus with it. Keep an element that stays mounted around the list
  (`tabIndex={-1}`) and focus it after the action, as the story does.
- The row's text truncates to one line and the actions keep their place, down to 375px.
