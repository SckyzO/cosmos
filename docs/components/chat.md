# Chat

Storybook group: Chat.

## Building blocks

Storybook: [Chat](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs), [Chatbot](https://sckyzo.github.io/cosmos/?path=/docs/chat-chatbot--docs), [ChatSources](https://sckyzo.github.io/cosmos/?path=/docs/chat-chatsources--docs), [ChatToolCall](https://sckyzo.github.io/cosmos/?path=/docs/chat-chattoolcall--docs).

Building blocks for a conversation view: `ChatThread`, `ChatMessage`, `ChatDaySeparator`,
`ChatTypingIndicator`, `ChatComposer` and `ChatConversationList` for a two-pane layout. Props:
[`ChatThread`](../api/chat.md#chatthread), [`ChatMessage`](../api/chat.md#chatmessage),
[`ChatComposer`](../api/chat.md#chatcomposer),
[`ChatConversationList`](../api/chat.md#chatconversationlist).

A conversation that needs another picture than the `Avatar` of its `name`, a stack of members or an
icon for a channel, passes it as `avatar`:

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

[`Chatbot`](../api/chat.md#chatbot) is a floating widget built on them:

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

The words the chat components write are their `labels`: pass them to one component, or set the
component's key of `LabelsProvider` (`chatbot`, `chatComposer`, `chatMessage`…) for every one; see
[Translating](../guides/translating.md).

The `Chatbot` panel opens in 200 ms and leaves in 120 ms (from the bottom left in right to left);
while it leaves it is out of the focus order, with focus already back on the launcher.

### Rich replies (AI assistant, generators)

The same blocks build an assistant page; the app owns the conversation and renders any Markdown
itself. A reply takes rendered nodes as `children`, and
[`ChatMessageActions`](../api/chat.md#chatmessageactions) under it (its feedback buttons use
`aria-pressed`). [`ChatSuggestions`](../api/chat.md#chatsuggestions) is the row of chips `Chatbot`
uses, [`ChatToolCall`](../api/chat.md#chattoolcall) shows what the assistant did (its details unfold
and fold back in 200 ms, the chevron turning with them, and are mounted the first time the row
opens) and [`ChatSources`](../api/chat.md#chatsources) lists where an answer comes from.
`Clipboard plain` is the borderless copy button of the actions row.
