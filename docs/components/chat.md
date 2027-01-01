# Chat

Storybook group: Chat.

## Building blocks

Storybook: [Chat](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs), [Chatbot](https://sckyzo.github.io/cosmos/?path=/docs/chat-chatbot--docs), [ChatSources](https://sckyzo.github.io/cosmos/?path=/docs/chat-chatsources--docs), [ChatToolCall](https://sckyzo.github.io/cosmos/?path=/docs/chat-chattoolcall--docs).

Building blocks for a conversation view: `ChatThread` (a `role="log"` live
region that stays scrolled to the newest message), `ChatMessage`,
`ChatDaySeparator`, `ChatTypingIndicator`, `ChatComposer` (Enter sends,
Shift+Enter adds a line) and `ChatConversationList` for a two-pane layout.
Message text is always rendered as text, never HTML; http(s) URLs become links.

`ChatConversationList` draws an `Avatar` from each conversation's `name` and `avatarSrc`. A
conversation that needs another picture, a stack of members or an icon for a channel, passes it as
`avatar`, which replaces the `Avatar`:

```tsx
import { Siren } from 'lucide-react';
import { Avatar, AvatarGroup, IconBox } from '@sckyzo/cosmos-react';

const conversations = [
  {
    id: 'design',
    name: 'Design team',
    avatar: (
      <AvatarGroup size="xs" max={3}>
        <Avatar name="Ana Ruiz" />
        <Avatar name="Li Wei" />
      </AvatarGroup>
    ),
  },
  { id: 'oncall', name: 'Ops on-call', avatar: <IconBox icon={Siren} size="lg" /> },
];
```

The node sits in a 40px-high slot and is hidden from assistive technology, since the row is named
by `name`. A node wider than 40px pushes the text along; `presence` still puts its dot on the node's
end corner.

`Chatbot` is a floating widget built on them: a launcher at the bottom right
opens a panel (full-screen under 480px). It has no network code, the app owns
the messages and answers `onSend`:

```tsx
import { Chatbot } from '@sckyzo/cosmos-react';

<Chatbot
  messages={messages}
  onSend={(text) => ask(text)}
  typing={waiting}
  suggestions={['Show my alerts']}
  error={failed ? 'The assistant could not be reached.' : undefined}
  onRetry={retry}
/>;
```

A bot message with `streaming: true` shows a caret while its text grows.

The words the chat components write (the placeholder and the buttons of the composer, the delivery
states, the actions on a reply, "Retry", the typing line, the status of a tool call…) are their
`labels`: `<ChatComposer labels={{ placeholder: 'Ask anything…' }} />` for one, or the component's key
of `LabelsProvider` (`chatbot`, `chatComposer`, `chatMessage`…) for every one; see
[Translating](../guides/translating.md). `Chatbot`'s own `labels` cover its panel and launcher; the
composer, the suggestions and the thread inside it read their own keys. A `title`, `userName` or `label` you pass is
yours and wins over the label that stands in for it.

The panel opens like a dialog: it fades in, rises 16px and grows from 95% out of the corner by the
launcher (the bottom left in right to left) over 200ms, and leaves over 120ms. While it leaves it
is out of the way, `inert` and out of the focus order, with focus already back on the launcher.

### Rich replies (AI assistant, generators)

The same blocks build an assistant page; the app owns the conversation and renders any
Markdown itself.

- `ChatMessage` takes `children` in place of `text` (rendered nodes: a `CodeBlock`, a list, an
  `ImageGrid`). `bubble={false}` drops the bubble of an incoming reply so it takes the whole
  column, with the avatar and name on top. While `streaming` the message is `aria-busy`.
- `actions={<ChatMessageActions text={reply} onRegenerate={…} feedback={…} onFeedbackChange={…} />}`
  adds Copy reply, Regenerate and Good/Bad response under the reply (`aria-pressed`, also
  `defaultFeedback`). With a pointer they show on hover and focus; on touch they always show.
- `ChatSuggestions` is the row of chips `Chatbot` uses (`suggestions`, `onSelect`).
- `ChatComposer` takes `footer` (a line under the field: attach, a model `Select`, a hint) and
  `generating` + `onStop`: the send button becomes Stop (`labels.stop`), and Enter does not send.
- `ChatToolCall` (`name`, `status` of `running | done | failed`, `duration`, `input`, `output`)
  is a disclosure row for what the assistant did: its details unfold and fold back in 200 ms, the
  chevron turning with them, and are mounted the first time the row opens. `ChatSources`
  (`sources`, `label`) lists where an answer comes from. Only http(s) sources become links.
- `Clipboard plain` is the borderless copy button of that row.
