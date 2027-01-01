// A list beside the message it opens. Below `lg` one pane shows at a time: `activePane` says which,
// and the detail has a button back to the list.

import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button, NotificationRow, SplitView } from '@sckyzo/cosmos-react';

const MESSAGES = [
  { id: 1, title: 'Maintenance on Sunday', text: 'Rack B is off from 8 to 10.' },
  { id: 2, title: 'New GPU nodes', text: 'Eight nodes joined the partition.' },
];

export function Inbox() {
  const [pane, setPane] = useState('list');
  const [open, setOpen] = useState(MESSAGES[0]);
  return (
    <SplitView activePane={pane} onActivePaneChange={setPane} className="h-96">
      <SplitView.Pane id="list" label="Messages" width="w-80">
        {MESSAGES.map((message) => (
          <NotificationRow
            key={message.id}
            intent="info"
            title={message.title}
            subtitle={message.text}
            onClick={() => {
              setOpen(message);
              setPane('detail');
            }}
          />
        ))}
      </SplitView.Pane>
      <SplitView.Pane id="detail" label="Message">
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          className="lg:hidden"
          onClick={() => setPane('list')}
        >
          Messages
        </Button>
        <h2>{open.title}</h2>
        <p>{open.text}</p>
      </SplitView.Pane>
    </SplitView>
  );
}
