// A short table drawn by hand, with its caption and its total. `TableIdCell`, `TableIdentityCell`,
// `TableDescriptionCell` and `TableAmountCell` (a gain or a loss) are the content of a `TableCell`.
// To sort, filter or page the rows, use `DataTable`.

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

const ENTRIES = [
  { id: 'CR-1042', member: 'Ana Ruiz', project: 'Climate', note: 'GPU hours', amount: -1280 },
  { id: 'CR-1043', member: 'Ben Okafor', project: 'Render', note: 'Refund', amount: 340.5 },
];

export const CreditsTable = () => (
  <Table>
    <TableCaption>Credits of January</TableCaption>
    <TableHead>
      <TableRow>
        <TableHeaderCell>Entry</TableHeaderCell>
        <TableHeaderCell>Member</TableHeaderCell>
        <TableHeaderCell>Note</TableHeaderCell>
        <TableHeaderCell numeric>Amount</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {ENTRIES.map(({ id, member, project, note, amount }) => (
        <TableRow key={id}>
          <TableCell>
            <TableIdCell>{id}</TableIdCell>
          </TableCell>
          <TableCell>
            <TableIdentityCell title={member} subtitle={project} />
          </TableCell>
          <TableCell>
            <TableDescriptionCell>{note}</TableDescriptionCell>
          </TableCell>
          <TableCell numeric>
            <TableAmountCell value={amount} currency="EUR" />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
    <TableFoot>
      <TableRow>
        <TableCell colSpan={3}>Total</TableCell>
        <TableCell numeric>
          <TableAmountCell
            value={ENTRIES.reduce((sum, { amount }) => sum + amount, 0)}
            currency="EUR"
          />
        </TableCell>
      </TableRow>
    </TableFoot>
  </Table>
);
