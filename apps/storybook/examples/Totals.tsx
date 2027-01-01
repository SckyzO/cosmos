// The foot of an invoice: the lines, the total, and how each amount is written. `Amount` writes one
// amount anywhere.

import { Amount, Totals } from '@sckyzo/cosmos-react';

export const InvoiceTotals = () => (
  <>
    <Totals currency="EUR">
      <Totals.Row label="Subtotal" value={1620.5} />
      <Totals.Row label="VAT (20%)" value={324.1} />
      <Totals.Total label="Total" value={1944.6} />
      <Totals.Note>Due on 31 January 2027.</Totals.Note>
    </Totals>
    <p>
      Already paid: <Amount value={500} currency="EUR" />
    </p>
  </>
);
