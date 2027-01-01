# Lists

Storybook group: Lists, with the upload components of Forms that go with the file tiles and the
notifications panel of Overlays that goes with the notification row.

The words these components write ("Select", "Star", "Unread:", "More actions", "Shared") are their
`labels`: `<StackedList.Item labels={{ star: 'Favori' }} />` for one, or the `stackedList`, `checklist`,
`outcomeList` and `fileTile` keys of `LabelsProvider` for every one; see [Translating](../guides/translating.md).

## Stacked list rows

Storybook: [Stacked List](https://sckyzo.github.io/cosmos/?path=/docs/lists-stacked-list--docs).

`StackedList.Item` is a row with an avatar, a title and a subtitle. For a triage list (a mail inbox,
a notifications page) it also takes the state of the row, and the host keeps all of it: the list
holds no selection, no read flags and no open row of its own.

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

- `unread` has three values. `true` is a bold title, a dot in the start gutter and "Unread" for a
  screen reader; `false` is a lighter title; left out, the row looks as it always did. Set it on every
  row of an inbox so the titles stay aligned. There is no background tint: the open and the picked
  rows already use one.
- `selected` is the row open in a master-detail layout, not a picked row. The title takes
  `aria-current`, and the row a tint and a 3px bar at its start edge.
- `checked` / `defaultChecked` / `onCheckedChange` add a checkbox at the start of the row, named
  "Select" followed by the title. `labels.select` changes that word when the box does not pick the
  row: `labels={{ select: 'Mark done:' }}` on a task list reads "Mark done: Review the copy". A picked row
  takes a light accent tint. `starred` /
  `defaultStarred` / `onStarredChange` add a star toggle (`aria-pressed`, named "Star" and the title);
  a set star always shows, an empty one shows when the row is hovered or has focus. All three follow
  the controlled and uncontrolled pattern of the other components.
- `actions` is data: `label`, `icon`, `onSelect`, and `intent="danger"` or `disabled` when needed.
  On a wide screen they are icon buttons in place of the `timestamp`, transparent until the row is
  hovered or has focus. They stay in the tab order and the accessibility tree the whole time, so a
  keyboard reaches them, but they take no pointer until they are shown: a tap near the time, on a
  touch screen that still reports hover, lands on the row and not on an action nobody can see.
  Below `sm`, and on a screen with no hover, they fold into one "More actions" menu next to the
  star. `trailing` stays for anything else. A `timestamp` ends at the end of the row, in a row with
  or without content after it.
- `StackedList.Header` becomes a selection bar when it gets `checked` or `onCheckedChange`: a
  select-all checkbox (mixed with `indeterminate`), the count as its children, and `actions` at the
  end for the bulk buttons. It does not wrap, so make those icon-only on a phone.
- Nothing is nested. The title is the row's one link (`href`) or button (`onClick`), stretched over
  the row; the checkbox, the star and the actions are its siblings, above it. Each control is one tab
  stop, in the order they sit on the line: checkbox, title, actions, star. Every control is named
  after the row, so a list of them reads "Archive Ana Ruiz", "Star Ana Ruiz".
- `as="ol"` makes the list an ordered one, for rows whose order counts. It draws no number: give the
  items a `rank`, or a [`StepMark`](navigation.md#step-mark) as their `avatar`. `density="compact"`
  puts 8px above and below each row in place of 20px (12px in a triage list), with titles in a regular
  weight; it adds to the page's density setting, which still scales the rows.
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

`Checklist` shows steps to work through in any order. The ones done fold into one line, a tick and
the `fact` of each joined by " · "; the ones left are an ordered list under it, each with its number
among all the steps. The host keeps the state and gives each step its `status`, the same as
[`StepMark`](navigation.md#step-mark)'s.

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

- `fact` defaults to the step's `title`; `null`, `false` or an empty string leaves the step out of the
  line. `doneAction` puts a
  control at the end of that line.
- A screen reader hears the number and the state before each title ("Step 2, next: Write down the
  repair"). `statusLabel` replaces the word for a state of your own, such as "blocked".
- The description of a `failed` step is red. `mark` replaces the mark, with a `StepMark` of another
  status for instance.
- From 40rem wide, the list's own width and not the screen's, the action is at the end of the row;
  below, it goes under the text. The list has no width of its own to give a parent that shrinks to its
  content (`items-start`, an inline flex): give it one there, such as `className="w-full"`.
- A step that becomes `done` leaves the list with its action. If that button had the focus, move the
  focus yourself, to the next step's button for instance.

## Outcome list

Storybook: [Outcome List](https://sckyzo.github.io/cosmos/?path=/docs/lists-outcome-list--docs).

`OutcomeList` shows what an action did, one row per item it ran on: the `name`, a mark for its
`status` (`pending`, `running`, `done` or `failed`), a `detail` and an `action`, such as Retry on a row
that failed. The host keeps the state.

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
  `statusLabel` replaces the word for a state of your own, such as "Skipped".
- The list announces nothing as its rows change. Write the tally in a `role="status"` of your own,
  once every row has ended.
- The detail of a `failed` row is red.
- The names share one column, so the marks line up. Below 24rem, the list's own width and not the
  screen's, the detail goes under the name. The list has no width of its own to give a parent that
  shrinks to its content: give it one there, such as `className="w-full"`.
- Name each action after its item (`aria-label="Retry web-02"`). If a click takes its button away,
  move the focus yourself.
- For files on their way up, with a size and a progress, use `UploadQueue`; for steps to work through,
  [`Checklist`](#checklist).

## Files and uploads

Storybook: [File Tile](https://sckyzo.github.io/cosmos/?path=/docs/lists-file-tile--docs), [Grid List](https://sckyzo.github.io/cosmos/?path=/docs/lists-grid-list--docs), [Upload Queue](https://sckyzo.github.io/cosmos/?path=/docs/forms-upload-queue--docs), [Dropzone](https://sckyzo.github.io/cosmos/?path=/docs/forms-dropzone--docs).

`FileTile` is one file or folder as a `<li>`: `layout="tile"` (the default) is the card of a grid, with a
128px preview, `layout="row"` the line of a list. `kind` (`folder`, `image`, `video`, `audio`, `pdf`,
`document`, `spreadsheet`, `archive`, `code`, `other`) picks the icon and its tint; a `thumbnail` takes
the icon's place and falls back to it if it fails to load. The name is the only link (`href`) or button
(`onOpen`) of the tile; the star (`starred` / `defaultStarred` / `onStarredChange`, named "Star {name}")
and `actions`, typically a `Menu`, are siblings of it. `shared` adds a "Shared" badge and `selected`
draws the tile as picked.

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

`UploadQueue` lists uploads in progress, failed and done in one card. It does no network I/O: the app
owns the transfer, keeps `items` (`id`, `name`, `size`, `status`, `progress`, `error`) up to date and
answers `onRetry(id)` and `onRemove(id)`. A row says its status in text first, and a polite live region
announces the rows that finish or fail. Pair it with a `Dropzone` set to `hideFileList`:
`onFilesAdded(files)` gets only the files just accepted, so the app can start uploading them, and
`onReject(rejections)` keeps the valid files of a drop and reports the others one by one with their
reason, where without it one invalid file rejects the whole drop.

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
task, an order). The host owns the data: the components take callbacks and keep only which
replies are unfolded and which composer is open. Body text is rendered as text, never HTML, and
only http(s) URLs become links.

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

- An action shows only when its callback is given, so a host lets people edit only their own
  comments. Reply and Edit open a `CommentComposer` in place (the edit one starts with the
  comment's text; `editText` when the body is `children`) and call back with the trimmed text;
  Cancel and Escape return the focus to the button that opened it. Delete calls back at once:
  confirm in the host if needed.
- Replies are one level, `Comment`s passed as `replies`, folded beyond `maxReplies` (default
  `2`) behind a "Show 3 more replies" button. A thread line runs from just under the parent's
  avatar, at its centre, to the end of the last reply (or of the open composer, or of the fold
  button), and the replies start where the parent's text does. A reply has no Reply of its own. For a ticket, where
  the latest exchanges matter, `keepReplies="last"` keeps the last `maxReplies` visible and folds
  the older ones behind a button above them ("Show 3 earlier replies", `labels.showEarlierReplies`).
- `variant="internal"` tints a note and labels it "Internal note" with a lock, so it reads as one
  without the color.
- `CommentComposer` is a `Textarea` with `autoResize`: Enter adds a line, Ctrl or Cmd+Enter and the
  submit button send, Escape cancels when `onCancel` is given. Submit is disabled while the text
  is empty, over `maxLength` or being sent (`submitting`). `value` / `defaultValue` / `onChange`
  work as on other fields.
- `maxLength` caps the text: typing stops at the limit, a paste is cut there, and a counter next to
  the buttons reads `12 / 1000` (`labels.count(length, max)`), linked to the field so it is read
  with it. A starting text over the limit is kept, marked invalid, and cannot be sent until it is
  cut.
- The host can refuse a comment, and the text then stays to be fixed. `onSubmit` returning
  nothing clears the field, as before; returning `false` keeps the text and gives the field the
  focus back, unless the user has moved on to a control outside the composer. A promise holds the
  composer in its sending state until it settles: it clears the field if it resolves, keeps the
  text if it rejects or resolves to `false`. `error` shows why under the field and marks it
  invalid; the host clears it, from `onChange` for instance.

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

- `singleLine` makes the comment one line: the field starts on one row and grows as the text
  wraps, Enter sends (Shift+Enter does nothing), and a line break typed or pasted becomes a space.
- `submitOnEnter` gives it the keys of a chat field: Enter sends, Shift+Enter adds a line, and the
  text sent keeps its lines, pasted ones included. Ctrl or Cmd+Enter still sends. A phone's keyboard
  has no Shift+Enter, so on a touch screen (`pointer: coarse`, whatever the width) Enter adds a line
  and the button sends. `aria-keyshortcuts` follows. `singleLine` wins over it.
- `modes` gives the composer a segmented control above the field, for what is being written
  (`{ value: 'reply', label: 'Reply to customer' }`, `{ value: 'note', label: 'Internal note',
internal: true }`). `onSubmit(text, mode)` receives the selected mode's `value`; without `modes`
  it gets the text alone, as before. `mode` / `defaultMode` / `onModeChange` work as on other
  fields, and a mode may carry its own `placeholder` and `submitLabel`. An `internal` mode tints
  the field and the submit button like `variant="internal"` tints a comment, with a lock and the
  line `labels.internalNotice` ("Internal note: only your team sees this."), announced when the
  mode changes. `labels.modeLabel` names the control.
- `time` is a node, as in `Timeline`: a `RelativeTime`, a `<time>` or your own text.
- Every text can be translated: `labels` on `CommentThread` reaches all its comments (a
  comment's own `labels` win), `emptyTitle` and `label` on the thread, and on the composer its
  `label` and its `labels` (`placeholder`, `submit`, `cancel`, `modeLabel`, `internalNotice`,
  `count`). The
  provider has a key for each: `comment`, `commentThread` (the list's name and the empty title) and
  `commentComposer`.

## Notifications

Storybook: [Notification Row](https://sckyzo.github.io/cosmos/?path=/docs/lists-notification-row--docs), [Notifications Panel](https://sckyzo.github.io/cosmos/?path=/docs/overlays-notifications-panel--docs).

`NotificationRow` is one notification as a full-width button: a chip with an icon, the `title`,
`subtitle`, `caption` and `time`, and a badge at the end. It is the row of the topbar panel taken
out of it: `NotificationsPanel.Item` renders a `NotificationRow` and adds only `closeOnClick`, so a
notifications page lists the same rows as the panel, with no panel around them. The row reads no
context. A page keeps its own list (a `<ul>` of `<li>`), and the filters, paging and selection that
go with it.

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

- `intent` (`danger`, `warning`, `info`, `success`) colors the chip and the badge, and picks the
  icon. `icon` replaces that icon and leaves the colors, so a comment, an invoice and a deploy
  can be told apart without leaving their meaning. `badgeLabel` replaces the badge text (`CRIT`,
  `WARN`, `INFO`, `OK` by default).
- `unread` puts a dot before the title, tints the row and adds "Unread:" for a screen reader.
- `actions` takes the controls of the row (mark as read, delete), typically icon buttons named
  for their row (`aria-label="Delete: {title}"`) or a menu. They come after the row's button and
  are never inside it: a button holding buttons is not valid, and this way each action is a stop of
  its own for the keyboard, and a click on one is not a click on the row. With `actions` the row
  is a `<div>` around the button and them, so `className` styles the `<div>` while `ref` and the
  other props stay on the button; without them the row is the button, as before. Give every row of
  a list the same actions, so the badges line up. In a panel an action does not close it. The
  actions are centred on the badge's line, at the top of the row, not on the middle of it, and the
  last one ends where the badge of a row without actions does. The stories draw them with the
  package's internal icon button: a 32px box around a 16px icon, muted at rest, tinted on hover,
  and for a delete the red only on hover and focus, so six rows do not show six red icons. It is
  not exported; an `<button>` with those classes, or your own `Button` with `variant="ghost"`,
  does the same.
- `interactive={false}` is for a notification with nothing to open ("The service answers again",
  "The export is done"). The row is then plain text: no tab stop, no hover, not announced as a
  button, and `onClick` is not called. Its `actions` still work. In a panel, a click on it leaves
  the panel open. Compute it from the data, row by row: `interactive={Boolean(n.href)}`.
- `closeOnClick` belongs to `NotificationsPanel.Item`: outside a panel there is nothing to close.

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
