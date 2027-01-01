// A short table drawn by hand, with its caption, its total and the cells made for an amount, an id
// or a person. To sort, filter or page the rows, use `DataTable`.

import {
  Table,
  TableAmountCell,
  TableBody,
  TableCaption,
  TableCell,
  TableDescriptionCell,
  TableFoot,
  TableHead,
  TableHeaderCell,
  TableIdCell,
  TableIdentityCell,
  TableRow,
} from '@sckyzo/cosmos-react';

const INVOICES = [
  { id: 'INV-1042', member: 'Ana Ruiz', project: 'Climate', note: 'GPU hours', amount: 1280 },
  { id: 'INV-1043', member: 'Ben Okafor', project: 'Render', note: 'Storage', amount: 340.5 },
];

export const InvoicesTable = () => (
  <Table>
    <TableCaption>Invoices of January</TableCaption>
    <TableHead>
      <TableRow>
        <TableHeaderCell>Invoice</TableHeaderCell>
        <TableHeaderCell>Member</TableHeaderCell>
        <TableHeaderCell>Note</TableHeaderCell>
        <TableHeaderCell numeric>Amount</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {INVOICES.map(({ id, member, project, note, amount }) => (
        <TableRow key={id}>
          <TableIdCell>{id}</TableIdCell>
          <TableIdentityCell title={member} subtitle={project} />
          <TableDescriptionCell>{note}</TableDescriptionCell>
          <TableAmountCell value={amount} currency="EUR" />
        </TableRow>
      ))}
    </TableBody>
    <TableFoot>
      <TableRow>
        <TableCell colSpan={3}>Total</TableCell>
        <TableAmountCell
          value={INVOICES.reduce((sum, { amount }) => sum + amount, 0)}
          currency="EUR"
        />
      </TableRow>
    </TableFoot>
  </Table>
);
