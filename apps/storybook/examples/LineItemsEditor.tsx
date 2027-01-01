// The lines of an invoice: what, how many, at what rate. The second argument of `onChange` gives the
// total.

import { useState } from 'react';
import { LineItemsEditor, type LineItem } from '@sckyzo/cosmos-react';

export function InvoiceLines() {
  const [lines, setLines] = useState<LineItem[]>([
    { id: '1', item: 'GPU hours', quantity: 120, rate: 2.5 },
  ]);
  const [total, setTotal] = useState(300);
  return (
    <>
      <LineItemsEditor
        currency="EUR"
        value={lines}
        onChange={(next, { subtotal }) => {
          setLines(next);
          setTotal(subtotal);
        }}
        catalogue={[
          { label: 'GPU hours', rate: 2.5 },
          { label: 'Storage, per TB', rate: 20 },
        ]}
      />
      <p>Sent as {total} EUR.</p>
    </>
  );
}
