// A help bubble in the corner of the app. The app holds the messages and gets each question.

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
