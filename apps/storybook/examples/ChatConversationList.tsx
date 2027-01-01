// The conversations beside a chat, with what is unread and who is there.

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
