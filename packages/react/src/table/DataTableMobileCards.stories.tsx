import { clsx } from 'clsx';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { SectionCard } from '../templates/SectionCard';
import { Card } from '../ui/Card';
import { Menu } from '../ui/Menu';
import { expectNoHorizontalOverflow, mobileViewport, portalDocsParams } from '../storybook-helpers';
import { tokenMs, transitionDelayMs, transitionMs } from '../storybook-motion';
import { InEachDensity, expectDensitySteps } from '../storybook-density';
import {
  SlowFolds,
  clipOf,
  expectFoldClosed,
  expectFoldOpen,
  finishAnimations,
  foldOf,
  closedRotation,
  rotationOf,
} from '../storybook-folds';
import { DataTable } from './DataTable';
import { RowActionsMenu } from './RowActionsMenu';
import {
  FRENCH_TABLE_LABELS,
  PEOPLE,
  patchColumns,
  peopleColumns,
  pickColumns,
  withIdentity,
  type Person,
} from './storybook-fixtures';

// DataTable's `mobileLayout="cards"`, in its own file with the other DataTable additions:
// DataTable.stories.tsx is already one of the largest stories files of the package.
const meta = {
  title: 'Tables/DataTable cards on phones',
  component: DataTable,
  parameters: { ...portalDocsParams.lg(), layout: 'padded' },
  tags: ['autodocs'],
  args: { rows: [], columns: [], rowKey: () => '' },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

// Six of the shared people. The person is the title of the card, Last seen stays out of it and Team
// is called Squad there.
const rows = PEOPLE.slice(0, 6);

const columns = patchColumns(
  withIdentity(pickColumns(peopleColumns, ['name', 'role', 'status', 'team', 'lastSeen'])),
  {
    name: { label: 'User', mobile: 'title' },
    team: { mobileLabel: 'Squad' },
    lastSeen: { mobile: 'hidden' },
  }
);

const rowAction = (onAction?: (user: Person) => void) => (r: Person) => (
  <RowActionsMenu aria-label={`Actions for ${r.name}`}>
    <Menu.Item onClick={() => onAction?.(r)}>Edit</Menu.Item>
    <Menu.Item intent="danger">Remove</Menu.Item>
  </RowActionsMenu>
);

const cards = (canvas: ReturnType<typeof within>) => canvas.getAllByRole('listitem');
const titleOf = (card: HTMLElement) =>
  within(card).getByText(/^\p{Lu}\p{L}+ \p{Lu}\p{L}+$/u).textContent;

/**
 * `mobileLayout="cards"`: below `sm` each row is a block of the table card. The first line holds
 * the checkbox, the `mobile: 'title'` column and the row action; under it, one label/value pair
 * per column. `Last seen` is `mobile: 'hidden'`, `Team` is relabelled `Squad`. The second line of
 * the toolbar has the "Filters" button, the "Sort by" select and the columns button.
 */
const cardsStory: Story = {
  globals: mobileViewport,
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
      selectable
      columnsMenu
      defaultSearchValue=""
      labels={{ searchPlaceholder: 'Search users…' }}
      renderRowAction={rowAction()}
    />
  ),
};

export const CardsChecks: Story = {
  ...cardsStory,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const list = canvas.getByRole('list', { name: 'Users' });
    await expect(list).toBeVisible();
    await expect(cards(within(list))).toHaveLength(rows.length);
    // The table is still in the DOM, out of the accessibility tree.
    await expect(canvas.queryByRole('table')).toBeNull();
    await expect(canvas.getByRole('combobox', { name: 'Sort by' })).toBeVisible();
    await expect(
      canvas.getAllByRole('button', { name: 'Columns' }).filter((b) => b.offsetParent)
    ).toHaveLength(1);
  },
};

/** The same cards on a table with only a title and an action: no pairs, no sort, no toolbar. */
const cardsWithoutPairs: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows}
      columns={[{ ...columns[0]!, sortable: false }]}
      rowKey={(r) => r.id}
      mobileLayout="cards"
      renderRowAction={rowAction()}
    />
  ),
};

export const CardsWithoutPairsChecks: Story = {
  ...cardsWithoutPairs,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    await expect(cards(canvas)).toHaveLength(rows.length);
    await expect(canvas.queryByRole('combobox', { name: 'Sort by' })).toBeNull();
    await expect(canvas.queryAllByRole('term')).toHaveLength(0);
  },
};

/** The cards show what the table shows: every shown column of every row, the hidden one left out. */
export const CardsShowTheTableData: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const items = cards(canvas);
    await expect(items).toHaveLength(rows.length);
    // The table is hidden below `sm`; read its cells to compare.
    const tableRows = Array.from(canvasElement.querySelectorAll('tbody tr'));
    await expect(tableRows).toHaveLength(rows.length);
    const shown = columns.filter((c) => c.mobile !== 'hidden');
    tableRows.forEach((tr, r) => {
      const cells = Array.from(tr.querySelectorAll('td')).map((td) => td.textContent?.trim());
      const card = within(items[r]!);
      shown.forEach((col, c) => {
        const cell = cells[columns.indexOf(col)]!;
        if (c === 0) {
          // The title column: the card holds the same cell.
          expect(items[r]!.textContent).toContain(cell);
        } else {
          const label = String(col.mobileLabel ?? col.label);
          const term = card.getByText(label, { selector: 'dt' });
          expect(term.nextElementSibling?.textContent?.trim()).toBe(cell);
        }
      });
      expect(items[r]!.textContent).not.toContain(rows[r]!.lastSeen);
    });
  },
};

/** Screen readers: a list of cards, each pair a term and its description, no table roles left. */
export const CardsAreAListForScreenReaders: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows.slice(0, 2)}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    // Hidden by `display: none`, so neither a role nor a name of it is reachable.
    for (const role of ['table', 'row', 'cell', 'columnheader']) {
      await expect(canvas.queryByRole(role)).toBeNull();
    }
    const table = canvasElement.querySelector('table')!;
    await expect(getComputedStyle(table.parentElement!).display).toBe('none');
    const list = canvas.getByRole('list', { name: 'Users' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    // Role `term`/`definition` come from `dt`/`dd`: one of each per pair (Role, Status, Squad).
    const first = within(within(list).getAllByRole('listitem')[0]!);
    await expect(first.getAllByRole('term').map((t) => t.textContent)).toEqual([
      'Role',
      'Status',
      'Squad',
    ]);
    await expect(first.getAllByRole('definition').map((d) => d.textContent)).toEqual([
      'Engineer',
      'Active',
      'Core',
    ]);
  },
};

/** The checkbox of a card selects its row, and the toolbar counts it. */
const cardsSelection: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  args: { onSelectionChange: fn() },
  render: (args) => (
    <DataTable
      aria-label="Users"
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
      selectable
      onSelectionChange={args.onSelectionChange}
    />
  ),
};

export const CardsSelectionChecks: Story = {
  ...cardsSelection,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, args }) => {
    const first = canvas.getByRole('checkbox', { name: 'Select row user-1' });
    await userEvent.click(first);
    await expect(first).toBeChecked();
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(new Set(['user-1']));
    await expect(canvas.getByText('1 selected')).toBeVisible();
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row user-3' }));
    await expect(canvas.getByText('2 selected')).toBeVisible();
    await userEvent.click(first);
    await expect(first).not.toBeChecked();
    expectNoHorizontalOverflow();
  },
};

/**
 * `cardsSelectAll`: a "Select all rows" checkbox above the cards, with the three states of the one
 * in the table's header.
 */
const cardsSelectAll: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  args: { onSelectionChange: fn() },
  render: (args) => (
    <DataTable
      aria-label="Users"
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
      selectable
      cardsSelectAll
      defaultSearchValue=""
      onSelectionChange={args.onSelectionChange}
    />
  ),
};

/** It selects the rows the search keeps and no other, on every page, and goes with the last card. */
export const CardsSelectAllChecks: Story = {
  ...cardsSelectAll,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, args }) => {
    const all = canvas.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows' });
    await expect(canvas.getByText('Select all rows')).toBeVisible();
    await expect(all).not.toBeChecked();
    // Above the first card.
    await expect(all.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      cards(canvas)[0]!.getBoundingClientRect().top
    );
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row user-1' }));
    await expect(all).toBePartiallyChecked();
    const search = canvas.getByRole('searchbox', { name: 'Search rows' });
    await userEvent.type(search, rows[2]!.name);
    await waitFor(() => expect(cards(canvas)).toHaveLength(1));
    await expect(all).not.toBePartiallyChecked();
    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(new Set(['user-1', rows[2]!.id]));
    await userEvent.click(all);
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(new Set(['user-1']));
    await userEvent.type(search, 'zzz');
    await waitFor(() =>
      expect(canvas.queryByRole('checkbox', { name: 'Select all rows' })).toBeNull()
    );
    expectNoHorizontalOverflow();
  },
};

/** Without the prop, or on a table with no selection, the cards have no such checkbox. */
export const CardsHaveNoSelectAllByDefaultChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <>
      {[{ selectable: true }, { cardsSelectAll: true }].map((props, i) => (
        <DataTable
          key={i}
          aria-label={`Users ${i}`}
          rows={rows.slice(0, 2)}
          columns={columns}
          rowKey={(r) => r.id}
          mobileLayout="cards"
          {...props}
        />
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    await expect(cards(canvas)).toHaveLength(4);
    await expect(canvas.queryByRole('checkbox', { name: 'Select all rows' })).toBeNull();
  },
};

/** The action at the end of a card's first line opens its menu, and acts on that row. */
const cardsRowAction: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  args: { onRowClick: fn() },
  render: function Render(args) {
    const [acted, setActed] = useState('');
    return (
      <>
        <DataTable
          aria-label="Users"
          rows={rows}
          columns={columns}
          rowKey={(r) => r.id}
          mobileLayout="cards"
          onRowClick={args.onRowClick}
          renderRowAction={rowAction((u) => setActed(u.name))}
        />
        <p role="status">{acted && `Edit ${acted}`}</p>
      </>
    );
  },
};

export const CardsRowActionChecks: Story = {
  ...cardsRowAction,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions for Grace Hopper' }));
    await userEvent.click(await within(document.body).findByRole('menuitem', { name: 'Edit' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Edit Grace Hopper'));
    // The action is not a click on the card.
    await expect(args.onRowClick).not.toHaveBeenCalled();
    // A click on the card itself is.
    await userEvent.click(within(cards(canvas)[2]!).getByText('Engineer'));
    await expect(args.onRowClick).toHaveBeenCalledWith(rows[2]);
  },
};

/** "Sort by" lists the sortable columns, both ways; the cards follow, and "Default order" undoes it. */
const cardsSort: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
    />
  ),
};

export const CardsSortChecks: Story = {
  ...cardsSort,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const sort = canvas.getByRole('combobox', { name: 'Sort by' });
    const options = within(sort)
      .getAllByRole('option')
      .map((o) => o.textContent);
    await expect(options).toEqual([
      'Default order',
      'User, ascending',
      'User, descending',
      'Role, ascending',
      'Role, descending',
    ]);
    const names = () => cards(canvas).map(titleOf);
    const byName = [...rows].map((r) => r.name).sort();
    await userEvent.selectOptions(sort, 'name:desc');
    await expect(names()).toEqual([...byName].reverse());
    await userEvent.selectOptions(sort, 'name:asc');
    await expect(names()).toEqual(byName);
    await userEvent.selectOptions(sort, 'role:asc');
    await expect(names()[0]).toBe('Grace Hopper');
    await userEvent.selectOptions(sort, '');
    await expect(names()).toEqual(rows.map((r) => r.name));
  },
};

/** Loading keeps the cards' place, with a status for screen readers; an empty table says so. */
const cardsLoadingAndEmpty: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  render: () => (
    <div className="flex flex-col gap-4">
      <DataTable
        aria-label="Loading"
        rows={[]}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        loading
        loadingRows={2}
      />
      <DataTable
        aria-label="Empty"
        rows={[]}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        emptyTitle="No users"
      />
      <DataTable
        aria-label="Failed"
        rows={[]}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        error="Could not load the users"
      />
    </div>
  ),
};

export const CardsLoadingAndEmptyChecks: Story = {
  ...cardsLoadingAndEmpty,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    await expect(
      canvas.getAllByRole('status').filter((s) => s.textContent === 'Loading…')
    ).toHaveLength(1);
    // Each table also holds its own state, hidden below `sm`.
    await expect(canvas.getAllByText('No users').filter((e) => e.offsetParent)).toHaveLength(1);
    await expect(
      canvas.getAllByText('Could not load the users').filter((e) => e.offsetParent)
    ).toHaveLength(1);
  },
};

/** From `sm` up, `cards` is the table: nothing of the cards shows. */
export const CardsOnADesktopIsTheTable: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { viewport: { value: 'laptop', isRotated: false } },
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
      selectable
      columnsMenu
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Users' })).toBeVisible();
    await expect(canvas.getAllByRole('row')).toHaveLength(rows.length + 1);
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(canvas.queryByRole('combobox', { name: 'Sort by' })).toBeNull();
    await expect(canvas.getAllByRole('button', { name: 'Columns' })).toHaveLength(1);
  },
};

/** The default `scroll` layout is the table at every width. */
export const ScrollIsTheDefault: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <DataTable aria-label="Users" rows={rows} columns={columns} rowKey={(r) => r.id} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Users' })).toBeVisible();
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(canvas.queryByRole('combobox', { name: 'Sort by' })).toBeNull();
  },
};

const userDetail = (r: Person) => (
  <div className="flex flex-col gap-3">
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
      <div>
        <dt className="text-xs text-[var(--color-text-muted)]">Email</dt>
        <dd className="break-all">{r.email}</dd>
      </div>
      <div>
        <dt className="text-xs text-[var(--color-text-muted)]">Last seen</dt>
        <dd>{r.lastSeen}</dd>
      </div>
    </dl>
    <p>
      {r.name} joined the {r.team} team as {r.role}.
    </p>
  </div>
);

/**
 * With `renderExpandedRow`, a card gets a chevron button on its title line, before the checkbox:
 * the detail opens inside the card, under its fields. Editing (`edit`) is not offered in cards.
 */
const expandableCards: Story = {
  globals: mobileViewport,
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows.slice(0, 4)}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
      selectable
      renderRowAction={rowAction()}
      renderExpandedRow={userDetail}
      defaultExpandedRows={new Set(['user-2'])}
    />
  ),
};

export const CardChevronExpandsAndCollapses: Story = {
  ...expandableCards,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const list = canvas.getByRole('list', { name: 'Users' });
    const card = (id: string) => cards(within(list))[Number(id) - 1];
    const chevron = (id: string, open: boolean) =>
      within(card(id)).getByRole('button', {
        name: `${open ? 'Hide' : 'Show'} details for user-${id}`,
      });
    // The chevron is on the title line, before the checkbox, and a 44px target.
    const first = chevron('1', false);
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(first.getBoundingClientRect().height).toBe(44);
    await expect(
      first.compareDocumentPosition(
        within(card('1')).getByRole('checkbox', { name: 'Select row user-1' })
      ) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    await expect(within(card('1')).queryByText(/joined the/)).toBeNull();
    await userEvent.click(first);
    const open = chevron('1', true);
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    // The detail is inside the card, below its fields, and what the chevron controls.
    const detailBox = document.getElementById(open.getAttribute('aria-controls')!)!;
    await expect(card('1').contains(detailBox)).toBe(true);
    await expect(within(detailBox).getByText(/joined the Core team/)).toBeVisible();
    await expect(
      within(detailBox)
        .getByText(/joined the Core team/)
        .getBoundingClientRect().top
    ).toBeGreaterThan(within(card('1')).getByText('Squad').getBoundingClientRect().bottom);
    expectNoHorizontalOverflow();
    // The keyboard does the same, and the toggle does not select the card.
    chevron('1', true).focus();
    await userEvent.keyboard('{Enter}');
    await expect(chevron('1', false)).toHaveAttribute('aria-expanded', 'false');
    await expect(within(card('1')).queryByText(/joined the/)).toBeNull();
    await expect(
      within(card('1')).getByRole('checkbox', { name: 'Select row user-1' })
    ).not.toBeChecked();
  },
};

/**
 * A card's detail unfolds under its fields in 200 ms and folds back, the chevron turning with it,
 * as the detail row of the table does.
 */
export const CardDetailUnfolds: Story = {
  tags: ['!dev', '!autodocs'],
  ...expandableCards,
  parameters: { settleMotion: false },
  render: () => (
    <DataTable
      aria-label="Users"
      rows={rows.slice(0, 4)}
      columns={columns}
      rowKey={(r) => r.id}
      mobileLayout="cards"
      renderExpandedRow={userDetail}
    />
  ),
};

export const CardDetailUnfoldsAndFoldsBack: Story = {
  ...expandableCards,
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => (
    <SlowFolds>
      <DataTable
        aria-label="Users"
        rows={rows.slice(0, 4)}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        renderExpandedRow={userDetail}
        defaultExpandedRows={new Set(['user-2'])}
      />
    </SlowFolds>
  ),
  play: async ({ canvas }) => {
    const toggle = (id: string, open: boolean) =>
      canvas.getByRole('button', { name: `${open ? 'Hide' : 'Show'} details for user-${id}` });

    // Open from the first render: there, at rest, nothing played.
    const started = foldOf(toggle('2', true));
    await expectFoldOpen(started);
    await expect(started.getAnimations()).toHaveLength(0);

    // Opening: reachable at once, clipping and growing, then at rest.
    const first = toggle('1', false);
    const chevron = first.querySelector('svg')!;
    await expect(rotationOf(chevron)).toBe(closedRotation(chevron));
    await userEvent.click(first);
    const fold = foldOf(toggle('1', true));
    await expect(fold.inert).toBe(false);
    await expect(getComputedStyle(clipOf(fold)).overflow).toBe('hidden');
    await expect(fold.getAnimations().length).toBeGreaterThan(0);
    const midway = fold.getBoundingClientRect().height;
    await finishAnimations(fold.closest('li')!);
    await expectFoldOpen(fold);
    await expect(midway).toBeLessThan(fold.getBoundingClientRect().height);
    await expect(rotationOf(chevron)).toBe('90deg');

    // Closing: inert and hidden at once, still there while it folds, gone once it has.
    await userEvent.click(toggle('1', true));
    await expect(fold.isConnected).toBe(true);
    expectFoldClosed(fold);
    await expect(fold.getBoundingClientRect().height).toBeGreaterThan(0);
    await finishAnimations(fold.closest('li')!);
    await waitFor(() => expect(fold.isConnected).toBe(false));
    await expect(toggle('1', false)).not.toHaveAttribute('aria-controls');
    expectNoHorizontalOverflow();
  },
};

/** A card and a label/value pair of the cards layout follow the page's `data-density`. */
export const CardsFollowPageDensity: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <InEachDensity>
      {(density) => (
        <DataTable
          aria-label={`Users, ${density}`}
          rows={rows.slice(0, 3)}
          columns={columns}
          rowKey={(r) => r.id}
          mobileLayout="cards"
        />
      )}
    </InEachDensity>
  ),
  play: async ({ canvas }) => {
    await expectDensitySteps(canvas, (scope) => scope.getAllByRole('listitem')[0]!);
    await expectDensitySteps(
      canvas,
      (_scope, region) => region.querySelectorAll<HTMLElement>('dl > div')[1]!
    );
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

const ReloadingCards = () => {
  const [loading, setLoading] = useState(false);
  return (
    <div className="space-y-3">
      <button
        type="button"
        className="rounded-md border border-gray-300 px-3 py-1 text-sm"
        onClick={() => setLoading((on) => !on)}
      >
        Reload
      </button>
      <DataTable
        aria-label="Users"
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        loading={loading}
      />
    </div>
  );
};

/** A reload with rows on screen: the cards dim and the spinner shows after the wait, as the table does. */
const cardsWaitBeforeTheVeil: Story = {
  globals: mobileViewport,
  parameters: { settleMotion: false },
  render: () => <ReloadingCards />,
};

export const CardsWaitBeforeTheVeilChecks: Story = {
  ...cardsWaitBeforeTheVeil,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const list = canvas.getAllByRole('list').find((el) => el.tagName === 'UL')!;
    await expect(getComputedStyle(list).opacity).toBe('1');

    await userEvent.click(canvas.getByRole('button', { name: 'Reload' }));
    // The same list element, kept: its dimming has a before to come from.
    await expect(canvas.getAllByRole('list', { hidden: true }).includes(list)).toBe(true);
    await expect(list.inert).toBe(true);
    await expect(getComputedStyle(list).opacity).toBe('1');
    await expect(transitionDelayMs(list)).toBe(150);
    await expect(transitionMs(list)).toBe(tokenMs('--cosmos-motion-fast'));
    // The spinner of the cards: the wrapper of the list holds it (the table's own is hidden).
    const veil = list.parentElement!.querySelector<HTMLElement>(':scope > [aria-hidden="true"]')!;
    await expect(getComputedStyle(veil).opacity).toBe('0');
    await expect(transitionDelayMs(veil)).toBe(150);
    await waitFor(() => expect(getComputedStyle(list).opacity).toBe('0.5'), { timeout: 3000 });
    await waitFor(() => expect(getComputedStyle(veil).opacity).toBe('1'), { timeout: 3000 });

    await userEvent.click(canvas.getByRole('button', { name: 'Reload' }));
    await expect(list.inert).toBe(false);
    await waitFor(() => expect(getComputedStyle(list).opacity).toBe('1'), { timeout: 3000 });
  },
};

/** The box of the table changes for the time of the reload only, and keeps its size. */
export const BoxComesBackAfterTheReloadChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <ReloadingCards />,
  play: async ({ canvas }) => {
    const reload = canvas.getByRole('button', { name: 'Reload' });
    const box = reload.nextElementSibling!;
    const { height } = box.getBoundingClientRect();
    for (const overflow of ['clip', 'hidden']) {
      await userEvent.click(reload);
      await waitFor(() => expect(getComputedStyle(box).overflow).toBe(overflow));
      await expect(box.getBoundingClientRect().height).toBe(height);
    }
  },
};

const IN_CARDS: Record<string, (table: ReactNode) => ReactNode> = {
  alone: (table) => table,
  card: (table) => <Card padding="none">{table}</Card>,
  'section card': (table) => (
    <SectionCard title="Section card" flush>
      {table}
    </SectionCard>
  ),
};

// Each of `IN_CARDS`, reloading in a page of its own that scrolls.
const reloadingPages = (stickyHeader?: 'page') => (
  <>
    {Object.entries(IN_CARDS).map(([name, inside]) => (
      <div key={name} data-page={name} className="mb-4 h-96 overflow-y-auto">
        <div style={{ height: 500 }} />
        {inside(
          <DataTable
            aria-label={name}
            rows={rows}
            columns={columns}
            rowKey={(r) => r.id}
            mobileLayout="cards"
            stickyHeader={stickyHeader}
            loading
          />
        )}
        <div style={{ height: 500 }} />
      </div>
    ))}
  </>
);

/**
 * With `stickyHeader="page"`, over a list taller than the page, in a card or not, the spinner is at
 * the middle of the page while the list is there, and never past the first or the last row.
 */
export const VeilStaysInTheListChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => reloadingPages('page'),
  play: async ({ canvasElement }) => {
    for (const name of Object.keys(IN_CARDS)) {
      const page = canvasElement.querySelector<HTMLElement>(`[data-page="${name}"]`)!;
      const list = page.querySelector<HTMLElement>('ul')!;
      const spinner = list.parentElement!.querySelector(':scope > [aria-hidden="true"] > div')!;
      const at = (el: Element) => el.getBoundingClientRect();
      const middle = at(page).top + page.clientHeight / 2;
      await expect(at(list).height, name).toBeGreaterThan(page.clientHeight + 100);
      // Moves the page so that `edge` of the list is `from` px under the middle of the page.
      const put = (edge: 'top' | 'bottom', from: number) => {
        page.scrollTop += at(list)[edge] - middle - from;
      };
      put('top', -200);
      await expect(
        Math.abs((at(spinner).top + at(spinner).bottom) / 2 - middle),
        name
      ).toBeLessThan(1);
      put('top', 100);
      await expect(Math.abs(at(spinner).top - at(list).top), `${name}, start`).toBeLessThan(1);
      put('bottom', -100);
      await expect(at(spinner).bottom, `${name}, end`).toBeLessThanOrEqual(at(list).bottom + 1);
      await expect(at(spinner).bottom, `${name}, end`).toBeGreaterThan(at(list).bottom - 30);
    }
  },
};

/** The same with the default `stickyHeader`: the cards have no header. */
export const VeilStaysInTheListByDefaultChecks: Story = {
  ...VeilStaysInTheListChecks,
  tags: ['!dev', '!autodocs'],
  render: () => reloadingPages(),
};

/**
 * A table held to a height, by the app or by its parent, keeps its size and its spinner at the
 * middle of the part in view; one the app made scroll still scrolls.
 */
export const VeilInATableOfAFixedHeightChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <>
      {(
        [
          ['app height', '', 'max-h-64'],
          ['app scroll', '', 'max-h-64 overflow-y-auto'],
          ['flex parent', 'flex h-64 flex-col', ''],
          ['grid parent', 'grid h-64', ''],
        ] as const
      ).map(([name, parent, table]) => (
        <div key={name} data-parent={name} className={clsx('mb-4', parent)}>
          <DataTable
            aria-label={name}
            rows={rows}
            columns={columns}
            rowKey={(r) => r.id}
            mobileLayout="cards"
            className={table}
            loading
          />
        </div>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    const parents = canvasElement.querySelectorAll<HTMLElement>('[data-parent]');
    await expect(parents).toHaveLength(4);
    for (const parent of parents) {
      const name = parent.dataset.parent!;
      const box = parent.firstElementChild as HTMLElement;
      const list = box.querySelector('ul')!;
      const spinner = list.parentElement!.querySelector(':scope > [aria-hidden="true"] > div')!;
      const at = (el: Element) => el.getBoundingClientRect();
      await expect(at(box).height, name).toBeCloseTo(256, 0);
      await expect(
        Math.abs((at(spinner).top + at(spinner).bottom - at(box).top - at(box).bottom) / 2),
        name
      ).toBeLessThan(2);
      if (name === 'app scroll') {
        box.scrollTop = 200;
        await expect(box.scrollTop).toBe(200);
      }
    }
  },
};

/** While it reloads, the table stays narrower than a long word of its cards in a flex parent. */
export const ReloadKeepsTheWidthOfTheCardsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <div className="flex w-64" data-testid="parent">
      <DataTable
        aria-label="Long names"
        rows={rows.map((r) => ({ ...r, name: 'x'.repeat(60) }))}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        loading
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('parent').firstElementChild!;
    await expect(getComputedStyle(box).overflowY).toBe('clip');
    await expect(box.getBoundingClientRect().width).toBeCloseTo(256, 0);
  },
};

/**
 * The cards, the sort select and the filters sheet under the French labels of a provider; the
 * table's own `labels` win over them, and the rest stays the provider's.
 */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <LabelsProvider labels={{ dataTable: FRENCH_TABLE_LABELS }}>
      <DataTable
        aria-label="Users"
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        selectable
        renderExpandedRow={(r) => r.email}
        labels={{ sortBy: 'Classer par' }}
      />
      <DataTable
        aria-label="Chargement"
        rows={[]}
        columns={[columns[0]!]}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        loading
        loadingRows={2}
      />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    // Its own `sortBy` wins; the options are the provider's.
    const sort = canvas.getByRole('combobox', { name: 'Classer par' });
    await expect(
      within(sort).getByRole('option', { name: 'Ordre par défaut' })
    ).toBeInTheDocument();
    await expect(within(sort).getByRole('option', { name: 'User, croissant' })).toBeInTheDocument();
    await expect(
      within(sort).getByRole('option', { name: 'Role, décroissant' })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('checkbox', { name: 'Sélectionner la ligne user-1' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Afficher les détails de user-1' })
    ).toBeVisible();
    // The table below `sm` is out of the accessibility tree: one status, the cards'.
    await expect(canvas.getByRole('status')).toHaveTextContent('Chargement…');
    // The filters sheet, a portal.
    await userEvent.click(canvas.getByRole('button', { name: 'Filtres' }));
    const sheet = within(document.body);
    await expect(await sheet.findByRole('button', { name: 'Afficher 6 lignes' })).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Tout effacer' })).toBeVisible();
  },
};
