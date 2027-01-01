import type { Meta, StoryObj } from '@storybook/react-vite';
import { Archive, Printer, Trash2, Truck } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../ui/Button';
import { SlowFolds, finishAnimations } from '../storybook-folds';
import {
  expectNoHorizontalOverflow,
  mobileViewport,
  portalDocsParams,
  textLines,
} from '../storybook-helpers';
import { DataTable } from './DataTable';
import { makeOrders, orderColumns, type Order } from './storybook-fixtures';
import type { DataTableBulkAction } from './types';

// What DataTable does around a selection and on a phone: the toolbar that stays while rows are
// selected, the Export that follows the selection, the filters sheet of the cards and the empty
// state's actions. Its own file: DataTable.stories.tsx is already one of the largest of the package.
const meta = {
  title: 'Tables/DataTable selection and filters',
  component: DataTable,
  parameters: { ...portalDocsParams.lg(), layout: 'padded' },
  // A feature, guide or provider page: not counted as a component (Welcome, README).
  tags: ['autodocs', 'not-a-component'],
  args: { rows: [], columns: [], rowKey: () => '' },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

// The eight orders of the shared fixtures: `BK-20421` is the newest, and the stories select
// `BK-20420`, `BK-20419` and `BK-20417`.
const rows = makeOrders(8);
const columns = orderColumns;

const laptop = { viewport: { value: 'laptop', isRotated: false } } as const;
const tablet = { viewport: { value: 'tablet', isRotated: false } } as const;

const actions = (onClick: DataTableBulkAction<Order>['onClick'] = () => {}) =>
  [
    { key: 'ship', label: 'Mark as shipped', icon: Truck, onClick },
    { key: 'print', label: 'Print labels', icon: Printer, onClick },
    { key: 'archive', label: 'Archive', icon: Archive, onClick },
    { key: 'delete', label: 'Delete', icon: Trash2, intent: 'danger', onClick },
  ] satisfies DataTableBulkAction<Order>[];

const selected = new Set<string | number>(['BK-20420', 'BK-20419', 'BK-20417']);

type OrdersProps = Partial<React.ComponentProps<typeof DataTable<Order>>>;

const Orders = (props: OrdersProps) => (
  <DataTable
    aria-label="Orders"
    rows={rows}
    columns={columns}
    rowKey={(r) => r.id}
    selectable
    defaultSearchValue=""
    labels={{ searchPlaceholder: 'Search orders, customers' }}
    columnsMenu
    exportable
    bulkActionItems={actions()}
    {...props}
  />
);

/**
 * Rows selected: the count and the bulk actions on the start side, the search and the toolbar on
 * the end side, all on one row. The toolbar's Export says what it exports: "Export 3".
 */
export const SelectionKeepsTheToolbar: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => <Orders defaultSelection={selected} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('3 selected')).toBeVisible();
    await expect(canvas.getByRole('searchbox', { name: 'Search rows' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Export 3' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Columns' })).toBeVisible();
    // One row: the actions and the search share the same line.
    const search = canvas.getByRole('searchbox', { name: 'Search rows' });
    const ship = canvas.getByRole('button', { name: 'Mark as shipped' });
    await expect(
      Math.abs(search.getBoundingClientRect().top - ship.getBoundingClientRect().top)
    ).toBeLessThan(40);
    // Wide enough: every action is a button, nothing is folded.
    await expect(canvas.getByRole('button', { name: 'Delete' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Actions' })).toBeNull();
  },
};

/**
 * Less room: the first action stays a button and the others fold into an "Actions" menu, the
 * search narrows and the toolbar buttons keep their icon only.
 */
export const BulkActionsFoldIntoAMenu: Story = {
  tags: ['!dev', '!autodocs'],
  globals: tablet,
  render: () => <Orders defaultSelection={selected} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Mark as shipped' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Actions' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Delete' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Print labels' })).toBeNull();
    await expect(canvas.getByRole('searchbox', { name: 'Search rows' })).toBeVisible();
    // The toolbar buttons keep their names and lose their text.
    const columnsButton = canvas.getByRole('button', { name: 'Columns' });
    await expect(columnsButton.getBoundingClientRect().width).toBeLessThan(48);
  },
};

/**
 * In cards mode on a phone the bulk actions are icon buttons with their names, on the count's
 * line; the search is on the line under it, then the cards' own sort line.
 */
const bulkActionsOnAPhone: Story = {
  globals: mobileViewport,
  render: () => <Orders mobileLayout="cards" defaultSelection={selected} />,
};

export const BulkActionsOnAPhoneChecks: Story = {
  ...bulkActionsOnAPhone,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    await expect(canvas.getByText('3 selected')).toBeVisible();
    for (const name of ['Mark as shipped', 'Print labels', 'Archive', 'Delete']) {
      const button = canvas.getByRole('button', { name });
      await expect(button).toBeVisible();
      // Icon only: as wide as it is tall.
      const box = button.getBoundingClientRect();
      await expect(Math.round(box.width)).toBe(Math.round(box.height));
    }
    const search = canvas.getByRole('searchbox', { name: 'Search rows' });
    await expect(search).toBeVisible();
    await expect(search.getBoundingClientRect().top).toBeGreaterThan(
      canvas.getByText('3 selected').getBoundingClientRect().bottom
    );
  },
};

// The lines of text a control's label takes: a text node gives one rectangle per line.
// Without cards a phone keeps the labelled actions: they go to the line under the count, each on
// one line of text, instead of being squeezed beside it and cut by the edge of the card.
export const BulkActionsWrapUnderTheCountOnAPhone: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <>
      {/* The card of a 375px phone, a little narrower than the viewport's own. */}
      <div style={{ maxWidth: 296 }}>
        <Orders defaultSelection={selected} />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const ship = canvas.getByRole('button', { name: 'Mark as shipped' });
    // The selection bar, as wide as the card that clips it.
    const card = ship.closest('.\\@container')!.getBoundingClientRect();
    const more = canvas.getByRole('button', { name: 'Actions' });
    await expect(ship.getBoundingClientRect().top).toBeGreaterThan(
      canvas.getByText('3 selected').getBoundingClientRect().bottom
    );
    for (const button of [ship, more]) {
      await expect(textLines(button)).toBe(1);
      await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(card.right);
    }
  },
};

/** The existing `bulkActions` render function still works, next to the search and the toolbar. */
export const BulkActionsAsNodes: Story = {
  globals: laptop,
  tags: ['!autodocs'],
  render: () => (
    <Orders
      bulkActionItems={undefined}
      defaultSelection={selected}
      bulkActions={(rows) => (
        <Button variant="secondary" size="md" icon={Archive}>
          Archive {rows.length}
        </Button>
      )}
    />
  ),
};

export const BulkActionsAsNodesChecks: Story = {
  ...BulkActionsAsNodes,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Archive 3' })).toBeVisible();
    await expect(canvas.getByRole('searchbox', { name: 'Search rows' })).toBeVisible();
  },
};

/**
 * `bulkActions` is told how many of the selected rows the search and the filters hide, so a host can
 * say so before it acts on them. The bar itself still counts the whole selection.
 */
export const BulkActionsAreToldTheHiddenRowsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => (
    <Orders
      bulkActionItems={undefined}
      defaultSelection={selected}
      bulkActions={(rows, hiddenCount) => (
        <span>
          {rows.length} to archive, {hiddenCount} hidden
        </span>
      )}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('3 to archive, 0 hidden')).toBeVisible();
    const kept = rows.find((r) => selected.has(r.id))!;
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search rows' }), kept.customer);
    await expect(await canvas.findByText('3 to archive, 2 hidden')).toBeVisible();
    await expect(canvas.getByText('3 selected')).toBeVisible();
  },
};

/**
 * Cards mode: a "Filters" button with the number of active filters opens a sheet with the filter
 * of each filterable column. Two filters are active here.
 */
const filtersOnAPhone: Story = {
  globals: mobileViewport,
  render: () => (
    <Orders
      mobileLayout="cards"
      defaultFilters={{ status: new Set(['Packed']), payment: new Set(['Paid']) }}
    />
  ),
};

export const FiltersOnAPhoneChecks: Story = {
  ...filtersOnAPhone,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const button = canvas.getByRole('button', { name: /^Filters/ });
    await expect(button).toBeVisible();
    await expect(button).toHaveTextContent('2');
  },
};

/** The sheet, opened: one group of checkboxes per filterable column. Hidden: it opens by a click. */
export const FiltersSheetOpen: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Orders
      mobileLayout="cards"
      defaultFilters={{ status: new Set(['Packed']) }}
      selectable={false}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Filters/ }));
    const sheet = within(await within(document.body).findByRole('dialog', { name: 'Filters' }));
    await expect(sheet.getByRole('group', { name: 'Status' })).toBeVisible();
    await expect(sheet.getByRole('group', { name: 'Payment' })).toBeVisible();
    await expect(sheet.getByRole('checkbox', { name: 'Packed' })).toBeChecked();
    await expect(sheet.getByRole('button', { name: 'Show 3 rows' })).toBeVisible();
  },
};

/** No data at all: the host's call to action. */
export const EmptyWithAnAction: Story = {
  globals: laptop,
  render: () => (
    <DataTable
      aria-label="Orders"
      rows={[]}
      columns={columns}
      rowKey={(r) => r.id}
      defaultSearchValue=""
      emptyTitle="No orders yet"
      emptyDescription="Orders appear here as soon as a customer checks out."
      emptyAction={<Button size="sm">Create the first order</Button>}
    />
  ),
};

export const EmptyWithAnActionChecks: Story = {
  ...EmptyWithAnAction,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Create the first order' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  },
};

/** A search and filters hide every row: the table offers to clear them. */
export const FiltersHideEveryRow: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => (
    <Orders
      selectable={false}
      defaultSearchValue="zzz"
      defaultFilters={{ status: new Set(['Packed']) }}
      emptyAction={<Button size="sm">Create the first order</Button>}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Clear filters' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Create the first order' })).toBeNull();
  },
};

/**
 * Tick a row: the "N selected" bar fades in and slides 4 px in 120 ms, in the place of the search
 * row. Clear the selection: it fades out over the search row in 80 ms.
 */
export const SelectionBarFadesInAndOut: Story = {
  parameters: { settleMotion: false },
  globals: laptop,
  render: () => <Orders />,
};

// ── Tests ────────────────────────────────────────────────────────────────────

/** Typing in the search while rows are selected keeps the selection. */
export const TypingKeepsTheSelection: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => <Orders defaultSelection={selected} />,
  play: async ({ canvas }) => {
    const search = canvas.getByRole('searchbox', { name: 'Search rows' });
    await userEvent.type(search, 'aiko');
    await expect(search).toHaveValue('aiko');
    await expect(canvas.getByText('3 selected')).toBeVisible();
    await expect(canvas.getByText('Aiko Tanaka')).toBeVisible();
    await expect(canvas.queryByText('Oliver Brandt')).toBeNull();
    await expect(canvas.getByRole('checkbox', { name: 'Select row BK-20419' })).toBeChecked();
    // The search clears and the selection is still there.
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(canvas.getByText('3 selected')).toBeVisible();
    await expect(canvas.getByText('Oliver Brandt')).toBeVisible();
  },
};

/** Clear empties the selection and the bar gives back the plain toolbar. */
export const ClearLeavesTheToolbar: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => <Orders defaultSelection={selected} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(canvas.queryByText(/selected/)).toBeNull();
    await expect(canvas.getByRole('searchbox', { name: 'Search rows' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Export' })).toBeVisible();
  },
};

const SLOW_BAR = ['--cosmos-motion-fast', '--cosmos-motion-exit'];

// The box that moves the "N selected" bar.
const barOf = (scope: HTMLElement) => scope.querySelector<HTMLElement>('[data-selection-bar]');

/**
 * The bar comes with the first row ticked and leaves with the last one cleared. Leaving, it is out
 * of the layout (the search row is already back in its place), inert and out of the accessibility
 * tree at once, and it still reads what it read; ticking again brings the same bar back. A
 * selection restored with the table is simply there. Slowed to 2 s to read the middle.
 */
export const SelectionBarComesAndGoes: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  globals: laptop,
  render: () => (
    <SlowFolds tokens={SLOW_BAR}>
      <div data-testid="live">
        <Orders />
      </div>
      <div data-testid="restored">
        <Orders aria-label="Restored" defaultSelection={selected} />
      </div>
    </SlowFolds>
  ),
  play: async ({ canvas }) => {
    const restored = barOf(canvas.getByTestId('restored'))!;
    const live = within(canvas.getByTestId('live'));
    const tick = () => userEvent.click(live.getByRole('checkbox', { name: 'Select row BK-20420' }));
    const searchboxes = () => live.getAllByRole('searchbox', { name: 'Search rows', hidden: true });

    // A selection restored with the table: there, nothing played.
    await expect(restored).toHaveTextContent('3 selected');
    await expect(restored.getAnimations()).toHaveLength(0);

    // Arriving: the first row ticked brings the bar, fading in.
    await expect(barOf(canvas.getByTestId('live'))).toBeNull();
    await tick();
    const bar = barOf(canvas.getByTestId('live'))!;
    await expect(bar).toHaveTextContent('1 selected');
    await expect(bar.inert).toBe(false);
    await expect(bar.getAnimations().length).toBeGreaterThan(0);
    await expect(getComputedStyle(bar).position).not.toBe('absolute');
    await expect(searchboxes()).toHaveLength(1);
    await finishAnimations(bar);

    // Leaving: inert and hidden at once, over the search row that is already back, still reading
    // "1 selected" and not "0 selected".
    await userEvent.click(within(bar).getByRole('button', { name: 'Clear' }));
    await expect(bar.isConnected).toBe(true);
    await expect(bar.inert).toBe(true);
    await expect(bar).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(bar).position).toBe('absolute');
    await expect(getComputedStyle(bar).pointerEvents).toBe('none');
    await expect(bar).toHaveTextContent('1 selected');
    await expect(bar.getAnimations().length).toBeGreaterThan(0);
    await expect(searchboxes()).toHaveLength(2);
    await expect(live.getAllByRole('searchbox', { name: 'Search rows' })).toHaveLength(1);

    // Ticked again while it leaves: the same bar comes back.
    await tick();
    await expect(barOf(canvas.getByTestId('live'))).toBe(bar);
    await expect(bar.inert).toBe(false);
    await expect(bar).not.toHaveAttribute('aria-hidden');
    await expect(getComputedStyle(bar).position).not.toBe('absolute');
    await expect(searchboxes()).toHaveLength(1);

    // Cleared for good: the bar goes once it has faded.
    await userEvent.click(within(bar).getByRole('button', { name: 'Clear' }));
    await finishAnimations(bar);
    await waitFor(() => expect(bar.isConnected).toBe(false));
    await expect(searchboxes()).toHaveLength(1);
  },
};

/** With the Animations setting on "Reduced", the bar is there with the first row and gone with the last. */
export const ReducedMotionSelectionBarAtOnce: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  globals: { ...laptop, motion: 'reduced' },
  render: () => <Orders />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row BK-20420' }));
    const bar = barOf(canvasElement)!;
    await expect(bar).toHaveTextContent('1 selected');
    await expect(bar.getAnimations({ subtree: true })).toHaveLength(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(bar.isConnected).toBe(false);
    await expect(canvas.queryByText(/selected/)).toBeNull();
  },
};

/** A bulk action gets the selected rows. */
export const BulkActionsReceiveTheRows: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => {
    const [last, setLast] = useState('none');
    return (
      <>
        <p data-testid="last">{last}</p>
        <Orders
          defaultSelection={selected}
          bulkActionItems={actions((rows) =>
            setLast(
              rows
                .map((r) => r.id)
                .sort()
                .join(',')
            )
          )}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
    await expect(canvas.getByTestId('last')).toHaveTextContent('BK-20417,BK-20419,BK-20420');
  },
};

/** The folded menu runs the others, and closes. */
export const FoldedMenuRunsAnAction: Story = {
  tags: ['!dev', '!autodocs'],
  globals: tablet,
  render: () => {
    const [last, setLast] = useState('none');
    const items: DataTableBulkAction<Order>[] = actions().map((a) => ({
      ...a,
      onClick: (selectedRows) => setLast(`${a.label}:${selectedRows.length}`),
    }));
    return (
      <>
        <p data-testid="last">{last}</p>
        <Orders defaultSelection={selected} bulkActionItems={items} />
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    const menu = within(await within(document.body).findByRole('menu', { name: 'Actions' }));
    // The first action is the button; the menu holds the others, the destructive one last.
    await expect(menu.queryByRole('menuitem', { name: 'Mark as shipped' })).toBeNull();
    const items = menu.getAllByRole('menuitem').map((i) => i.textContent);
    await expect(items).toEqual(['Print labels', 'Archive', 'Delete']);
    await userEvent.click(menu.getByRole('menuitem', { name: 'Archive' }));
    await expect(canvas.getByTestId('last')).toHaveTextContent('Archive:3');
    await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
  },
};

// Stands in for the download: records the Blob handed to the object URL and starts nothing.
const interceptDownload = () => {
  const blobs: Blob[] = [];
  const create = spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    blobs.push(blob as Blob);
    return 'blob:fake';
  });
  const revoke = spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  const click = spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  return { blobs, restore: () => [create, revoke, click].forEach((spy) => spy.mockRestore()) };
};

const csvOf = async (blob: Blob) =>
  new TextDecoder('utf-8').decode(new Uint8Array(await blob.arrayBuffer()));

/** With rows selected the toolbar's Export downloads them alone; without, the filtered rows. */
export const ExportFollowsTheSelection: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => <Orders />,
  play: async ({ canvas }) => {
    const download = interceptDownload();
    try {
      await expect(canvas.queryByRole('button', { name: /^Export \d/ })).toBeNull();
      await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
      await expect(download.blobs).toHaveLength(1);
      await expect((await csvOf(download.blobs[0]!)).trim().split('\n')).toHaveLength(
        rows.length + 1
      );

      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row BK-20420' }));
      await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row BK-20417' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Export 2' }));
      await expect(download.blobs).toHaveLength(2);
      const lines = (await csvOf(download.blobs[1]!)).trim().split('\n');
      await expect(lines).toHaveLength(3);
      await expect(lines.join('\n')).toContain('Tomás Herrera');
      await expect(lines.join('\n')).toContain('Fatima Okonkwo');
      await expect(lines.join('\n')).not.toContain('Maya Lindqvist');

      await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
      await expect(canvas.getByRole('button', { name: 'Export' })).toBeVisible();
    } finally {
      download.restore();
    }
  },
};

/** `onExport` hears the selected keys, and only while rows are selected. */
export const ExportQueryCarriesTheSelection: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  args: { onExport: fn() },
  render: (args) => <Orders onExport={args.onExport} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    await expect(args.onExport).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ selection: expect.anything() })
    );
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select row BK-20420' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Export 1' }));
    await expect(args.onExport).toHaveBeenLastCalledWith(
      expect.objectContaining({ selection: ['BK-20420'] })
    );
  },
};

/** The sheet drives the same `filters` state as the column filters: controlled, here. */
export const FiltersSheetDrivesTheFilters: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  args: { onFiltersChange: fn() },
  render: (args) => {
    const [filters, setFilters] = useState<Record<string, Set<string>>>({});
    return (
      <Orders
        selectable={false}
        mobileLayout="cards"
        filters={filters}
        onFiltersChange={(next) => {
          args.onFiltersChange?.(next);
          setFilters(next);
        }}
      />
    );
  },
  play: async ({ args, canvas }) => {
    const open = canvas.getByRole('button', { name: /^Filters/ });
    await expect(open).not.toHaveTextContent(/\d/);
    await userEvent.click(open);
    const sheet = within(await within(document.body).findByRole('dialog', { name: 'Filters' }));
    await expect(sheet.getByRole('button', { name: 'Show 8 rows' })).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Clear all' })).toBeDisabled();

    await userEvent.click(sheet.getByRole('checkbox', { name: 'Packed' }));
    await expect(args.onFiltersChange).toHaveBeenLastCalledWith({ status: new Set(['Packed']) });
    await expect(sheet.getByRole('checkbox', { name: 'Packed' })).toBeChecked();
    await expect(sheet.getByRole('button', { name: 'Show 3 rows' })).toBeVisible();
    await userEvent.click(sheet.getByRole('checkbox', { name: 'Failed' }));
    await userEvent.click(sheet.getByRole('checkbox', { name: 'Paid' }));
    await expect(sheet.getByRole('button', { name: 'Show 3 rows' })).toBeVisible();
    await userEvent.click(sheet.getByRole('checkbox', { name: 'Failed' }));

    // Closing keeps the filters, and the button counts them.
    await userEvent.click(sheet.getByRole('button', { name: 'Show 3 rows' }));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('button', { name: /^Filters/ })).toHaveTextContent('2');
    await expect(canvas.getByText(/Active filters/)).toBeVisible();

    // Clear all empties them.
    await userEvent.click(canvas.getByRole('button', { name: /^Filters/ }));
    const again = within(await within(document.body).findByRole('dialog', { name: 'Filters' }));
    await userEvent.click(again.getByRole('button', { name: 'Clear all' }));
    await expect(args.onFiltersChange).toHaveBeenLastCalledWith({});
    await expect(again.getByRole('button', { name: 'Show 8 rows' })).toBeVisible();
    await userEvent.click(again.getByRole('button', { name: 'Show 8 rows' }));
    await expect(canvas.getByRole('button', { name: /^Filters/ })).not.toHaveTextContent(/\d/);
  },
};

/** Uncontrolled: `defaultFilters` start the sheet, the checkboxes filter the cards. */
export const FiltersSheetUncontrolled: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <Orders
      selectable={false}
      mobileLayout="cards"
      defaultFilters={{ payment: new Set(['Failed']) }}
    />
  ),
  play: async ({ canvas }) => {
    const cards = () => canvas.getAllByRole('listitem');
    await expect(cards()).toHaveLength(1);
    await userEvent.click(canvas.getByRole('button', { name: /^Filters/ }));
    const sheet = within(await within(document.body).findByRole('dialog', { name: 'Filters' }));
    await expect(sheet.getByRole('checkbox', { name: 'Failed' })).toBeChecked();
    await userEvent.click(sheet.getByRole('checkbox', { name: 'Failed' }));
    await expect(sheet.getByRole('button', { name: 'Show 8 rows' })).toBeVisible();
    await userEvent.click(sheet.getByRole('button', { name: 'Show 8 rows' }));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(cards()).toHaveLength(8);
  },
};

/** Escape closes the sheet and the focus goes back to the Filters button. */
export const FiltersSheetClosesOnEscape: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <Orders selectable={false} mobileLayout="cards" />,
  play: async ({ canvas }) => {
    const open = canvas.getByRole('button', { name: /^Filters/ });
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(open);
    await within(document.body).findByRole('dialog', { name: 'Filters' });
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(open).toHaveFocus());
  },
};

/** Where the table is a table the columns carry their filters: no Filters button. */
export const NoFiltersButtonOnADesktop: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => <Orders selectable={false} mobileLayout="cards" />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /^Filters/ })).toBeNull();
  },
};

/** A table without filterable columns has nothing to put in the sheet. */
export const NoFiltersButtonWithoutFilterableColumns: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <Orders
      selectable={false}
      mobileLayout="cards"
      columns={columns.map((c) => ({ ...c, filterable: false }))}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /^Filters/ })).toBeNull();
  },
};

/** "Clear filters" empties the search and the filters together and gives the rows back. */
export const ClearFiltersGivesTheRowsBack: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  args: { onSearchChange: fn(), onFiltersChange: fn() },
  render: (args) => (
    <Orders
      selectable={false}
      defaultSearchValue="zzz"
      defaultFilters={{ status: new Set(['Packed']) }}
      onSearchChange={args.onSearchChange}
      onFiltersChange={args.onFiltersChange}
    />
  ),
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText('No results')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Clear filters' }));
    await expect(args.onSearchChange).toHaveBeenLastCalledWith('');
    await expect(args.onFiltersChange).toHaveBeenLastCalledWith({});
    await expect(canvas.getByRole('searchbox', { name: 'Search rows' })).toHaveValue('');
    await expect(canvas.getByText('Maya Lindqvist')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  },
};

/** A filter with no value left filters nothing: no chip for it, and no bar when it is alone. */
export const AnEmptyFilterHasNoChip: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => (
    <div className="flex flex-col gap-4">
      <Orders
        aria-label="One empty filter"
        filters={{ status: new Set(['Packed']), payment: new Set<string>() }}
      />
      <Orders aria-label="Only empty filters" filters={{ payment: new Set<string>() }} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Active filters:')).toHaveLength(1);
    await expect(canvas.getByRole('button', { name: 'Clear Status filter' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Clear Payment filter' })).toBeNull();
  },
};

/** Rows exist and nothing hides them, or the table is empty to start with: no "Clear filters". */
export const ClearFiltersOnlyWhenTheyHideRows: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => (
    <div className="flex flex-col gap-4">
      <DataTable
        aria-label="No data"
        rows={[]}
        columns={columns}
        rowKey={(r) => r.id}
        defaultSearchValue=""
        emptyAction={<Button size="sm">Create the first order</Button>}
      />
      <DataTable
        aria-label="Filtered"
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        defaultSearchValue="zzz"
        emptyAction={<Button size="sm">Create another order</Button>}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const none = within(canvas.getByRole('table', { name: 'No data' }));
    await expect(none.getByRole('button', { name: 'Create the first order' })).toBeVisible();
    await expect(none.queryByRole('button', { name: 'Clear filters' })).toBeNull();
    const filtered = within(canvas.getByRole('table', { name: 'Filtered' }));
    await expect(filtered.getByRole('button', { name: 'Clear filters' })).toBeVisible();
    await expect(filtered.queryByRole('button', { name: 'Create another order' })).toBeNull();
  },
};

/** The cards' empty state has the same actions. */
export const CardsEmptyActions: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <div className="flex flex-col gap-4">
      <DataTable
        aria-label="No data"
        rows={[]}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        emptyAction={<Button size="sm">Create the first order</Button>}
      />
      <DataTable
        aria-label="Filtered"
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        defaultFilters={{ status: new Set(['Cancelled']), payment: new Set(['Paid']) }}
        emptyAction={<Button size="sm">Create another order</Button>}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const visible = (name: string) =>
      canvas.queryAllByRole('button', { name }).filter((b) => b.offsetParent);
    await expect(visible('Create the first order')).toHaveLength(1);
    await expect(visible('Create another order')).toHaveLength(0);
    await expect(visible('Clear filters')).toHaveLength(1);
    await userEvent.click(visible('Clear filters')[0]!);
    await expect(canvas.getAllByRole('listitem').filter((e) => e.offsetParent).length).toBe(8);
  },
};
