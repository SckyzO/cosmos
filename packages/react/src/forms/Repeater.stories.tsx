import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { expectNoHorizontalOverflow, mobileViewport } from '../storybook-helpers';
import { Input } from './Input';
import { Repeater, type RepeaterProps } from './Repeater';

type Link = { name: string; url: string };

const LINKS: Link[] = [
  { name: 'Wiki', url: 'https://wiki.example.org' },
  { name: 'Tickets', url: 'https://tickets.example.org' },
];

const isUrl = (url: string) => /^https?:\/\/\S+$/.test(url);

// The custom links of a settings page: a name and a URL a row, controlled by the page.
const Links = ({
  initial = LINKS,
  onChange,
  ...props
}: Partial<Omit<RepeaterProps<Link>, 'value' | 'children'>> & { initial?: Link[] }) => {
  const [links, setLinks] = useState(initial);
  return (
    <Repeater<Link>
      value={links}
      onChange={(next) => {
        setLinks(next);
        onChange?.(next);
      }}
      create={() => ({ name: '', url: 'https://' })}
      rowLabel={(link, index) => link.name || `Link ${index + 1}`}
      labels={{ add: 'Add a link', empty: 'No custom link. The sidebar shows the services only.' }}
      {...props}
    >
      {(link, { label, update }) => (
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="sm:w-40">
            <Input
              aria-label={`Name, ${label}`}
              placeholder="Name"
              value={link.name}
              onChange={(event) => update({ ...link, name: event.target.value })}
            />
          </div>
          <div className="min-w-0 flex-1">
            <Input
              aria-label={`URL, ${label}`}
              value={link.url}
              error={isUrl(link.url) ? undefined : 'An http or https URL'}
              onChange={(event) => update((current) => ({ ...current, url: event.target.value }))}
            />
          </div>
        </div>
      )}
    </Repeater>
  );
};

const meta = {
  title: 'Forms/Repeater',
  component: Repeater,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof Repeater>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Rows of the host's fields, a remove button on each, and "Add" under them. */
export const Default: Story = {
  args: { create: () => null, children: () => null },
  render: () => (
    <div className="max-w-2xl">
      <Links />
    </div>
  ),
};

/** No row yet: the `empty` label, and "Add". */
export const Empty: Story = {
  ...Default,
  render: () => (
    <div className="max-w-2xl">
      <Links initial={[]} />
    </div>
  ),
};

/** `max` disables "Add" once that many rows are there, and says so next to it. */
export const WithMax: Story = {
  ...Default,
  render: () => (
    <div className="max-w-2xl">
      <Links max={2} />
    </div>
  ),
};

/** Uncontrolled, with the default labels: `defaultValue`, and plain text rows. */
export const Uncontrolled: Story = {
  ...Default,
  render: () => (
    <div className="max-w-md">
      <Repeater<string> defaultValue={['web01', 'web02']} create={() => ''}>
        {(host, { label, update }) => (
          <Input
            aria-label={`Host, ${label}`}
            value={host}
            onChange={(event) => update(event.target.value)}
          />
        )}
      </Repeater>
    </div>
  ),
};

// ── Checks ───────────────────────────────────────────────────────────────────

export const AddFocusesTheNewRow: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  render: () => <Links onChange={onLinksChange} />,
  play: async ({ canvas }) => {
    onLinksChange.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Add a link' }));
    // The new row is named by its position until it has a name, and its first field has the focus.
    const row = canvas.getByRole('group', { name: 'Link 3' });
    await expect(within(row).getByRole('textbox', { name: 'Name, Link 3' })).toHaveFocus();
    await expect(onLinksChange).toHaveBeenLastCalledWith([...LINKS, { name: '', url: 'https://' }]);
    await expect(canvas.getByRole('status')).toHaveTextContent('Link 3 added');
    // Typing goes through `update` to the host.
    await userEvent.keyboard('Status');
    await expect(canvas.getByRole('group', { name: 'Status' })).toBeVisible();
  },
};

const onLinksChange = fn();

export const RemoveKeepsTheFocusInPlace: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Links
      initial={[
        { name: 'A', url: 'https://a.example' },
        { name: 'B', url: 'https://b.example' },
        { name: 'C', url: 'https://c.example' },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    // The first row goes: the row that took its place has the focus.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove A' }));
    await expect(canvas.getByRole('button', { name: 'Remove B' })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('A removed, 2 left');
    // The last row goes: the new last one has it.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove C' }));
    await expect(canvas.getByRole('button', { name: 'Remove B' })).toHaveFocus();
    // No row left: "Add" has it, under the empty text.
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Add a link' })).toHaveFocus();
    await expect(
      canvas.getByText('No custom link. The sidebar shows the services only.')
    ).toBeVisible();
  },
};

export const MaxDisablesAdd: Story = {
  ...WithMax,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const add = canvas.getByRole('button', { name: 'Add a link' });
    await expect(add).toBeDisabled();
    await expect(add).toHaveAccessibleDescription('Up to 2');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Wiki' }));
    await expect(add).toBeEnabled();
    await expect(canvas.queryByText('Up to 2')).toBeNull();
  },
};

export const UncontrolledAddsAndRemoves: Story = {
  ...Uncontrolled,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await expect(canvas.getByRole('textbox', { name: 'Host, Row 3' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Row 1' }));
    await expect(
      canvas.getAllByRole('textbox').map((input) => (input as HTMLInputElement).value)
    ).toEqual(['web02', '']);
  },
};

/** The provider's French reaches the repeater, and its own `labels` win over the provider's. */
export const LabelsFromProviderAndProp: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        repeater: {
          add: 'Ajouter',
          row: (n) => `Ligne ${n}`,
          remove: (row) => `Retirer ${row}`,
          empty: 'Rien pour l’instant',
          maxReached: (max) => `${max} au maximum`,
        },
      }}
    >
      <div className="space-y-6">
        <div role="region" aria-label="Avec lignes">
          <Repeater<string> defaultValue={['a']} create={() => ''} max={1}>
            {(value, { label }) => <Input aria-label={label} value={value} readOnly />}
          </Repeater>
        </div>
        <div role="region" aria-label="Vide">
          <Repeater<string> defaultValue={[]} create={() => ''} labels={{ empty: 'Aucun hôte' }}>
            {() => null}
          </Repeater>
        </div>
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const rows = within(canvas.getByRole('region', { name: 'Avec lignes' }));
    await expect(rows.getByRole('button', { name: 'Retirer Ligne 1' })).toBeVisible();
    await expect(rows.getByText('1 au maximum')).toBeVisible();
    const empty = within(canvas.getByRole('region', { name: 'Vide' }));
    await expect(empty.getByText('Aucun hôte')).toBeVisible();
    await expect(empty.getByRole('button', { name: 'Ajouter' })).toBeVisible();
  },
};

/** On a phone the fields of a row stack, the remove button stays beside them, and nothing scrolls sideways. */
export const OnAPhoneChecks: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Remove Wiki' })).toBeVisible();
    expectNoHorizontalOverflow();
  },
};
