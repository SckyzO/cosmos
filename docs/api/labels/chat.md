# Chat: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Chat group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../chat.md).

## ChatComposerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `field` | `string` | `'Message'` | Accessible name of the textarea when the host passes no `label`. Default `Message`. |
| `placeholder` | `string` | `'Write a message…'` | Placeholder of the textarea. Default `Write a message…`. |
| `send` | `string` | `'Send message'` | Name of the send button. Default `Send message`. |
| `stop` | `string` | `'Stop generating'` | Name of the Stop button, while a reply is `generating`. Default `Stop generating`. |

## ChatConversationListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Conversations'` | Accessible name of the list when the host passes no `label`. Default `Conversations`. |
| `unread` | `(count: number) => string` | `3 unread` | Read in place of the unread count of a conversation, given the count. Default `3 unread`. |
| `online` | `string` | `'online'` | Read after the name of a conversation whose contact is online. Default `online`. |
| `away` | `string` | `'away'` | … away. Default `away`. |
| `offline` | `string` | `'offline'` | … offline. Default `offline`. |

## ChatMessageLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sending` | `string` | `'Sending'` | Read after a message being sent. Default `Sending`. |
| `sent` | `string` | `'Sent'` | … sent. Default `Sent`. |
| `delivered` | `string` | `'Delivered'` | … delivered. Default `Delivered`. |
| `read` | `string` | `'Read'` | … read. Default `Read`. |
| `failed` | `string` | `'Not sent'` | … that could not be sent. Default `Not sent`. |

## ChatMessageActionsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `actions` | `string` | `'Reply actions'` | Name of the row of actions. Default `Reply actions`. |
| `copy` | `string` | `'Copy reply'` | Name of the copy button. Default `Copy reply`. |
| `copied` | `string` | `'Copied'` | Name of the copy button once copied. Default `Copied`. |
| `regenerate` | `string` | `'Regenerate'` | Name of the regenerate button. Default `Regenerate`. |
| `goodResponse` | `string` | `'Good response'` | Name of the thumbs-up button. Default `Good response`. |
| `badResponse` | `string` | `'Bad response'` | Name of the thumbs-down button. Default `Bad response`. |

## ChatSourcesLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Sources'` | Caption of the list when the host passes no `label`. Default `Sources`. |
| `newTab` | `string` | `'(opens in a new tab)'` | Read after the title of a source that opens another site. Default `(opens in a new tab)`. |

## ChatSuggestionsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Suggested replies'` | Accessible name of the list when the host passes no `label`. Default `Suggested replies`. |

## ChatThreadLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Conversation'` | Accessible name of the message log when the host passes no `label`. Default `Conversation`. |

## ChatToolCallLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `running` | `string` | `'Running'` | The status of a running call. Default `Running`. |
| `failed` | `string` | `'Failed'` | … a failed call. Default `Failed`. |
| `done` | `string` | `'Done'` | … a finished call, with no duration. Default `Done`. |
| `doneIn` | `(duration: string) => string` | `Done in 1.2s` | … a finished call, given how long it took (written by the app). Default `Done in 1.2s`. |
| `input` | `string` | `'Input'` | Caption of the input when the call is open. Default `Input`. |
| `output` | `string` | `'Output'` | Caption of the output. Default `Output`. |

## ChatTypingIndicatorLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `typing` | `(name: string) => string` | `Assistant is typing` | What a screen reader hears, given the name. Default `Assistant is typing`. |

## ChatbotLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Assistant'` | Name of the bot in the header, when the host passes no `title`. Default `Assistant`. |
| `you` | `string` | `'You'` | Name read before the user's messages, when the host passes no `userName`. Default `You`. |
| `launcher` | `string` | `'Open chat'` | Name of the launcher. Default `Open chat`. |
| `launcherUnread` | `(launcher: string, count: number) => string` | `Open chat, 3 unread` | Name of the launcher while the panel is closed with unread messages, given `launcher` and the count. Default `Open chat, 3 unread`. |
| `close` | `string` | `'Close chat'` | Name of the button that closes the panel. Default `Close chat`. |
| `conversationWith` | `(title: string) => string` | `Conversation with Assistant` | Name of the message log, given the bot's name. Default `Conversation with Assistant`. |
| `retry` | `string` | `'Retry'` | The button that retries after an `error`, shown with `onRetry`. Default `Retry`. |
