// A text with its formatting. It is an entry of its own: install the Tiptap packages it lists.

import { useState } from 'react';
import { RichTextEditor } from '@sckyzo/cosmos-react/editor';

export function NoteEditor() {
  const [html, setHtml] = useState('<p>node-a02 is <strong>down</strong>.</p>');
  return <RichTextEditor label="Note" value={html} onChange={setHtml} />;
}
