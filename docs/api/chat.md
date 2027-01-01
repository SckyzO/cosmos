# Chat: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Chat group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## ChatComposer

Message input. The textarea grows with its content, Enter sends and
Shift+Enter inserts a newline. The ref points at the textarea. While a reply
is `generating`, the send button turns into Stop.

```tsx
import { ChatComposer } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

[Chat/Chat in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onSend` | `(text: string) => void` | **required** | Called with the trimmed text when the user sends a non-empty message. |
| `label` | `string` | `labels.field`\* | Accessible label of the textarea. Default `labels.field`, `Message`. |
| `disabled` | `boolean` | `false` | Disables the field and the send button. Stop still works while a reply is `generating`. |
| `attachment` | `ReactNode` | – | Slot before the textarea, e.g. an attach-file button. |
| `footer` | `ReactNode` | – | A line under the field and the send button, inside the same panel: an attach button, a model picker (a `Select`), a hint. Without it the composer is the single row it always was. |
| `generating` | `boolean` | `false` | A reply is being generated: the send button becomes a Stop button (same place, size and color, a filled square), and Enter does not send. The field stays editable, so the next message can be typed meanwhile. When it turns `false` while Stop holds the focus, the focus moves to the field. |
| `onStop` | `() => void` | – | Called when the Stop button is pressed. |
| `labels` | `Partial<ChatComposerLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatComposer` and the English defaults. |
| `maxHeight` | `number` | `160` | Height in px the textarea grows to before it scrolls. Default `160`. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLTextAreaElement>` | – | Ref to the `<textarea>`, to focus it for example. |

Types: [`ChatComposerLabels`](#chatcomposerlabels-type).

### ChatComposerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `field` | `string` | `'Message'` | Accessible name of the textarea when the host passes no `label`. Default `Message`. |
| `placeholder` | `string` | `'Write a message…'` | Placeholder of the textarea. Default `Write a message…`. |
| `send` | `string` | `'Send message'` | Name of the send button. Default `Send message`. |
| `stop` | `string` | `'Stop generating'` | Name of the Stop button, while a reply is `generating`. Default `Stop generating`. |

## ChatConversationList

Conversation picker for the start pane of a two-pane chat: name, last
message, time, unread count and presence of each thread. A conversation
with an `avatar` node (a group, a channel) shows it in place of the avatar
made from its name.

The conversations beside a chat, with what is unread and who is there.

```tsx
import { useState } from 'react';
import { ChatConversationList, type ChatConversation } from '@sckyzo/cosmos-react';

const CONVERSATIONS: ChatConversation[] = [
  {
    id: 'ana',
    name: 'Ana Ruiz',
    lastMessage: 'node-a02 is down again.',
    time: '10:32',
    unread: 2,
    presence: 'online',
  },
  { id: 'ben', name: 'Ben Okafor', lastMessage: 'Thanks!', time: 'Thu', presence: 'away' },
];

export function Conversations() {
  const [selected, setSelected] = useState('ana');
  return (
    <ChatConversationList
      conversations={CONVERSATIONS}
      selectedId={selected}
      onSelect={setSelected}
    />
  );
}
```

[Chat/Chat in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `conversations` | `ChatConversation[]` | **required** | The conversations, in the order shown. |
| `selectedId` | `string` | – | Id of the open conversation. |
| `onSelect` | `(id: string) => void` | **required** | Called with the `id` of the conversation clicked, the open one included. |
| `label` | `string` | `labels.label`\* | Accessible name of the list. Default `labels.label`, `Conversations`. |
| `labels` | `Partial<ChatConversationListLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatConversationList` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ChatConversation`](#chatconversation-type), [`ChatConversationListLabels`](#chatconversationlistlabels-type).

### ChatConversation (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique in the list. What `selectedId` and `onSelect` hold. |
| `name` | `string` | **required** | Contact or group name. |
| `lastMessage` | `string` | – | Preview of the last message, shown as plain text on one line. |
| `time` | `string` | – | Time of the last message, e.g. `10:42` or `Mon`. |
| `unread` | `number` | – | Unread messages. Hidden when `0` or unset. |
| `presence` | `'online'`, `'away'`, `'offline'` | – | A dot on the picture, green, amber or gray, and a word after the name for a screen reader. None when omitted. |
| `avatarSrc` | `string` | – | URL of the picture. The initials of `name` when omitted, or when it fails to load. |
| `avatar` | `ReactNode` | – | Drawn in place of the `Avatar` that `name` and `avatarSrc` make: an `AvatarGroup` or an `IconBox` for a group conversation. It sits in a 40px-high slot, centered, and a node wider than 40px pushes the text along. The `presence` dot still marks its end corner. Hidden from assistive technology, as the picture of the conversation: the row is named by `name`, so a stack of members does not turn into a long list of names to read. |

### ChatConversationListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Conversations'` | Accessible name of the list when the host passes no `label`. Default `Conversations`. |
| `unread` | `(count: number) => string` | `3 unread` | Read in place of the unread count of a conversation, given the count. Default `3 unread`. |
| `online` | `string` | `'online'` | Read after the name of a conversation whose contact is online. Default `online`. |
| `away` | `string` | `'away'` | … away. Default `away`. |
| `offline` | `string` | `'offline'` | … offline. Default `offline`. |

## ChatDaySeparator

Centered day label between two groups of messages.

```tsx
import { ChatDaySeparator } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

[Chat/Chat in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | Day label, e.g. `Today` or `Monday 12 May`. |

## ChatMessage

One chat bubble. Incoming bubbles sit at the start of the line with the sender's
avatar on the first message of a group; outgoing ones sit at the end in the
accent color with their delivery state. Sender and time are read by screen
readers on every message, grouped or not.

```tsx
import { ChatMessage } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

[Chat/Chat in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `direction` | `'incoming'`, `'outgoing'` | **required** | `outgoing` (at the end of the line, accent) for the current user, `incoming` (at the start) otherwise. |
| `sender` | `string` | **required** | Sender name: shown on the first message of a group, always read by screen readers. |
| `time` | `string` | – | Time label, e.g. `10:42`. |
| `dateTime` | `string` | – | Machine-readable time for the `<time>` element (ISO 8601). |
| `status` | `'sending'`, `'sent'`, `'delivered'`, `'read'`, `'failed'` | – | Delivery state of an outgoing message. |
| `avatarSrc` | `string` | – | Avatar image of an incoming sender; initials of `sender` otherwise. |
| `firstInGroup` | `boolean` | `true` | First message of a run from the same sender: shows the name and the avatar. Set `false` on the following ones to group them. Default `true`. |
| `streaming` | `boolean` | `false` | Content is still arriving: shows a blinking caret after it, and marks the message `aria-busy` so assistive tech can wait for the whole reply. |
| `bubble` | `boolean` | `true` | Draw an incoming message in a bubble. Default `true`. `false` drops the bubble: the content takes the whole column next to the avatar, with the avatar and the name at the top, so a code block, a table or an image grid gets the full width (an assistant reply). An outgoing message keeps its bubble either way. |
| `actions` | `ReactNode` | – | Actions under the message, in a row after the time: a `ChatMessageActions`. With a pointer they stay out of sight (their space is kept) until the message is hovered or holds the focus; on touch they always show, and keyboard focus always reveals them. |
| `labels` | `Partial<ChatMessageLabels>` | – | The texts it writes (the delivery states), over `LabelsProvider`'s `chatMessage` and English. |
| `className` | `string` | – | Classes added to the root element. |

These sets of props exclude each other.

With `text`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | **required** | Message text. Rendered as text (never HTML); http(s) URLs become links. |

With `children`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | Rich content in place of `text`: rendered nodes (a code block, a list, a table, an image grid). Markdown rendering stays in the app; it passes what it rendered. |

Types: [`ChatMessageLabels`](#chatmessagelabels-type).

### ChatMessageLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sending` | `string` | `'Sending'` | Read after a message being sent. Default `Sending`. |
| `sent` | `string` | `'Sent'` | … sent. Default `Sent`. |
| `delivered` | `string` | `'Delivered'` | … delivered. Default `Delivered`. |
| `read` | `string` | `'Read'` | … read. Default `Read`. |
| `failed` | `string` | `'Not sent'` | … that could not be sent. Default `Not sent`. |

## ChatMessageActions

The row of actions under an assistant reply: copy it, regenerate it, rate it. Pass it as the
`actions` of the `ChatMessage` it belongs to: there it stays out of sight with a pointer until
the reply is hovered or holds the focus, and always shows on touch. On its own it is always
shown.

```tsx
import { ChatMessageActions } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | – | The reply as plain text: what "Copy reply" puts on the clipboard. No copy button without it. |
| `onRegenerate` | `() => void` | – | Shows "Regenerate", called when it is pressed. |
| `feedback` | `'up'`, `'down'`, `null` | – | The feedback given on the reply, when controlled: `'up'`, `'down'` or `null` for none. The two feedback buttons show once `feedback`, `defaultFeedback` or `onFeedbackChange` is set. |
| `defaultFeedback` | `'up'`, `'down'`, `null` | – | Initial feedback, when uncontrolled. Default none. |
| `onFeedbackChange` | `(feedback: ChatFeedback \| null) => void` | – | Called with the feedback to move to; pressing the pressed button again gives `null`. |
| `labels` | `Partial<ChatMessageActionsLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatMessageActions` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ChatFeedback`](#chatfeedback-type), [`ChatMessageActionsLabels`](#chatmessageactionslabels-type).

### ChatFeedback (type)

```ts
type ChatFeedback = 'up' | 'down';
```

### ChatMessageActionsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `actions` | `string` | `'Reply actions'` | Name of the row of actions. Default `Reply actions`. |
| `copy` | `string` | `'Copy reply'` | Name of the copy button. Default `Copy reply`. |
| `copied` | `string` | `'Copied'` | Name of the copy button once copied. Default `Copied`. |
| `regenerate` | `string` | `'Regenerate'` | Name of the regenerate button. Default `Regenerate`. |
| `goodResponse` | `string` | `'Good response'` | Name of the thumbs-up button. Default `Good response`. |
| `badResponse` | `string` | `'Bad response'` | Name of the thumbs-down button. Default `Bad response`. |

## ChatSources

Where an answer comes from: numbered chips under a "Sources" caption, wrapping onto several
lines. Put it in the `children` of a reply, under its text. Titles are text, never HTML.

Only http(s) URLs link out (`target="_blank"`, `rel="noopener noreferrer"`), the same rule as
the links in `MessageText`; any other `href` is shown as a chip with a dashed border, not as a
link.

```tsx
import { ChatSources } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

[Chat/ChatSources in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chatsources--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sources` | `ChatSource[]` | **required** | The sources, in the order of their numbers. With none, nothing is drawn. |
| `label` | `string` | `labels.label`\* | Visible caption of the list, and its accessible name. Default `labels.label`, `Sources`. |
| `labels` | `Partial<ChatSourcesLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatSources` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ChatSource`](#chatsource-type), [`ChatSourcesLabels`](#chatsourceslabels-type).

### ChatSource (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **required** | Title of the page, shown on one line (the full title is its tooltip). |
| `href` | `string` | **required** | Where it lives. Only an http(s) URL becomes a link; anything else (`javascript:`, `file:`, a relative path) shows as plain text. |
| `domain` | `string` | – | Shown after the title. Defaults to the host of `href`, for an http(s) URL only. |

### ChatSourcesLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Sources'` | Caption of the list when the host passes no `label`. Default `Sources`. |
| `newTab` | `string` | `'(opens in a new tab)'` | Read after the title of a source that opens another site. Default `(opens in a new tab)`. |

## ChatSuggestions

Suggested replies as a row of chips, to put above a `ChatComposer`. It sends nothing itself:
`onSelect` gets the picked text and the app answers it as it does a typed message.

```tsx
import { ChatSuggestions } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `suggestions` | `string[]` | **required** | The suggested replies, one chip each. Nothing renders when the list is empty. |
| `onSelect` | `(text: string) => void` | **required** | Called with the text of the chip the user picks. |
| `label` | `string` | `labels.label`\* | Accessible name of the list. Default `labels.label`, `Suggested replies`. |
| `labels` | `Partial<ChatSuggestionsLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatSuggestions` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ChatSuggestionsLabels`](#chatsuggestionslabels-type).

### ChatSuggestionsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Suggested replies'` | Accessible name of the list when the host passes no `label`. Default `Suggested replies`. |

## ChatThread

Scrolling message list. It stays pinned to the newest message while the
reader is at the bottom (new messages, streamed text), and leaves the scroll
position alone once they scroll up to read history.

It is a `role="log"` live region, so screen readers announce new messages.

A conversation between people: the messages by day, the one being typed, and the field to answer.

```tsx
import { useState } from 'react';
import {
  ChatComposer,
  ChatDaySeparator,
  ChatMessage,
  ChatThread,
  ChatTypingIndicator,
} from '@sckyzo/cosmos-react';

type Message = { id: number; from: string; text: string; time: string };

const FIRST: Message[] = [
  { id: 1, from: 'Ana', text: 'node-a02 is down again.', time: '10:32' },
  { id: 2, from: 'Me', text: 'I am on it.', time: '10:33' },
];

export function TeamChat() {
  const [messages, setMessages] = useState(FIRST);
  const send = (text: string) =>
    setMessages((current) => [
      ...current,
      { id: current.length + 1, from: 'Me', text, time: '10:35' },
    ]);
  return (
    <div className="flex h-96 flex-col">
      <ChatThread label="Conversation with Ana">
        <ChatDaySeparator>Today</ChatDaySeparator>
        {messages.map(({ id, from, text, time }) => (
          <ChatMessage
            key={id}
            direction={from === 'Me' ? 'outgoing' : 'incoming'}
            sender={from}
            time={time}
            text={text}
          />
        ))}
        <ChatTypingIndicator name="Ana" />
      </ChatThread>
      <ChatComposer label="Message to Ana" onSend={send} />
    </div>
  );
}
```

A conversation with an assistant: what it ran, its answer with the sources, buttons under it, and questions to start from.

```tsx
import { useState } from 'react';
import {
  ChatComposer,
  ChatMessage,
  ChatMessageActions,
  ChatSources,
  ChatSuggestions,
  ChatThread,
  ChatToolCall,
} from '@sckyzo/cosmos-react';

const ANSWER = 'Two nodes are down: node-a02 and node-c11.';

export function Assistant({ ask }: { ask?: (question: string) => void }) {
  const [question, setQuestion] = useState<string>();
  const send = (text: string) => {
    setQuestion(text);
    ask?.(text);
  };
  return (
    <div className="flex h-96 flex-col">
      <ChatThread label="Conversation with the assistant">
        {question && (
          <>
            <ChatMessage direction="outgoing" sender="You" text={question} />
            <ChatToolCall name="list_nodes" status="done" duration="0.4 s" output="2 nodes down" />
            <ChatMessage
              direction="incoming"
              sender="Assistant"
              bubble={false}
              text={ANSWER}
              actions={<ChatMessageActions text={ANSWER} onRegenerate={() => ask?.(question)} />}
            />
            <ChatSources sources={[{ title: 'Node status', href: '/nodes' }]} />
          </>
        )}
      </ChatThread>
      {!question && (
        <ChatSuggestions
          suggestions={['Which nodes are down?', 'What ran last night?']}
          onSelect={send}
        />
      )}
      <ChatComposer label="Ask a question" onSend={send} />
    </div>
  );
}
```

[Chat/Chat in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | `ChatMessage`, `ChatDaySeparator` and `ChatTypingIndicator` elements. |
| `label` | `string` | `labels.label`\* | Accessible name of the message log. Default `labels.label`, `Conversation`. |
| `labels` | `Partial<ChatThreadLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatThread` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ChatThreadLabels`](#chatthreadlabels-type).

### ChatThreadLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Conversation'` | Accessible name of the message log when the host passes no `label`. Default `Conversation`. |

## ChatToolCall

What the assistant did, as a framed row: a tool call with its status. The whole row is the
disclosure button, closed by default; open, it shows the input and the output. Put it in the
`children` of a reply, above its text.

Only the status text is a live region (`aria-live="polite"`), so a call going from "Running" to
"Done in 1.2s" is announced and the rest of the row is not.

```tsx
import { ChatToolCall } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

[Chat/ChatToolCall in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chattoolcall--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | Name of the tool, in mono: `search_docs`. |
| `status` | `'running'`, `'done'`, `'failed'` | **required** | `running` shows a spinner, `done` a check, `failed` an alert. |
| `duration` | `string` | – | How long it took, formatted by the app (`1.2s`): "Done in 1.2s". Used by `done` only. |
| `input` | `ReactNode` | – | What the tool was called with: shown under "Input" when open (a `CodeBlock`, say). |
| `output` | `ReactNode` | – | What the tool returned: shown under "Output" when open. |
| `open` | `boolean` | – | Open state, when controlled. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `labels` | `Partial<ChatToolCallLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatToolCall` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ChatToolCallLabels`](#chattoolcalllabels-type).

### ChatToolCallLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `running` | `string` | `'Running'` | The status of a running call. Default `Running`. |
| `failed` | `string` | `'Failed'` | … a failed call. Default `Failed`. |
| `done` | `string` | `'Done'` | … a finished call, with no duration. Default `Done`. |
| `doneIn` | `(duration: string) => string` | `Done in 1.2s` | … a finished call, given how long it took (written by the app). Default `Done in 1.2s`. |
| `input` | `string` | `'Input'` | Caption of the input when the call is open. Default `Input`. |
| `output` | `string` | `'Output'` | Caption of the output. Default `Output`. |

## ChatTypingIndicator

Three animated dots in an incoming bubble: `name` is typing.

```tsx
import { ChatTypingIndicator } from '@sckyzo/cosmos-react';
```

Used in the example of [`ChatThread`](#chatthread).

[Chat/Chat in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chat--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | Who is typing, read by screen readers. |
| `labels` | `Partial<ChatTypingIndicatorLabels>` | – | The texts it writes, over `LabelsProvider`'s `chatTypingIndicator` and the English defaults. |

Types: [`ChatTypingIndicatorLabels`](#chattypingindicatorlabels-type).

### ChatTypingIndicatorLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `typing` | `(name: string) => string` | `Assistant is typing` | What a screen reader hears, given the name. Default `Assistant is typing`. |

## Chatbot

Floating chat widget: a launcher at the bottom right opens a chat panel,
full-screen under 480px. No network code: the app owns `messages` and
answers `onSend`, so any backend fits.

The panel is portaled to `<body>`. Opening moves focus to the composer,
Escape closes and focus goes back to the launcher. It opens like a dialog: it fades in,
rises 16px and grows from 95% out of the corner nearest the launcher (mirrored in right to
left), over the base duration, and leaves over the shorter exit one. Once closed it is out of
the way (`inert`) while it leaves, and gone at once when nothing animates.

A help bubble in the corner of the app. The app holds the messages and gets each question.

```tsx
import { useState } from 'react';
import { Chatbot, type ChatbotMessage } from '@sckyzo/cosmos-react';

export function HelpBubble({
  answer = async () => 'Let me look into it.',
}: {
  answer?: (question: string) => Promise<string>;
}) {
  const [messages, setMessages] = useState<ChatbotMessage[]>([
    { id: '1', role: 'bot', text: 'Hello! What can I do for you?' },
  ]);
  const [typing, setTyping] = useState(false);
  const add = (role: 'user' | 'bot', text: string) =>
    setMessages((current) => [...current, { id: String(current.length + 1), role, text }]);

  return (
    <Chatbot
      messages={messages}
      typing={typing}
      suggestions={['How do I add a host?', 'Where are my invoices?']}
      onSend={async (text) => {
        add('user', text);
        setTyping(true);
        add('bot', await answer(text));
        setTyping(false);
      }}
    />
  );
}
```

[Chat/Chatbot in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/chat-chatbot--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `messages` | `ChatbotMessage[]` | **required** | The conversation, owned by the app. |
| `onSend` | `(text: string) => void` | **required** | Called with the text the user sends, or the suggested reply they pick. |
| `open` | `boolean` | – | Open state, when controlled. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `title` | `string` | `labels.title`\* | Name of the bot, shown in the panel header. Default `labels.title`, `Assistant`. |
| `subtitle` | `string` | – | Line under the title, e.g. `Replies in a few seconds`. |
| `userName` | `string` | `labels.you`\* | Name read before the user's messages. Default `labels.you`, `You`. |
| `typing` | `boolean` | `false` | The bot is composing a reply: shows the typing indicator. |
| `suggestions` | `string[]` | – | Suggested replies shown as chips above the composer. |
| `error` | `string` | – | Error shown above the composer, with a Retry button when `onRetry` is set. |
| `onRetry` | `() => void` | – | Called by the Retry button next to `error`, which is only there when this is given. |
| `unreadCount` | `number` | `0` | Unread messages, shown as a badge on the launcher while the panel is closed. |
| `labels` | `Partial<ChatbotLabels>` | – | The texts the panel writes itself (the launcher, the close and retry buttons, the name of the log), over `LabelsProvider`'s `chatbot` and the English defaults. The composer, the suggestions and the thread inside it read their own keys (`chatComposer`, `chatSuggestions`, `chatThread`). |

Types: [`ChatbotMessage`](#chatbotmessage-type), [`ChatbotLabels`](#chatbotlabels-type).

### ChatbotMessage (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique in the conversation. |
| `role` | `'user'`, `'bot'` | **required** | `user` messages sit on the right, `bot` ones on the left. |
| `text` | `string` | **required** | Rendered as text, never HTML. |
| `time` | `string` | – | When it was sent, already written ("10:42"), next to the message. None when omitted. |
| `status` | `'sending'`, `'sent'`, `'delivered'`, `'read'`, `'failed'` | – | Delivery state of a user message. |
| `streaming` | `boolean` | – | The bot reply is still arriving in chunks: shows a caret. |

### ChatbotLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Assistant'` | Name of the bot in the header, when the host passes no `title`. Default `Assistant`. |
| `you` | `string` | `'You'` | Name read before the user's messages, when the host passes no `userName`. Default `You`. |
| `launcher` | `string` | `'Open chat'` | Name of the launcher. Default `Open chat`. |
| `launcherUnread` | `(launcher: string, count: number) => string` | `Open chat, 3 unread` | Name of the launcher while the panel is closed with unread messages, given `launcher` and the count. Default `Open chat, 3 unread`. |
| `close` | `string` | `'Close chat'` | Name of the button that closes the panel. Default `Close chat`. |
| `conversationWith` | `(title: string) => string` | `Conversation with Assistant` | Name of the message log, given the bot's name. Default `Conversation with Assistant`. |
| `retry` | `string` | `'Retry'` | The button that retries after an `error`, shown with `onRetry`. Default `Retry`. |
