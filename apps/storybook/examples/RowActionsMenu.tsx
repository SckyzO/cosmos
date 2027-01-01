// Several actions on a row, in a menu at its end.

import { Pencil, Trash2 } from 'lucide-react';
import { DataTable, Menu, RowActionsMenu } from '@sckyzo/cosmos-react';

type Member = { id: number; name: string };

const MEMBERS: Member[] = [
  { id: 1, name: 'Ana Ruiz' },
  { id: 2, name: 'Ben Okafor' },
];

export function MembersTable({
  edit,
  remove,
}: {
  edit?: (member: Member) => void;
  remove?: (member: Member) => void;
}) {
  return (
    <DataTable
      aria-label="Members"
      rows={MEMBERS}
      columns={[{ key: 'name', label: 'Name', render: (member) => member.name }]}
      rowKey={(member) => member.id}
      renderRowAction={(member) => (
        <RowActionsMenu aria-label={`Actions for ${member.name}`}>
          <Menu.Item icon={Pencil} onSelect={() => edit?.(member)}>
            Edit
          </Menu.Item>
          <Menu.Item icon={Trash2} intent="danger" onSelect={() => remove?.(member)}>
            Remove
          </Menu.Item>
        </RowActionsMenu>
      )}
    />
  );
}
