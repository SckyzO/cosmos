// The discussion under a ticket: the comments, the answers, and the field to write one.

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
