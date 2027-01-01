// A conversation with an assistant: what it ran, its answer with the sources, buttons under it, and
// questions to start from.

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
