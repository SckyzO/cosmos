// The rows of a `Table` while they load: the header stays, and the rows take the place of the ones
// to come.

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSkeletonRows,
} from '@sckyzo/cosmos-react';

export const JobsTable = ({ jobs }: { jobs?: { id: number; name: string }[] }) => (
  <Table aria-busy={jobs === undefined}>
    <TableHead>
      <TableRow>
        <TableHeaderCell>Job</TableHeaderCell>
        <TableHeaderCell>Name</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {jobs === undefined ? (
        <TableSkeletonRows rows={3} columns={2} />
      ) : (
        jobs.map(({ id, name }) => (
          <TableRow key={id}>
            <TableCell>{id}</TableCell>
            <TableCell>{name}</TableCell>
          </TableRow>
        ))
      )}
    </TableBody>
  </Table>
);
