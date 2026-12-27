import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { expectNoHorizontalOverflow, mobileViewport, portalDocsParams } from '../storybook-helpers';
import { DataTable } from './DataTable';
import {
  FRENCH_TABLE_LABELS,
  PEOPLE,
  patchColumns,
  peopleColumns,
  pickColumns,
} from './storybook-fixtures';
import type { DataTableView } from './types';

// The saved views of DataTable live in their own file, with the same `Tables/DataTable` family:
// DataTable.stories.tsx is already one of the largest stories files of the package.
const meta = {
  title: 'Tables/DataTable saved views',
  component: DataTable,
  parameters: { ...portalDocsParams.lg(), layout: 'padded' },
  // A feature, guide or provider page: not counted as a component (Welcome, README).
  tags: ['autodocs', 'not-a-component'],
  args: { rows: [], columns: [], rowKey: () => '' },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

// The shared people, in four columns, with City hidden to start with.
const rows = PEOPLE;

const columns = patchColumns(pickColumns(peopleColumns, ['name', 'role', 'team', 'city']), {
  city: { defaultHidden: true },
});

// Every part differs from the table's defaults (25 rows, no search, filter or sort, `City`
// hidden, default density): applying it moves the whole state. Five engineers of the Core team
// have an "o" in their name: two pages of three.
const CORE_ENGINEERS: DataTableView = {
  id: 'core-engineers',
  name: 'Core engineers',
  search: 'o',
  filters: { role: ['Engineer'], team: ['Core'] },
  sort: { key: 'name', direction: 'desc' },
  columnVisibility: { name: true, role: true, team: false, city: true },
  pageSize: 3,
  density: 'comfortable',
};
const EVERYONE: DataTableView = {
  id: 'everyone',
  name: 'Everyone',
  search: '',
  filters: {},
  sort: null,
  columnVisibility: { name: true, role: true, team: true, city: false },
  pageSize: 'all',
  density: 'default',
};
const VIEWS = [CORE_ENGINEERS, EVERYONE];

type Canvas = {
  getByRole: (role: string, options?: { name: string | RegExp }) => HTMLElement;
  getAllByRole: (role: string) => HTMLElement[];
};
const body = within(document.body);

const openViews = async (canvas: Canvas, button: string | RegExp = 'Views') => {
  await userEvent.click(canvas.getByRole('button', { name: button }));
  return within(await body.findByRole('menu', { name: 'Views' }));
};
const pick = async (canvas: Canvas, view: string, button?: string | RegExp) => {
  await userEvent.click(
    (await openViews(canvas, button)).getByRole('menuitemradio', { name: view })
  );
};
const command = async (canvas: Canvas, name: string, button?: string | RegExp) => {
  await userEvent.click((await openViews(canvas, button)).getByRole('menuitem', { name }));
};
// A filtered column's header carries the count of its filter after the label.
const headers = (canvas: Canvas) =>
  canvas.getAllByRole('columnheader').map((h) => h.textContent?.trim().replace(/\d+$/, ''));
const names = (canvas: Canvas) =>
  canvas
    .getAllByRole('row')
    .slice(1)
    .map((r) => r.querySelector('td')?.textContent);
// The arguments of the first call of a story `fn()`.
const firstCall = (spy: unknown) => (spy as { mock: { calls: unknown[][] } }).mock.calls[0];
const gone = (role: string) => waitFor(() => expect(body.queryByRole(role)).toBeNull());

/**
 * `views` and `activeView` held by the host, here in `useState`: the Views button applies a view,
 * saves the current state as a new one, renames or deletes the active one. Storing the list is the
 * host's job.
 */
export const SavedViews: Story = {
  render: () => {
    const Host = () => {
      const [views, setViews] = useState<DataTableView[]>(VIEWS);
      const [active, setActive] = useState<string | null>(null);
      return (
        <DataTable
          rows={rows}
          columns={columns}
          rowKey={(r) => r.id}
          defaultPageSize={5}
          pageSizeOptions={[3, 5, 10]}
          defaultSearchValue=""
          labels={{ searchPlaceholder: 'Search users…' }}
          columnsMenu
          exportable
          views={views}
          onViewsChange={setViews}
          activeView={active}
          onActiveViewChange={setActive}
        />
      );
    };
    return <Host />;
  },
};

export const SavedViewsChecks: Story = {
  ...SavedViews,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Views' })).toHaveAttribute(
      'aria-haspopup',
      'menu'
    );
  },
};

/** Without a search field the toolbar still shows, for the button alone. */
export const ViewsWithoutSearch: Story = {
  tags: ['!autodocs'],
  render: () => (
    <DataTable rows={rows} columns={columns} rowKey={(r) => r.id} defaultViews={VIEWS} />
  ),
};

export const ViewsWithoutSearchChecks: Story = {
  ...ViewsWithoutSearch,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Views' })).toBeVisible();
    await expect(canvas.queryByRole('searchbox')).toBeNull();
  },
};

/** A table without `views` or `defaultViews` has no Views button. */
export const NoViewsByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <DataTable rows={rows} columns={columns} rowKey={(r) => r.id} defaultSearchValue="" />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /views/i })).toBeNull();
  },
};

// The vertical padding of the first body cell: the density, as the cell really has it.
const bodyPadding = (root: HTMLElement) =>
  getComputedStyle(root.querySelector('tbody td')!).paddingTop;

/** Applying a view restores the search, filters, sort, visible columns, page size and density. */
export const ApplyingAViewRestoresEveryPart: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultPageSize={5}
      pageSizeOptions={[3, 5, 10]}
      defaultSearchValue=""
      columnsMenu
      defaultViews={VIEWS}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(headers(canvas)).toEqual(['Name', 'Role', 'Team']);
    await expect(bodyPadding(canvasElement)).toBe('14px');

    await pick(canvas, 'Core engineers');
    await expect(canvas.getByRole('searchbox', { name: 'Search rows' })).toHaveValue('o');
    await expect(canvas.getByText('Active filters:')).toBeVisible();
    await expect(headers(canvas)).toEqual(['Name', 'Role', 'City']);
    await expect(canvas.getByRole('columnheader', { name: /Name/ })).toHaveAttribute(
      'aria-sort',
      'descending'
    );
    await expect(names(canvas)).toEqual(['Zoë Kowalski', 'Ken Thompson', 'Donald Knuth']);
    await expect(canvas.getByRole('combobox', { name: 'Rows per page' })).toHaveValue('3');
    await expect(bodyPadding(canvasElement)).toBe('20px');
    await expect(canvas.getByRole('button', { name: 'Core engineers' })).toBeVisible();

    // Another view puts everything back, and "Show all" shows every row.
    await pick(canvas, 'Everyone', 'Core engineers');
    await expect(canvas.getByRole('searchbox', { name: 'Search rows' })).toHaveValue('');
    await expect(canvas.queryByText('Active filters:')).toBeNull();
    await expect(headers(canvas)).toEqual(['Name', 'Role', 'Team']);
    await expect(canvas.getByRole('columnheader', { name: /Name/ })).toHaveAttribute(
      'aria-sort',
      'none'
    );
    await expect(names(canvas)).toHaveLength(rows.length);
    await expect(canvas.getByRole('button', { name: 'Show paginated' })).toBeVisible();
    await expect(bodyPadding(canvasElement)).toBe('14px');
  },
};

/** Applying a view goes back to the first page. */
export const ApplyingAViewGoesBackToTheFirstPage: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultPageSize={5}
      defaultViews={[{ ...EVERYONE, pageSize: 5 }]}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(names(canvas)[0]).toBe('Zoë Kowalski');
    await pick(canvas, 'Everyone');
    await expect(names(canvas)[0]).toBe('Ada Lovelace');
  },
};

/** Each part goes through the table's own setters, so a host that controls one hears about it. */
export const ApplyingAViewCallsTheChangeCallbacks: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    onSearchChange: fn(),
    onFiltersChange: fn(),
    onColumnVisibilityChange: fn(),
    onPageSizeChange: fn(),
    onDensityChange: fn(),
    onActiveViewChange: fn(),
  },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultViews={VIEWS}
      onSearchChange={args.onSearchChange}
      onFiltersChange={args.onFiltersChange}
      onColumnVisibilityChange={args.onColumnVisibilityChange}
      onPageSizeChange={args.onPageSizeChange}
      onDensityChange={args.onDensityChange}
      onActiveViewChange={args.onActiveViewChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await pick(canvas, 'Core engineers');
    await expect(args.onSearchChange).toHaveBeenCalledWith('o');
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      role: new Set(['Engineer']),
      team: new Set(['Core']),
    });
    await expect(args.onColumnVisibilityChange).toHaveBeenCalledWith(
      CORE_ENGINEERS.columnVisibility
    );
    await expect(args.onPageSizeChange).toHaveBeenCalledWith(3);
    await expect(args.onDensityChange).toHaveBeenCalledWith('comfortable');
    await expect(args.onActiveViewChange).toHaveBeenCalledWith('core-engineers');
  },
};

/** A view reports "Show all" when it changes it, and not when the table is there already. */
export const ApplyingAViewReportsShowAll: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onShowAllChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultViews={VIEWS}
      onShowAllChange={args.onShowAllChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await pick(canvas, 'Core engineers');
    await expect(args.onShowAllChange).not.toHaveBeenCalled();
    await pick(canvas, 'Everyone', 'Core engineers');
    await expect(args.onShowAllChange).toHaveBeenCalledTimes(1);
    await expect(args.onShowAllChange).toHaveBeenCalledWith(true);
    await pick(canvas, 'Core engineers', 'Everyone');
    await expect(args.onShowAllChange).toHaveBeenLastCalledWith(false);
  },
};

/** With `manual` the host holds the rows: a view that shows every row asks for nothing. */
export const ManualViewsNeverReportShowAll: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onShowAllChange: fn(), onActiveViewChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      manual
      rowCount={100}
      showAll
      defaultViews={VIEWS}
      onShowAllChange={args.onShowAllChange}
      onActiveViewChange={args.onActiveViewChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.queryByRole('button', { name: 'Show paginated' })).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Next page' })).toBeVisible();
    await pick(canvas, 'Everyone');
    await expect(args.onActiveViewChange).toHaveBeenCalledWith('everyone');
    // "Modified": the table keeps to its page, whatever the view asked for.
    await pick(canvas, 'Core engineers', 'Everyone (modified)');
    await expect(args.onShowAllChange).not.toHaveBeenCalled();
  },
};

/** A view saved from a table with `pagination={false}` keeps the page size, not "Show all". */
export const SaveAsKeepsThePageSizeWithoutPagination: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onViewsChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      pagination={false}
      defaultPageSize={5}
      defaultViews={[]}
      onViewsChange={args.onViewsChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await command(canvas, 'Save as…');
    await within(await body.findByRole('dialog', { name: 'Save view as' }));
    await userEvent.keyboard('Mine{Enter}');
    await gone('dialog');
    const [views] = firstCall(args.onViewsChange);
    await expect((views as DataTableView[])[0].pageSize).toBe(5);
  },
};

/** "Save as…" adds a view that holds the current state, and makes it the active one. */
export const SaveAsAddsTheCurrentState: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onViewsChange: fn(), onActiveViewChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultPageSize={5}
      defaultSearchValue=""
      defaultDensity="comfortable"
      defaultViews={[]}
      onViewsChange={args.onViewsChange}
      onActiveViewChange={args.onActiveViewChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search rows' }), 'o');
    await userEvent.click(canvas.getByRole('button', { name: 'Name' }));
    await command(canvas, 'Save as…');
    const dialog = within(await body.findByRole('dialog', { name: 'Save view as' }));
    // The field takes the focus: Enter submits.
    await expect(dialog.getByRole('textbox', { name: 'View name' })).toHaveFocus();
    await userEvent.keyboard('Mine{Enter}');
    await gone('dialog');

    await expect(args.onViewsChange).toHaveBeenCalledTimes(1);
    const [views] = firstCall(args.onViewsChange);
    await expect(views).toEqual([
      {
        id: expect.any(String),
        name: 'Mine',
        search: 'o',
        filters: {},
        sort: { key: 'name', direction: 'asc' },
        columnVisibility: { name: true, role: true, team: true, city: false },
        pageSize: 5,
        density: 'comfortable',
      },
    ]);
    await expect(args.onActiveViewChange).toHaveBeenCalledWith((views as DataTableView[])[0].id);
    await expect(canvas.getByRole('button', { name: 'Mine' })).toBeVisible();
    // The picker lists it, as the checked one.
    const menu = await openViews(canvas, 'Mine');
    await expect(menu.getByRole('menuitemradio', { name: 'Mine' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
  },
};

/** The button adds "(modified)" once the table no longer matches the active view, in its name too. */
export const TheButtonSaysWhenTheViewIsModified: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultPageSize={5}
      pageSizeOptions={[3, 5, 10]}
      defaultSearchValue=""
      defaultViews={VIEWS}
    />
  ),
  play: async ({ canvas }) => {
    await pick(canvas, 'Core engineers');
    await expect(canvas.getByRole('button', { name: 'Core engineers' })).toHaveTextContent(
      /^Core engineers$/
    );
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search rows' }), 'a');
    const modified = canvas.getByRole('button', { name: 'Core engineers (modified)' });
    await expect(modified).toHaveTextContent('Core engineers (modified)');
    // Undoing the change clears the mark.
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search rows' }), '{Backspace}');
    await expect(canvas.getByRole('button', { name: 'Core engineers' })).toBeVisible();
  },
};

/** "Rename…" and "Delete" act on the active view: disabled without one. */
export const RenameAndDeleteNeedAnActiveView: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <DataTable rows={rows} columns={columns} rowKey={(r) => r.id} defaultViews={VIEWS} />
  ),
  play: async ({ canvas }) => {
    const menu = await openViews(canvas);
    await expect(menu.getByRole('menuitem', { name: 'Save as…' })).toBeEnabled();
    await expect(menu.getByRole('menuitem', { name: 'Rename…' })).toBeDisabled();
    await expect(menu.getByRole('menuitem', { name: 'Delete' })).toBeDisabled();
    await expect(
      menu.getAllByRole('menuitemradio').map((i) => i.getAttribute('aria-checked'))
    ).toEqual(['false', 'false']);
    await userEvent.click(menu.getByRole('menuitemradio', { name: 'Everyone' }));
    const again = await openViews(canvas, 'Everyone');
    await expect(again.getByRole('menuitem', { name: 'Rename…' })).toBeEnabled();
    await expect(again.getByRole('menuitem', { name: 'Delete' })).toBeEnabled();
  },
};

/** "Rename…" opens the dialog with the current name; the list keeps its order and ids. */
export const RenameAView: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onViewsChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultViews={VIEWS}
      defaultActiveView="everyone"
      onViewsChange={args.onViewsChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await command(canvas, 'Rename…', /^Everyone/);
    const dialog = within(await body.findByRole('dialog', { name: 'Rename view' }));
    const field = dialog.getByRole('textbox', { name: 'View name' });
    await expect(field).toHaveValue('Everyone');
    await userEvent.clear(field);
    await userEvent.type(field, 'All staff{Enter}');
    await gone('dialog');
    await expect(args.onViewsChange).toHaveBeenCalledWith([
      CORE_ENGINEERS,
      { ...EVERYONE, name: 'All staff' },
    ]);
    await expect(canvas.getByRole('button', { name: /^All staff/ })).toBeVisible();
  },
};

/** An empty name or one another view has is refused, with the reason under the field. */
export const NameMustBeFilledAndNew: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onViewsChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultViews={VIEWS}
      onViewsChange={args.onViewsChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await command(canvas, 'Save as…');
    const dialog = within(await body.findByRole('dialog', { name: 'Save view as' }));
    const field = dialog.getByRole('textbox', { name: 'View name' });
    await userEvent.type(field, '{Enter}');
    await expect(dialog.getByText('Enter a name.')).toBeVisible();
    await expect(field).toHaveAttribute('aria-invalid', 'true');

    await userEvent.type(field, ' core ENGINEERS {Enter}');
    await expect(dialog.getByText('A view with this name already exists.')).toBeVisible();
    await expect(body.getByRole('dialog', { name: 'Save view as' })).toBeVisible();
    await expect(args.onViewsChange).not.toHaveBeenCalled();

    // Typing clears the error; a free name goes through.
    await userEvent.clear(field);
    await expect(dialog.queryByText('A view with this name already exists.')).toBeNull();
    await userEvent.type(field, 'Fresh{Enter}');
    await gone('dialog');
    await expect(args.onViewsChange).toHaveBeenCalledTimes(1);
  },
};

/** "Delete" asks first; Cancel keeps the view, Delete removes it and leaves no active view. */
export const DeleteAfterConfirmation: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onViewsChange: fn(), onActiveViewChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultViews={VIEWS}
      defaultActiveView="everyone"
      onViewsChange={args.onViewsChange}
      onActiveViewChange={args.onActiveViewChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await command(canvas, 'Delete', /^Everyone/);
    const alert = within(await body.findByRole('alertdialog', { name: 'Delete "Everyone"?' }));
    await userEvent.click(alert.getByRole('button', { name: 'Cancel' }));
    await gone('alertdialog');
    await expect(args.onViewsChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: /^Everyone/ })).toBeVisible();

    await command(canvas, 'Delete', /^Everyone/);
    const again = within(await body.findByRole('alertdialog', { name: 'Delete "Everyone"?' }));
    await userEvent.click(again.getByRole('button', { name: 'Delete' }));
    await gone('alertdialog');
    await expect(args.onViewsChange).toHaveBeenCalledWith([CORE_ENGINEERS]);
    await expect(args.onActiveViewChange).toHaveBeenCalledWith(null);
    await expect(canvas.getByRole('button', { name: 'Views' })).toBeVisible();
  },
};

/** A host that controls `views` decides: the list changes once it passes it back. */
export const ControlledViewsFollowTheHost: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onViewsChange: fn() },
  render: (args) => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      views={VIEWS}
      activeView={null}
      onViewsChange={args.onViewsChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await command(canvas, 'Save as…');
    await body.findByRole('dialog', { name: 'Save view as' });
    await userEvent.keyboard('Extra{Enter}');
    await gone('dialog');
    await expect(args.onViewsChange).toHaveBeenCalledTimes(1);
    const menu = await openViews(canvas);
    await expect(menu.getAllByRole('menuitemradio')).toHaveLength(2);
    // The active view is the host's too: picking one reports it and the button keeps "Views".
    await expect(canvas.getByRole('button', { name: 'Views' })).toBeVisible();
  },
};

/** Below `sm` the Views, Export and Columns buttons keep their icons and names and drop their labels. */
const mobile: Story = {
  globals: mobileViewport,
  render: () => (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultSearchValue=""
      columnsMenu
      exportable
      defaultViews={VIEWS}
      defaultActiveView="core-engineers"
    />
  ),
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const views = canvas.getByRole('button', { name: 'Core engineers (modified)' });
    await expect(views).toBeVisible();
    await expect(views.getBoundingClientRect().width).toBeLessThan(48);
    await expect(canvas.getByRole('button', { name: 'Export' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Columns' })).toBeVisible();
    await expect(canvas.getByLabelText(/search rows/i)).toBeVisible();
  },
};

/**
 * The Views menu and its dialogs under the French labels of a provider; the table's own `labels`
 * win over them, and the rest stays the provider's.
 */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ dataTable: FRENCH_TABLE_LABELS }}>
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        defaultViews={VIEWS}
        defaultActiveView="everyone"
        labels={{ saveViewAs: 'Nouvelle vue…' }}
      />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const open = async (button: string | RegExp) => {
      await userEvent.click(canvas.getByRole('button', { name: button }));
      return within(await body.findByRole('menu', { name: 'Vues' }));
    };
    // With the active view named, the button takes its name; the menu is "Vues".
    let menu = await open(/^Everyone/);
    await expect(menu.getByRole('menuitemradio', { name: 'Core engineers' })).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: 'Renommer…' })).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: 'Supprimer' })).toBeVisible();
    // Its own label wins over the provider's "Enregistrer sous…".
    await expect(menu.getByRole('menuitem', { name: 'Nouvelle vue…' })).toBeVisible();
    await expect(menu.queryByRole('menuitem', { name: 'Enregistrer sous…' })).toBeNull();

    await userEvent.click(menu.getByRole('menuitem', { name: 'Renommer…' }));
    const dialog = within(await body.findByRole('dialog', { name: 'Renommer la vue' }));
    const field = dialog.getByRole('textbox', { name: 'Nom de la vue' });
    await userEvent.clear(field);
    await userEvent.type(field, '{Enter}');
    await expect(dialog.getByText('Saisissez un nom.')).toBeVisible();
    await userEvent.type(field, 'core engineers{Enter}');
    await expect(dialog.getByText('Une vue porte déjà ce nom.')).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Renommer' })).toBeVisible();
    await userEvent.click(dialog.getByRole('button', { name: 'Annuler' }));
    await gone('dialog');

    menu = await open(/^Everyone/);
    await userEvent.click(menu.getByRole('menuitem', { name: 'Supprimer' }));
    const alert = within(
      await body.findByRole('alertdialog', { name: 'Supprimer « Everyone » ?' })
    );
    await expect(
      alert.getByText('La vue est supprimée. Le tableau garde ce qu’il affiche maintenant.')
    ).toBeVisible();
    await expect(alert.getByRole('button', { name: 'Supprimer' })).toBeVisible();
    await userEvent.click(alert.getByRole('button', { name: 'Annuler' }));
    await gone('alertdialog');
  },
};

/** With no view saved the button is "Vues" and the menu says so. */
export const NoViewsTranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ dataTable: FRENCH_TABLE_LABELS }}>
      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        defaultViews={[]}
        defaultSearchValue=""
      />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Vues' }));
    const menu = within(await body.findByRole('menu', { name: 'Vues' }));
    await expect(menu.getByText('Aucune vue enregistrée')).toBeVisible();
  },
};
