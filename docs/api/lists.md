# Lists: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Lists group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## ActivityFeed

What happened lately, the newest first.

```tsx
import { Rocket, UserPlus } from 'lucide-react';
import { ActivityFeed, RelativeTime } from '@sckyzo/cosmos-react';

export const ProjectActivity = () => (
  <ActivityFeed>
    <ActivityFeed.Item
      icon={Rocket}
      intent="success"
      timestamp={<RelativeTime value="2027-01-01T14:20:00Z" />}
    >
      Ana deployed version 2.4
    </ActivityFeed.Item>
    <ActivityFeed.Item
      icon={UserPlus}
      intent="info"
      timestamp={<RelativeTime value="2026-12-31T09:05:00Z" />}
    >
      Ben joined the project
    </ActivityFeed.Item>
  </ActivityFeed>
);
```

[Lists/Activity Feed in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-activity-feed--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The events: `ActivityFeed.Item`. A line joins each one to the next. |
| `size` | `'sm'`, `'md'` | `'md'` | `sm` is for a feed in a dashboard card: discs of 28px in place of 40px, and rows of 48px in place of 74px, at the default text size, for a title (`text-sm`) with a line of text (`text-xs`) under it. Default `md`. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLUListElement>` | – | |

Also takes the other props of `<ul>`.

### ActivityFeed.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | Main content (paragraph). |
| `icon` | `ComponentType<{ className?: string; 'aria-hidden'?: boolean; }>` | **required** | Lucide icon rendered inside the circle indicator. |
| `intent` | `'neutral'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'neutral'` | Color of the circle indicator. Default `neutral`. |
| `timestamp` | `ReactNode` | – | End-aligned timestamp (text or `<time>`). |
| `ref` | `Ref<HTMLLIElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<li>`.

## Checklist

Steps to work through, in any order. The ones done fold into one line, a tick and their `fact`s;
under it, the steps left are an ordered list, each with its number among all the steps, its
state, a line of description and an action.

The host keeps the state: it gives each step its `status`. For steps done strictly in order, use
`Stepper`; for a list of tasks to tick, a `StackedList` with `checked`.

The steps to get started, with what is left to do.

```tsx
import { Button, Checklist } from '@sckyzo/cosmos-react';

export const GetStarted = ({ onAdd }: { onAdd?: () => void }) => (
  <Checklist
    steps={[
      { id: 'account', title: 'Create your account', status: 'done' },
      {
        id: 'host',
        title: 'Add a host',
        description: 'Install the agent on it.',
        status: 'active',
        action: (
          <Button size="sm" onClick={onAdd}>
            Add a host
          </Button>
        ),
      },
      { id: 'alerts', title: 'Say who is told', status: 'pending' },
    ]}
  />
);
```

[Lists/Checklist in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-checklist--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `ChecklistStep[]` | **required** | Every step, done or not, in order: a step keeps its number as others are done. |
| `doneAction` | `ReactNode` | – | A control at the end of the line of the steps done. Shown only with that line. |
| `labels` | `Partial<ChecklistLabels>` | – | The texts it writes, over `LabelsProvider`'s `checklist` and the English defaults. |
| `className` | `string` | – | |
| `aria-label` | `string` | – | |
| `aria-labelledby` | `string` | – | |

Also takes the other props of `<div>`, except `children`.

Types: [`ChecklistStep`](#checkliststep-type), [`ChecklistLabels`](#checklistlabels-type).

### ChecklistStep (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Tells the steps apart from one render to the next. |
| `title` | `ReactNode` | **required** | What there is to do. |
| `status` | `'done'`, `'active'`, `'pending'`, `'running'`, `'failed'` | `'pending'` | Where the step is. The host picks it: steps may be done in any order, and `active` is the one to do next. Default `pending`. |
| `statusLabel` | `string` | – | The state a screen reader hears before the title, in place of the status's own word: "blocked" on a `pending` step that waits for another one. |
| `description` | `ReactNode` | – | A line under the title: what the step asks, why it waits or why it failed (then in red). |
| `fact` | `ReactNode` | – | What the folded line says of the step once it is done ("Drained 2 h ago"). Default: its `title`. `null`, `false` or an empty string leaves the step out of the line. |
| `action` | `ReactNode` | – | The step's button, at the end of the row; under the text when the list is narrow. |
| `mark` | `ReactNode` | – | Takes the place of the step's mark: a `StepMark` of your own, to draw another status. |

### ChecklistLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `list` | `string` | `'Steps'` | Name of the list of the steps left, when the host gives no `aria-label`. Default `Steps`. |
| `done` | `string` | `'Done:'` | Read before the facts of the steps done. Default `Done:`. |
| `step` | `(step: number, state: string) => string` | `Step 2, next:` | Read before the title of a step left, from its number and its state. Default `Step 2, next:`. |
| `active` | `string` | `'next'` | The state of the `active` step. Default `next`. |
| `pending` | `string` | `'to do'` | The state of a `pending` step. Default `to do`. |
| `running` | `string` | `'running'` | The state of a `running` step. Default `running`. |
| `failed` | `string` | `'failed'` | The state of a `failed` step. Default `failed`. |

## Comment

One comment on a record: avatar, author, role, time, body, and the actions the host allows.
Reply and Edit open a `CommentComposer` in place; the host receives the text and owns the data.
Replies are `Comment`s passed as `replies`, folded beyond `maxReplies` (the first ones stay, or
the last ones with `keepReplies="last"`).

```tsx
import { Comment } from '@sckyzo/cosmos-react';
```

Used in the example of [`CommentThread`](#commentthread).

[Lists/Comment Thread in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-comment-thread--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `author` | `string` | **required** | Name of the author: shown, and the initials of the avatar. |
| `avatarSrc` | `string` | – | Avatar image; the initials of `author` otherwise. |
| `role` | `string` | – | Role of the author next to the name ("Support", "Customer"), as a badge. |
| `time` | `ReactNode` | – | When it was written, as a node, the way `Timeline` takes it: a `<time>`, a `RelativeTime` or your own text. |
| `edited` | `boolean` | `false` | Show the "edited" mark after the time. Default `false`. |
| `variant` | `'default'`, `'internal'` | `'default'` | `default`, or `internal`: a note only the team sees (a support ticket among the public replies). It is tinted and carries a lock and the words "Internal note", so it reads as one without the color. Default `default`. |
| `onReply` | `(text: string) => void` | – | Shows Reply under the comment. It opens a composer under it, and this is called with the trimmed text when it is submitted. Absent: no Reply. Not offered on a reply (one level only). |
| `onEdit` | `(text: string) => void` | – | Shows Edit. It swaps the body for a composer that starts with the comment's text, and this is called with the new trimmed text. Absent: no Edit. |
| `onDelete` | `() => void` | – | Shows Delete, and calls this when it is pressed. Confirm in the host if it should be. |
| `editText` | `string` | `text`\* | The text the edit composer starts with. Default: `text`. Give it when the body is `children` (the source of the rendered Markdown). |
| `replies` | `ReactNode` | – | The replies, one level: `Comment`s. A reply takes no `replies` and no `onReply` of its own (those are ignored). |
| `maxReplies` | `number` | `2` | Replies shown before the rest fold behind a "Show n more replies" button. Default `2`. |
| `keepReplies` | `'first'`, `'last'` | `'first'` | Which replies stay on screen when they fold: the `first` `maxReplies` (the rest fold below them, "Show n more replies"), or the `last` ones, for a ticket where the latest exchanges matter (the older ones fold above them, "Show n earlier replies"). Default `first`. |
| `labels` | `Partial<CommentLabels>` | – | Texts for another language; a `CommentThread` can give them to all of its comments. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLElement>` | – | Ref to the root `<article>`. |

These sets of props exclude each other.

With `text`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | **required** | The body. Rendered as text (never HTML), line breaks kept; http(s) URLs become links. |

With `children`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | Rich body in place of `text`: rendered nodes (a code block, a list, an image). Markdown rendering stays in the app; it passes what it rendered. |

Types: [`CommentLabels`](#commentlabels-type).

### CommentLabels (type)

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

## CommentComposer

The field to write, reply to or edit a comment. Enter adds a line (a comment is not a chat
message), unless `singleLine` or `submitOnEnter`; the submit button, or Ctrl/Cmd+Enter, sends.
Built on `Textarea` with `autoResize`. Submit stays disabled while the text is empty, over
`maxLength` or being sent. `onSubmit` may refuse the comment, which keeps the text. `modes` adds
a segmented control to choose what is being written.

```tsx
import { CommentComposer } from '@sckyzo/cosmos-react';
```

Used in the example of [`CommentThread`](#commentthread).

[Lists/Comment Thread in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-comment-thread--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSubmit` | `(text: string, mode?: string) => void \| boolean \| PromiseLike<unknown>` | **required** | Called with the trimmed text when the user submits a non-empty comment, and with the selected mode's `value` when the composer has `modes` (the text alone otherwise).<br>What it returns says whether the comment was taken. Nothing (or anything but `false`): taken, the field empties for the next one. `false`: refused, the text stays to be fixed and the focus goes back to the field, unless the user has moved on to something outside the composer; say why with `error`. A promise: the composer is sending until it settles (as with `submitting`), then empties if it resolves, and keeps the text if it rejects or resolves to `false`. The rejection is the answer: the composer does not report it. |
| `modes` | `CommentComposerMode[]` | – | What the text can be (Reply, Internal note), as a segmented control above the field. Without it the composer has no control and `onSubmit` gets the text alone. |
| `mode` | `string` | – | The selected mode's `value`, when the host controls it. Only `undefined` means uncontrolled. |
| `defaultMode` | `string` | – | The mode selected first when uncontrolled. Default: the first of `modes`. |
| `onModeChange` | `(mode: string) => void` | – | Called with the new mode's `value`, in both modes. |
| `onCancel` | `() => void` | – | Shows a Cancel button and lets Escape cancel. Without it neither exists, which is right for the composer at the bottom of a thread. |
| `value` | `string` | – | The text, when the host controls it. Only `undefined` means uncontrolled. |
| `defaultValue` | `string` | `''` | The starting text when uncontrolled: the comment being edited. Default `''`. |
| `onChange` | `(value: string) => void` | – | Called on every change with the new text, in both modes. |
| `submitting` | `boolean` | `false` | The comment is being sent: the submit button shows a spinner and does nothing, and the field is read-only. The host clears `value` (or unmounts the composer) when it is done. |
| `error` | `string` | – | Message under the field, which is marked invalid: why the host refused the comment. The host clears it, from `onChange` once the text changes for instance. |
| `maxLength` | `number` | – | Most characters of the text, with a counter (`labels.count`, `12 / 1000`) next to the buttons. Typing stops at the limit and a paste is cut there; a starting text over it is kept, flagged, and cannot be sent until it is cut below. |
| `singleLine` | `boolean` | `false` | The comment is one line: Enter sends (Shift+Enter does nothing), a line break typed or pasted becomes a space, and the text sent has none. The field starts on one row and grows as the text wraps. Default `false`: Enter adds a line, Ctrl/Cmd+Enter sends. |
| `submitOnEnter` | `boolean` | `false` | The keys of a chat field: Enter sends, Shift+Enter adds a line, and the text sent keeps its lines. Ctrl/Cmd+Enter still sends. On a touch screen, whose keyboard has no Shift+Enter, Enter adds a line and the button sends. `singleLine` wins over it. Default `false`: Enter adds a line, Ctrl/Cmd+Enter sends. |
| `label` | `string` | `labels.field`\* | Accessible name of the field. Default `labels.field`, `Comment`. |
| `labels` | `Partial<CommentComposerLabels>` | – | The texts it writes, over `LabelsProvider`'s `commentComposer` and the English defaults. |
| `rows` | `number` | `2`\* | Rows the field starts with before it grows. Default `2`, `1` with `singleLine`. |
| `maxRows` | `number` | `10` | Rows the field grows to before it scrolls. Default `10`. |
| `autoFocus` | `boolean` | `false` | Put the focus in the field when the composer appears, the caret at the end. Default `false`. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLTextAreaElement>` | – | Ref to the `<textarea>`. |

Types: [`CommentComposerMode`](#commentcomposermode-type), [`CommentComposerLabels`](#commentcomposerlabels-type).

### CommentComposerMode (type)

One thing the composer can write: a reply to the customer, an internal note.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | What `onSubmit` and `onModeChange` receive. |
| `label` | `string` | **required** | The segment's text. |
| `internal` | `boolean` | `false` | A note only the team sees. Tints the field and the submit button the way `variant="internal"` tints a comment, and says so in words, so it is not sent to a customer by mistake. Default `false`. |
| `placeholder` | `string` | `labels.placeholder` | Placeholder while this mode is selected. Default: `labels.placeholder`. |
| `submitLabel` | `string` | `labels.submit` | Submit button text while this mode is selected. Default: `labels.submit`. |

### CommentComposerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modeLabel` | `string` | `'Type of message'` | Accessible name of the modes' control. Default `Type of message`. |
| `internalNotice` | `string` | `'Internal note: only your team sees this.'` | Said, and announced when the mode changes, while an `internal` mode is selected. Default `Internal note: only your team sees this.` |
| `field` | `string` | `'Comment'` | Accessible name of the field when the host passes no `label`. Default `Comment`. |
| `placeholder` | `string` | `'Write a comment…'` | Placeholder of the field. Default `Write a comment…`. |
| `submit` | `string` | `'Comment'` | The submit button. Default `Comment`. |
| `cancel` | `string` | `'Cancel'` | The Cancel button, shown with `onCancel`. Default `Cancel`. |
| `count` | `(length: number, max: number) => string` | `12 / 1000` | The counter shown with `maxLength`, from the characters typed and the limit. Default `12 / 1000`. |

## CommentThread

The comments on a record, as a list, with an empty state and an optional composer at the
bottom. It holds no data: the host passes the `Comment`s and handles their callbacks.

The discussion under a ticket: the comments, the answers, and the field to write one.

```tsx
import { useState } from 'react';
import { Comment, CommentComposer, CommentThread } from '@sckyzo/cosmos-react';

type Note = { id: number; author: string; text: string };

export function TicketComments() {
  const [notes, setNotes] = useState<Note[]>([
    { id: 1, author: 'Ana Ruiz', text: 'The memory module is on its way.' },
  ]);
  const add = (text: string) =>
    setNotes((current) => [...current, { id: current.length + 1, author: 'Me', text }]);
  return (
    <CommentThread label="Comments" composer={<CommentComposer label="Comment" onSubmit={add} />}>
      {notes.map(({ id, author, text }) => (
        <Comment
          key={id}
          author={author}
          time="10:32"
          text={text}
          onReply={add}
          onDelete={
            author === 'Me' ? () => setNotes(notes.filter((note) => note.id !== id)) : undefined
          }
        />
      ))}
    </CommentThread>
  );
}
```

[Lists/Comment Thread in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-comment-thread--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The top-level comments: `Comment` elements, oldest first or newest first as the host sorts them. |
| `composer` | `ReactNode` | – | A `CommentComposer` for a new comment, under the list (and under the empty state). |
| `label` | `string` | `Comments`\* | Accessible name of the list. Default `Comments`, from the `commentThread` key of `LabelsProvider`. |
| `emptyTitle` | `string` | `No comments yet`\* | Title of the empty state. Default `No comments yet`, from the same key. |
| `emptyDescription` | `string` | – | A line under the empty title ("Be the first to write one"). |
| `labels` | `Partial<CommentLabels>` | – | The texts of every `Comment` inside, over `LabelsProvider`'s `comment` and the English defaults (a comment's own `labels` win). The thread's own two texts, `label` and `emptyTitle`, are props. |
| `className` | `string` | – | Classes added to the root element, around the comments and the composer. |

Types: [`CommentLabels`](#commentlabels-type).

## FileTile

One file or folder, as a `<li>` for a `GridList`, a `StackedList` or any `<ul>`. `layout="tile"`
is the card of a grid, `layout="row"` the line of a list. The app owns what the tile does:
`onOpen` or `href` on the name, `onStarredChange` on the star, a `Menu` in `actions`.

Files as tiles in a list, with a star and a click that opens them.

```tsx
import { FileTile } from '@sckyzo/cosmos-react';

export const RecentFiles = ({ open }: { open?: (name: string) => void }) => (
  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <FileTile name="Reports" kind="folder" meta="12 files" onOpen={() => open?.('Reports')} />
    <FileTile
      name="plan.pdf"
      kind="pdf"
      meta="1.2 MB"
      defaultStarred
      onOpen={() => open?.('plan.pdf')}
    />
  </ul>
);
```

[Lists/File Tile in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-file-tile--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | File or folder name: the single link or button of the tile. Truncated on one line, in full in its `title`. |
| `kind` | `'folder'`, `'image'`, `'video'`, `'audio'`, `'pdf'`, `'document'`, `'spreadsheet'`, `'archive'`, `'code'`, `'other'` | `'other'` | Picks the icon and its tint. Default `other`. |
| `thumbnail` | `string` | – | Image URL shown in place of the icon. It falls back to the icon when it fails to load. |
| `meta` | `ReactNode` | – | Small text under the name ("2.4 MB · Edited yesterday"). |
| `layout` | `'tile'`, `'row'` | `'tile'` | `tile` (default) is a card with a preview area, for a grid; `row` is one line, for a list. |
| `starred` | `boolean` | – | Controlled starred state. Setting it, `defaultStarred` or `onStarredChange` adds the star button. |
| `defaultStarred` | `boolean` | – | Whether the star is on at first, when uncontrolled. |
| `onStarredChange` | `(starred: boolean) => void` | – | Called with the state the star moves to. |
| `shared` | `boolean` | `false` | Adds a "Shared" badge: over the preview in `tile`, in the meta line in `row`. |
| `selected` | `boolean` | `false` | Draws the tile as picked: an accent border and fill. Also sets `aria-current` on the name. |
| `onOpen` | `() => void` | – | Makes the name a button. |
| `href` | `string` | – | Makes the name a link (through the app's `LinkProvider`). Wins over `onOpen`. |
| `actions` | `ReactNode` | – | Trailing control, typically a `Menu` whose trigger is named "More actions for {name}". It is a sibling of the name, never nested in it. |
| `labels` | `Partial<FileTileLabels>` | – | The texts it writes, over `LabelsProvider`'s `fileTile` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLLIElement>` | – | Ref to the `<li>`. |

Types: [`FileTileLabels`](#filetilelabels-type).

### FileTileLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `shared` | `string` | `'Shared'` | The badge of a shared file, given `shared`. Default `Shared`. |
| `star` | `(name: string) => string` | `Star report.pdf` | Name of the star button, given the file's name. Default `Star report.pdf`. |

## GridList

Cards in a grid, with two actions at the foot of each.

```tsx
import { Mail, Phone } from 'lucide-react';
import { GridList } from '@sckyzo/cosmos-react';

const TEAM = [
  { name: 'Ana Ruiz', role: 'Operations', email: 'ana@example.com', phone: '+33100000001' },
  { name: 'Ben Okafor', role: 'Network', email: 'ben@example.com', phone: '+33100000002' },
];

export const TeamCards = () => (
  <GridList cols={2}>
    {TEAM.map(({ name, role, email, phone }) => (
      <GridList.Card key={name}>
        <div className="p-4">
          <h3>{name}</h3>
          <p>{role}</p>
        </div>
        <GridList.Footer>
          <GridList.FooterAction index={0} href={`mailto:${email}`}>
            <Mail className="h-4 w-4" aria-hidden /> Email
          </GridList.FooterAction>
          <GridList.FooterAction index={1} href={`tel:${phone}`}>
            <Phone className="h-4 w-4" aria-hidden /> Call
          </GridList.FooterAction>
        </GridList.Footer>
      </GridList.Card>
    ))}
  </GridList>
);
```

[Lists/Grid List in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-grid-list--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cols` | `1`, `2`, `3`, `4` | `3` | Maximum number of columns. The grid starts at one column on phones and adds one at `sm`, `lg` and `xl` until it reaches this count. |
| `gapClassName` | `string` | `'gap-6'` | Gap class (Tailwind). Default `gap-6` (24px). |
| `children` | `ReactNode` | **required** | The cards: `GridList.Card`. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLUListElement>` | – | |

Also takes the other props of `<ul>`.

### GridList.Card

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLLIElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<li>`.

### GridList.Footer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### GridList.FooterAction

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `index` | `number` | `0` | Index in the footer row — only used to apply `-ms-px` on cells after the first. |
| `ref` | `Ref<HTMLAnchorElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<a>`.

## NotificationRow

One notification, as a full-width button: a chip with its icon, the title, subtitle, caption
and time, and a badge. With `interactive={false}` it is a plain row, for a notification with
nothing to open. `NotificationsPanel.Item` is this row plus closing the panel; on a
notifications page, put it in your own list (`<ul>` and `<li>`) with the filters and paging
that page has.

```tsx
import { NotificationRow } from '@sckyzo/cosmos-react';
```

Used in the example of [`SplitView`](layout.md#splitview).

[Lists/Notification Row in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-notification-row--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **required** | What happened, cut to one line. |
| `intent` | `'info'`, `'success'`, `'warning'`, `'danger'` | **required** | Color of the chip and the badge, and the icon unless `icon` replaces it. |
| `icon` | `ComponentType<{ className?: string; }>` | – | Icon of the chip, in place of the one `intent` picks (a comment, an invoice, a deploy). The chip keeps the color of the intent. |
| `subtitle` | `string` | – | A muted line under the title, cut to one line. |
| `caption` | `string` | – | Small mono caption shown below the subtitle (e.g. check id, error code). |
| `time` | `ReactNode` | – | When the notification happened, as a line under the text (e.g. "2 min ago"). |
| `unread` | `boolean` | `false` | Not read yet: a dot before the title and a tinted row. Default false. |
| `interactive` | `boolean` | `true` | Whether the row opens something. Pass `false` for a notification with nothing to open ("The service answers again"): the row is then a `<div>`, with no tab stop and no hover, and not a button a screen reader announces. Its `actions` still work. `onClick` and `ref` are not used then; of the other props of the button, `id`, `style` and the `data-*` attributes go on the row. Default `true`. |
| `badgeLabel` | `string` | – | Badge label at the end of the row. If omitted, derived from `intent` (`labels`: CRIT/WARN/INFO/OK). |
| `labels` | `Partial<NotificationRowLabels>` | – | The texts it writes, over `LabelsProvider`'s `notificationRow` and the English defaults. |
| `actions` | `ReactNode` | – | Controls at the end of the row (mark as read, delete…): icon buttons named for their row (`aria-label="Delete: {title}"`), or a menu. They come after the row's own button and are siblings of it, never inside it, so each is a stop of its own for the keyboard and a click on one is not a click on the row. With `actions` the row is a `<div>` around that button and them: `className` styles the `<div>`, and `ref` and the other props stay on the button. They line up with the badge, at the top of the row. |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<button>`.

Types: [`NotificationRowLabels`](#notificationrowlabels-type).

### NotificationRowLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `unread` | `string` | `'Unread:'` | Read out before the title of an unread row. Default `Unread:`. |
| `crit` | `string` | `'CRIT'` | The badge of a `danger` row when the host gives no `badgeLabel`. Default `CRIT`. |
| `warn` | `string` | `'WARN'` | The badge of a `warning` row. Default `WARN`. |
| `info` | `string` | `'INFO'` | The badge of an `info` row. Default `INFO`. |
| `ok` | `string` | `'OK'` | The badge of a `success` row. Default `OK`. |

## OutcomeList

What an action did, one row per item it ran on: the name, a mark (a tick, a cross, a spinner while
it runs), what came out of it and a control, such as Retry on a row that failed.

The host keeps the state and gives each item its `status`. The list announces nothing as the rows
change: write one line in a `role="status"` once all of them ended ("11 of 12 done").

For files on their way up, with a size and a progress, use `UploadQueue`; for steps to work
through, `Checklist`.

What an action did to each item, one line an item.

```tsx
import { Button, OutcomeList } from '@sckyzo/cosmos-react';

export const RestartResult = ({ retry }: { retry?: () => void }) => (
  <OutcomeList
    items={[
      { id: 'a01', name: 'node-a01', status: 'done' },
      { id: 'a02', name: 'node-a02', status: 'running' },
      {
        id: 'b01',
        name: 'node-b01',
        status: 'failed',
        detail: 'No answer.',
        action: (
          <Button size="sm" variant="secondary" onClick={retry}>
            Try again
          </Button>
        ),
      },
    ]}
  />
);
```

[Lists/Outcome List in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-outcome-list--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `OutcomeListItem[]` | **required** | One row each, in order. With none, nothing is drawn. |
| `labels` | `Partial<OutcomeListLabels>` | – | The texts it writes, over `LabelsProvider`'s `outcomeList` and the English defaults. |
| `className` | `string` | – | |
| `aria-label` | `string` | – | |
| `aria-labelledby` | `string` | – | |

Also takes the other props of `<div>`, except `children`.

Types: [`OutcomeListItem`](#outcomelistitem-type), [`OutcomeListLabels`](#outcomelistlabels-type).

### OutcomeListItem (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Tells the items apart from one render to the next. |
| `name` | `ReactNode` | **required** | What the action ran on: a server, a user, a file. |
| `status` | `'done'`, `'pending'`, `'running'`, `'failed'` | **required** | Where the item is: its mark, and the word a screen reader hears. |
| `statusLabel` | `string` | – | The state a screen reader hears, in place of the status's own word: "Skipped" on a `done` row. |
| `detail` | `ReactNode` | – | What came out of it, why it failed (then in red), or when it starts. |
| `action` | `ReactNode` | – | A control at the end of the row, a Retry on a failed one. Name it after the item: "Retry web-03". |

### OutcomeListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `list` | `string` | `'Results'` | Name of the list, when the host gives no `aria-label`. Default `Results`. |
| `pending` | `string` | `'Waiting'` | The state of a `pending` row. Default `Waiting`. |
| `running` | `string` | `'Running'` | The state of a `running` row. Default `Running`. |
| `done` | `string` | `'Done'` | The state of a `done` row. Default `Done`. |
| `failed` | `string` | `'Failed'` | The state of a `failed` row. Default `Failed`. |
| `beforeDetail` | `(state: string) => string` | `Failed:` | Read before the `detail` of a row, from its state. Default `Failed:`. |

## Row

Full-width navigable row with icon + title + subtitle, ending with a
chevron, or with a status badge when `status` is set.

Use for navigable lists: racks, servers, exporters, articles… The padding
insets the content from the hover background, so stack rows in a plain
container, with or without dividers.

A line of a short list: an icon, a title, a state, and the page it opens.

```tsx
import { Server } from 'lucide-react';
import { Card, Row } from '@sckyzo/cosmos-react';

export const RecentHosts = () => (
  <Card>
    <Row icon={Server} title="node-a01" subtitle="Paris" status="OK" href="/hosts/a01" />
    <Row icon={Server} title="node-a02" subtitle="Paris" status="CRIT" href="/hosts/a02" />
  </Card>
);
```

[Lists/Row in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-row--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ComponentType<{ className?: string; }>` | – | Optional leading icon (lucide-react or any icon component) |
| `title` | `string` | **required** | Main row title |
| `subtitle` | `string` | – | Optional subtitle below the title |
| `status` | `'OK'`, `'WARN'`, `'CRIT'`, `'UNKNOWN'`, `'INFO'` | – | Health shown as a `StatusBadge` at the end of the row, in place of the navigation chevron. |
| `onClick` | `() => void` | – | Click handler — renders a button |
| `href` | `string` | – | Or provide an href to render an `<a>` instead |
| `className` | `string` | – | Classes added to the row itself, the `<a>` or the `<button>`. |
| `ref` | `Ref<HTMLAnchorElement \| HTMLButtonElement>` | – | Ref to the row's root: an `<a>` when `href` is set, a `<button>` otherwise. |

## StackedList

Lines with a person or an icon, a badge, and a page behind each.

```tsx
import { Avatar, Badge, StackedList } from '@sckyzo/cosmos-react';

const MEMBERS = [
  { id: 1, name: 'Ana Ruiz', email: 'ana@example.com', admin: true },
  { id: 2, name: 'Ben Okafor', email: 'ben@example.com', admin: false },
];

export const Members = () => (
  <StackedList title="Members" card>
    {MEMBERS.map(({ id, name, email, admin }) => (
      <StackedList.Item
        key={id}
        avatar={<Avatar name={name} />}
        title={name}
        subtitle={email}
        badge={admin && <Badge intent="brand">Admin</Badge>}
        href={`/members/${id}`}
        chevron
      />
    ))}
  </StackedList>
);
```

[Lists/Stacked List in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/lists-stacked-list--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The rows: `StackedList.Item`, and `StackedList.Header` above a group of them. |
| `as` | `'ul'`, `'ol'` | `'ul'` | `ol` for rows whose order counts (steps, a ranking), so that a screen reader says the list is ordered. No number is drawn: give the items a `rank`, or a `StepMark` as their `avatar`. Default `ul`. |
| `density` | `'default'`, `'compact'` | `'default'` | `compact` puts 8px above and below each row in place of 20px (12px in a triage list) and sets the titles in a regular weight; an `unread` title keeps its own. Default `default`. |
| `card` | `boolean` | `false` | Put the list on a card surface (ring, shadow, rounded from `sm` up) and inset its items so their content clears the card edge. `className` then styles the card; `ref` and the other props stay on the list. |
| `title` | `ReactNode` | – | Card header title, above the rows. Only with `card`. |
| `description` | `ReactNode` | – | Card header text under the title. Only with `card`. |
| `action` | `ReactNode` | – | Card header action at the end of the title row (a link, a button). Only with `card`. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLUListElement>` | – | |

Also takes the other props of `<ul>`.

Types: [`StackedListLabels`](#stackedlistlabels-type), [`StackedListAction`](#stackedlistaction-type).

### StackedList.Header

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sticky` | `boolean` | – | Render with `position: sticky` so the header stays pinned while scrolling. |
| `children` | `ReactNode` | **required** | The heading, or in a selection bar the count ("3 selected"). |
| `checked` | `boolean` | – | Adds a select-all checkbox at the start, which makes the header a selection bar. The host owns it: pass `checked` (every row is picked) and `indeterminate` (some are), and answer `onCheckedChange` by picking or clearing them all. |
| `indeterminate` | `boolean` | `false` | Shows the checkbox as mixed: some rows are picked, not all. |
| `onCheckedChange` | `(checked: boolean) => void` | – | Called with the state the checkbox moves to. |
| `actions` | `ReactNode` | – | Controls at the end of the bar, for the actions on the picked rows. Keep them short, and icon-only on a phone: the bar does not wrap. |
| `labels` | `Partial<StackedListLabels>` | – | The texts it writes, over `LabelsProvider`'s `stackedList` and the English defaults. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLLIElement>` | – | |

Also takes the other props of `<li>`.

### StackedList.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultChecked` | `boolean` | – | Whether the checkbox is checked at first, when uncontrolled. |
| `avatar` | `ReactNode` | – | Leading slot — typically an `<img>` (size-12, rounded-full) or `<Avatar>`. |
| `title` | `ReactNode` | **required** | Primary text. |
| `subtitle` | `ReactNode` | – | Secondary text below the title (truncated by default). |
| `meta` | `ReactNode` | – | End-aligned meta column, hidden below `sm`. |
| `trailing` | `ReactNode` | – | Trailing slot rendered after `meta` (icon, actions menu, badge…). |
| `href` | `string` | – | If set, the entire row becomes a navigable link via a full-row overlay. `trailing` is lifted above the overlay so its actions stay clickable; give any other interactive element (in `subtitle`, `details` or `meta`) `position: relative`. |
| `target` | `string` | – | With `href`: where the link opens. `_blank` adds `rel="noopener noreferrer"`, and the link stays a plain `<a>` under a `LinkProvider`. |
| `onClick` | `MouseEventHandler<HTMLElement>` | – | Makes the title a button, with the same full-row overlay as `href`, or runs on the link when `href` is set too. It is the title's handler, not the `<li>`'s: it no longer fires from a click on a control or on a part of the row that is not the title. |
| `chevron` | `boolean` | – | When `href` is set, also append a chevron-right icon to indicate navigation. |
| `rank` | `ReactNode` | – | Position in a "top N" list, shown before the avatar. |
| `badge` | `ReactNode` | – | Inline badge rendered next to the title. |
| `details` | `ReactNode[]` | – | Inline items under the title (author, date, owner…) separated by a dot. Each item stays on one line; the last one truncates when the row runs out of room. Not the `meta` column. |
| `timestamp` | `ReactNode` | – | Timestamp at the end of the title row, for a narrow column. |
| `description` | `ReactNode` | – | Body text under the title, clamped to two lines. Replaces `subtitle`. |
| `unread` | `boolean` | – | Whether the row is unread. `true` is a bold title with a dot in the start gutter and "Unread" for a screen reader; `false` the read look, a lighter title. Left out, the row keeps the look it always had. Set it on every row of an inbox, so the titles stay aligned. |
| `selected` | `boolean` | – | The row open in a master-detail layout: `aria-current` on the title, a tint and a bar at the start edge. Not the checkbox: that is `checked`. |
| `checked` | `boolean` | – | Controlled state of the row's checkbox. Setting it, `defaultChecked` or `onCheckedChange` adds the checkbox. |
| `onCheckedChange` | `(checked: boolean) => void` | – | Called with the state the checkbox moves to. |
| `starred` | `boolean` | – | Controlled state of the star. Setting it, `defaultStarred` or `onStarredChange` adds the star toggle. |
| `defaultStarred` | `boolean` | – | Whether the star is on at first, when uncontrolled. |
| `onStarredChange` | `(starred: boolean) => void` | – | Called with the state the star moves to. |
| `actions` | `StackedListAction[]` | – | Actions on the row. Icon buttons that appear on hover and focus (they are only transparent until then, so a keyboard reaches them); on a phone, and on a screen with no hover, one "More actions" menu. Anything else goes in `trailing`. |
| `labels` | `Partial<StackedListLabels>` | – | The texts it writes, over `LabelsProvider`'s `stackedList` and the English defaults. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLLIElement>` | – | |

Also takes the other props of `<li>`.

### StackedListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `selectAll` | `string` | `'Select all'` | Name of the select-all checkbox of a selection bar (`StackedList.Header`). Default `Select all`. |
| `select` | `string` | `'Select'` | The word a row's checkbox is named with, before the title: `Select Ana Ruiz`. When the box does something else than pick the row, say it (`Mark done:` for a task). Default `Select`. |
| `unread` | `string` | `'Unread:'` | Read before the title of an unread row. Default `Unread:`. |
| `star` | `string` | `'Star'` | The word a row's star is named with, before the title: `Star Ana Ruiz`. Default `Star`. |
| `moreActions` | `string` | `'More actions'` | Name of the menu a phone folds the row's actions into. Default `More actions`. |

### StackedListAction (type)

One action of a row: an icon button on a wide screen, an item of a menu on a phone.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | What the action does ("Archive"). The button's name, with the row's title, and the menu item's text. |
| `icon` | `ComponentType<{ className?: string; }>` | **required** | Icon of the button, and of the menu item. |
| `intent` | `'neutral'`, `'danger'` | `'neutral'` | `danger` colors a destructive action (delete). Default `neutral`. |
| `disabled` | `boolean` | – | Greys the action out: it stays in view and does nothing. |
| `onSelect` | `() => void` | **required** | Runs when the action is chosen. |
