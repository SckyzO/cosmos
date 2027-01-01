// Questions that open one at a time. With `type="multiple"` several stay open, and the value is a
// list.

import { Accordion } from '@sckyzo/cosmos-react';

const QUESTIONS = [
  { id: 'data', question: 'Where is the data kept?', answer: 'In the region you picked.' },
  { id: 'export', question: 'Can I export it?', answer: 'Yes, as CSV or through the API.' },
];

export const Faq = () => (
  <Accordion type="single" collapsible defaultValue="data">
    {QUESTIONS.map(({ id, question, answer }) => (
      <Accordion.Item key={id} value={id}>
        <Accordion.Trigger>{question}</Accordion.Trigger>
        <Accordion.Content>{answer}</Accordion.Content>
      </Accordion.Item>
    ))}
  </Accordion>
);
