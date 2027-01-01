// A conversation between people: the messages by day, the one being typed, and the field to answer.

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
