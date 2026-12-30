import type { Meta, StoryObj } from '@storybook/react-vite';
import { MoreVertical } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, mocked, userEvent, waitFor, within } from 'storybook/test';
import {
  SlowFolds,
  clipOf,
  expectFoldClosed,
  expectFoldOpen,
  finishAnimations,
  closedRotation,
  rotationOf,
} from '../storybook-folds';
import {
  bothDirections,
  directionBox,
  endEdge,
  endOffset,
  scrollAlong,
  startEdge,
  startOffset,
} from '../storybook-helpers';
import { DataTable } from './DataTable';
import {
  HOSTS,
  hostColumns,
  patchColumns,
  pickColumns,
  withPins,
  type Host,
} from './storybook-fixtures';
import type { ColumnDef } from './types';

// Expandable rows (`renderExpandedRow`) and pinned columns (`pin`), in their own file with the
// other DataTable additions: DataTable.stories.tsx is already one of the largest stories files of
// the package.
const meta = {
  title: 'Tables/DataTable expandable rows and pinned columns',
  component: DataTable,
  parameters: { layout: 'padded' },
  // A feature, guide or provider page: not counted as a component (Welcome, README).
  tags: ['autodocs', 'not-a-component'],
  args: { rows: [], columns: [], rowKey: () => '' },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const EVENTS = [
  ['06:12', 'CPU above 80% for 10 minutes'],
  ['05:58', 'Fan 3 below its minimum speed'],
  ['04:30', 'Agent restarted'],
] as const;

const detail = (r: Host) => (
  <div className="flex flex-wrap gap-x-12 gap-y-4">
    <dl className="grid w-72 grid-cols-2 gap-x-10 gap-y-4">
      {[
        ['IP address', r.ip],
        ['Datacenter', r.dc],
        ['Uptime', '41 days'],
        ['Owner', r.owner],
      ].map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs text-[var(--color-text-muted)]">{k}</dt>
          <dd className="text-sm text-[var(--color-text-base)]">{v}</dd>
        </div>
      ))}
    </dl>
    <div className="min-w-0 flex-1">
      <p className="mb-2 text-xs text-[var(--color-text-muted)]">Recent events</p>
      <ul className="flex flex-col gap-2 text-sm">
        {EVENTS.map(([time, text]) => (
          <li key={time} className="flex gap-4">
            <span className="w-11 text-[var(--color-text-muted)]">{time}</span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const summaryColumns: ColumnDef<Host>[] = pickColumns(hostColumns, [
  'host',
  'rack',
  'status',
  'cpu',
  'owner',
  'updated',
]).map((c) => ({ ...c, width: undefined }));

/** `renderExpandedRow` adds a chevron column; the detail opens in a row below, over every column. */
export const ExpandableRows: Story = {
  render: () => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS.slice(0, 5)}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={detail}
      defaultExpandedRows={new Set(['node-a02'])}
    />
  ),
};

/**
 * The detail unfolds under its row in 200 ms: the height runs from 0 to its size while the content
 * fades in and slides 4 px, and the chevron turns with it. Folding it back plays the same in
 * reverse, then the row goes.
 */
export const DetailUnfolds: Story = {
  ...ExpandableRows,
  parameters: { settleMotion: false },
  render: () => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS.slice(0, 5)}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={detail}
    />
  ),
};

const toggleOf = (canvas: ReturnType<typeof within>, host: string) =>
  canvas.getByRole('button', { name: new RegExp(`details for ${host}$`) });

export const ExpandAndCollapseByKeyboard: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS.slice(0, 3)}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={detail}
    />
  ),
  play: async ({ canvas }) => {
    // The sortable Host header is the first Tab stop, the first row's toggle the next.
    await userEvent.tab();
    await userEvent.tab();
    await expect(toggleOf(canvas, 'node-a01')).toHaveFocus();
    await expect(toggleOf(canvas, 'node-a01')).toHaveAttribute('aria-expanded', 'false');
    await expect(toggleOf(canvas, 'node-a01')).not.toHaveAttribute('aria-controls');
    await userEvent.keyboard('{Enter}');
    const toggle = canvas.getByRole('button', { name: 'Hide details for node-a01' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveFocus();
    // It controls the row below, which spans every column.
    const detailRow = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    await expect(detailRow).toBeVisible();
    await expect(within(detailRow).getByText('Agent restarted')).toBeVisible();
    await expect(detailRow.querySelector('td')!.colSpan).toBe(
      canvas.getAllByRole('columnheader').length
    );
    // Space collapses it again.
    await userEvent.keyboard(' ');
    await expect(toggleOf(canvas, 'node-a01')).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByText('Agent restarted')).toBeNull();
    // Tab goes on to the next row's toggle.
    await userEvent.tab();
    await expect(toggleOf(canvas, 'node-a02')).toHaveFocus();
  },
};

export const TogglingNeverSelectsOrClicksTheRow: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  args: { onRowClick: fn(), onSelectionChange: fn() },
  render: (args) => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS.slice(0, 3)}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={detail}
      selectable
      onRowClick={args.onRowClick}
      onSelectionChange={args.onSelectionChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await userEvent.click(toggleOf(canvas, 'node-a01'));
    await expect(canvas.getByText('Agent restarted')).toBeVisible();
    await expect(args.onRowClick).not.toHaveBeenCalled();
    await expect(args.onSelectionChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('checkbox', { name: 'Select row node-a01' })).not.toBeChecked();
  },
};

export const ControlledExpandedRows: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  args: { onExpandedRowsChange: fn() },
  render: (args) => {
    const [expanded, setExpanded] = useState<Set<string | number>>(new Set(['node-a02']));
    return (
      <DataTable
        aria-label="Hosts"
        rows={HOSTS.slice(0, 3)}
        columns={summaryColumns}
        rowKey={(r) => r.host}
        renderExpandedRow={detail}
        expandedRows={expanded}
        onExpandedRowsChange={(next) => {
          args.onExpandedRowsChange?.(next);
          setExpanded(next);
        }}
      />
    );
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('button', { name: 'Hide details for node-a02' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await userEvent.click(toggleOf(canvas, 'node-a01'));
    await expect(args.onExpandedRowsChange).toHaveBeenLastCalledWith(
      new Set(['node-a02', 'node-a01'])
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Hide details for node-a02' }));
    await expect(args.onExpandedRowsChange).toHaveBeenLastCalledWith(new Set(['node-a01']));
    await waitFor(() => expect(canvas.getAllByText('Agent restarted')).toHaveLength(1));
  },
};

/** A controlled set the host does not update never moves: the row stays as it was. */
export const ControlledExpandedRowsFollowTheHost: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  args: { onExpandedRowsChange: fn() },
  render: (args) => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS.slice(0, 3)}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={detail}
      expandedRows={new Set()}
      onExpandedRowsChange={args.onExpandedRowsChange}
    />
  ),
  play: async ({ canvas, args }) => {
    await userEvent.click(toggleOf(canvas, 'node-a01'));
    await expect(args.onExpandedRowsChange).toHaveBeenCalledWith(new Set(['node-a01']));
    await expect(toggleOf(canvas, 'node-a01')).toHaveAttribute('aria-expanded', 'false');
  },
};

export const VirtualizedTablesDoNotExpand: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={detail}
      virtualize
      pageSize={HOSTS.length}
      className="max-h-96"
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Hosts' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: /details for/ })).toBeNull();
  },
};

// The detail row a toggle controls, and the fold in its cell.
const detailOf = (toggle: HTMLElement) => {
  const row = document.getElementById(toggle.getAttribute('aria-controls')!)!;
  return { row, fold: row.querySelector('td')!.firstElementChild as HTMLElement };
};

/**
 * The detail row is a fold in its cell: a row cannot animate its height, a block can. It unfolds
 * when its row opens, is inert and out of the accessibility tree at once when it closes while it
 * folds back, and goes once it has. Its row keeps its divider off until then, and a detail open
 * from the first render is simply there. Slowed to 2 s to read the middle.
 */
export const DetailRowUnfoldsAndFoldsBack: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => (
    <SlowFolds>
      <DataTable
        aria-label="Hosts"
        rows={HOSTS.slice(0, 3)}
        columns={summaryColumns}
        rowKey={(r) => r.host}
        renderExpandedRow={detail}
        defaultExpandedRows={new Set(['node-a02'])}
      />
    </SlowFolds>
  ),
  play: async ({ canvas }) => {
    // Open from the first render: there, at rest, nothing played.
    const started = detailOf(canvas.getByRole('button', { name: 'Hide details for node-a02' }));
    await expectFoldOpen(started.fold);
    await expect(started.fold.getAnimations()).toHaveLength(0);

    // Opening: the row is there at once, unclipped only at rest, and grows.
    const toggle = toggleOf(canvas, 'node-a01');
    const chevron = toggle.querySelector('svg')!;
    await expect(rotationOf(chevron)).toBe(closedRotation(chevron));
    await userEvent.click(toggle);
    const { row, fold } = detailOf(
      canvas.getByRole('button', { name: 'Hide details for node-a01' })
    );
    await expect(fold.inert).toBe(false);
    await expect(getComputedStyle(clipOf(fold)).overflow).toBe('hidden');
    await expect(fold.getAnimations().length).toBeGreaterThan(0);
    const midway = fold.getBoundingClientRect().height;
    await finishAnimations(toggle.closest('table')!);
    await expectFoldOpen(fold);
    await expect(midway).toBeLessThan(fold.getBoundingClientRect().height);
    await expect(rotationOf(chevron)).toBe('90deg');
    // The padding is the fold's: the cell itself has none.
    await expect(getComputedStyle(row.querySelector('td')!).paddingTop).toBe('0px');

    // Closing: inert and out of the accessibility tree at once, the row still there and joined to
    // the one above it, which keeps its divider off until the detail has gone.
    const parent = toggle.closest('tr')!;
    await userEvent.click(canvas.getByRole('button', { name: 'Hide details for node-a01' }));
    await expect(row.isConnected).toBe(true);
    await expect(row).toHaveAttribute('aria-hidden', 'true');
    expectFoldClosed(fold);
    await expect(fold.getBoundingClientRect().height).toBeGreaterThan(0);
    await expect(parent.nextElementSibling).toBe(row);
    await expect(getComputedStyle(parent).borderBottomWidth).toBe('0px');
    await expect(toggleOf(canvas, 'node-a01')).not.toHaveAttribute('aria-controls');

    // Opened again while it folds: the same row comes back.
    await userEvent.click(toggleOf(canvas, 'node-a01'));
    await expect(row.isConnected).toBe(true);
    await expect(row).not.toHaveAttribute('aria-hidden');
    await expect(fold.inert).toBe(false);
    await finishAnimations(parent.closest('table')!);
    await expectFoldOpen(fold);

    // Folded back for good: the row goes once the fold has played, and the divider comes back.
    await userEvent.click(canvas.getByRole('button', { name: 'Hide details for node-a01' }));
    await finishAnimations(parent.closest('table')!);
    await waitFor(() => expect(row.isConnected).toBe(false));
    await expect(getComputedStyle(parent).borderBottomWidth).not.toBe('0px');
    await expect(canvas.queryByText('Agent restarted', { selector: 'span' })).not.toBeNull();
  },
};

/** The host's `renderExpandedRow` is only called for the rows that are open, as it always was. */
export const DetailIsOnlyRenderedForOpenRows: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  args: { renderExpandedRow: fn((row: unknown) => detail(row as Host)) },
  render: (args) => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS.slice(0, 4)}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={args.renderExpandedRow}
      defaultExpandedRows={new Set(['node-a02'])}
    />
  ),
  play: async ({ args }) => {
    const rendered = mocked(args.renderExpandedRow!).mock.calls.map(([row]) => (row as Host).host);
    await expect(rendered.length).toBeGreaterThan(0);
    await expect(new Set(rendered)).toEqual(new Set(['node-a02']));
  },
};

/** With the Animations setting on "Reduced", the detail is there at once when its row opens, and gone at once when it closes. */
export const ReducedMotionDetailAtOnce: Story = {
  ...ExpandableRows,
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  globals: { motion: 'reduced' },
  render: () => (
    <DataTable
      aria-label="Hosts"
      rows={HOSTS.slice(0, 3)}
      columns={summaryColumns}
      rowKey={(r) => r.host}
      renderExpandedRow={detail}
    />
  ),
  play: async ({ canvas }) => {
    const toggle = toggleOf(canvas, 'node-a01');
    await userEvent.click(toggle);
    const { row, fold } = detailOf(
      canvas.getByRole('button', { name: 'Hide details for node-a01' })
    );
    await expect(row.getAnimations({ subtree: true })).toHaveLength(0);
    await expect(getComputedStyle(clipOf(fold)).overflow).toBe('visible');
    await expect(fold.getBoundingClientRect().height).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Hide details for node-a01' }));
    await expect(row.isConnected).toBe(false);
  },
};

// ── Pinned columns ──────────────────────────────────────────────────────────

const pinnedColumns = withPins(hostColumns, { start: ['host'], end: ['status'] });

const PinnedTable = ({ columns = pinnedColumns }: { columns?: ColumnDef<Host>[] }) => (
  <div className="max-w-3xl">
    <DataTable
      aria-label="Hosts"
      rows={HOSTS}
      columns={columns}
      rowKey={(r) => r.host}
      selectable
      renderRowAction={(r) => (
        <button
          type="button"
          aria-label={`Actions for ${r.host}`}
          className="focus-visible:focus-indicator rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/10"
        >
          <MoreVertical aria-hidden className="h-4 w-4" />
        </button>
      )}
    />
  </div>
);

/**
 * `pin: 'start'` on Host and `pin: 'end'` on Status keep them in place while the table scrolls
 * sideways: the selection column goes with the start, the action column with the end. A shadow
 * marks an edge while content scrolls under it.
 */
export const PinnedStartAndEnd: Story = { render: () => <PinnedTable /> };

const scrollerOf = (table: HTMLElement) => table.parentElement as HTMLElement;
const box = (el: Element) => el.getBoundingClientRect();
// The soft shadow of an edge: the line is there always, the 8px shadow only while content scrolls.
const casts = (el: Element) => getComputedStyle(el).boxShadow.includes('8px');

export const PinnedColumnsKeepTheirPlace: Story = {
  ...PinnedStartAndEnd,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Hosts' });
    const scroller = scrollerOf(table);
    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    const row = within(table).getAllByRole('row')[1];
    const cells = within(row).getAllByRole('cell');
    // select, host, rack … status, action
    const [select, host, rack] = cells;
    const status = cells[cells.length - 2];
    const action = cells[cells.length - 1];
    const heads = within(table).getAllByRole('columnheader');
    const frame = box(scroller);
    const rackBefore = startEdge(box(rack));
    scrollAlong(scroller, 300);
    await waitFor(() => expect(startEdge(box(rack))).toBeLessThan(rackBefore));
    // Start side: the selection column at the edge, the host right after it, header and body alike.
    await expect(startEdge(box(select))).toBe(startEdge(frame));
    await expect(startEdge(box(host))).toBe(endEdge(box(select)));
    await expect(startEdge(box(heads[1]))).toBe(startEdge(box(host)));
    // End side: the action column at the edge, the status right before it.
    await expect(endEdge(box(action))).toBe(endEdge(frame));
    await expect(endEdge(box(status))).toBe(startEdge(box(action)));
    await expect(startEdge(box(heads[heads.length - 2]))).toBe(startEdge(box(status)));
    // Pinned cells are opaque, or the ones under them would show through.
    for (const cell of [select, host, status, action]) {
      await expect(getComputedStyle(cell).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    }
    // Scrolled all the way, the end side has nothing under it any more.
    scrollAlong(scroller, scroller.scrollWidth);
    await waitFor(() => expect(casts(status)).toBe(false));
    await expect(endEdge(box(status))).toBe(startEdge(box(action)));
  },
};

export const PinnedEdgeShadowsFollowTheScroll: Story = {
  ...PinnedStartAndEnd,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Hosts' });
    const scroller = scrollerOf(table);
    const row = within(table).getAllByRole('row')[1];
    const cells = within(row).getAllByRole('cell');
    const host = cells[1];
    const status = cells[cells.length - 2];
    // At the start nothing scrolls under the start side, and the end side has content under it.
    await waitFor(() => expect(casts(status), 'check 1 status').toBe(true));
    await expect(casts(host), 'check 2 host').toBe(false);
    // In the middle both do.
    scrollAlong(scroller, 200);
    await waitFor(() => expect(casts(host), 'check 3 host').toBe(true));
    await expect(casts(status), 'check 4 status').toBe(true);
    // At the end only the start side does.
    scrollAlong(scroller, scroller.scrollWidth);
    await waitFor(() => expect(casts(status), 'check 5 status').toBe(false));
    await expect(casts(host), 'check 6 host').toBe(true);
    // The edge fades give way to the pinned columns: no mask at either end.
    await expect(getComputedStyle(scroller).maskImage).toBe('none');
  },
};

/** Wider than its box, the table keeps every stated width: the first column, 150px, too. */
export const FirstColumnKeepsItsWidthInAWideTable: Story = {
  ...PinnedStartAndEnd,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Hosts' });
    await expect(scrollerOf(table).scrollWidth).toBeGreaterThan(scrollerOf(table).clientWidth);
    const [, host, rack] = within(table).getAllByRole('columnheader');
    await expect(Math.round(box(host).width)).toBe(150);
    await expect(startEdge(box(rack))).toBe(endEdge(box(host)));
  },
};

export const SeveralPinnedColumnsAddUp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <PinnedTable
      columns={withPins(hostColumns, { start: ['host', 'rack'], end: ['updated', 'status'] })}
    />
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Hosts' });
    const scroller = scrollerOf(table);
    scrollAlong(scroller, 400);
    const cells = within(within(table).getAllByRole('row')[1]).getAllByRole('cell');
    // select, host, rack, … , updated, status, action: each pinned cell follows the one before it.
    await waitFor(() => expect(startEdge(box(cells[2]))).toBe(endEdge(box(cells[1]))));
    const n = cells.length;
    await expect(endEdge(box(cells[n - 3]))).toBe(startEdge(box(cells[n - 2])));
    await expect(endEdge(box(cells[n - 2]))).toBe(startEdge(box(cells[n - 1])));
  },
};

/** Widths are measured: a bigger text size and a narrower table keep every offset right. */
export const PinnedOffsetsFollowTheTextSizeAndTheWidth: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <PinnedTable
      columns={withPins(
        patchColumns(hostColumns, { host: { width: '20%' }, rack: { width: '12%' } }),
        { start: ['host', 'rack'] }
      )}
    />
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Hosts' });
    const cells = () => within(within(table).getAllByRole('row')[1]).getAllByRole('cell');
    const aligned = () => {
      const [select, host, rack] = cells();
      expect(startEdge(box(host))).toBe(endEdge(box(select)));
      expect(startEdge(box(rack))).toBe(endEdge(box(host)));
    };
    scrollAlong(scrollerOf(table), 300);
    const root = document.documentElement;
    const before = root.getAttribute('data-text-size');
    try {
      for (const size of ['xl', 'sm']) {
        root.setAttribute('data-text-size', size);
        await waitFor(() => aligned());
      }
      // A narrower table moves the percentage widths.
      const wrap = table.closest('.max-w-3xl') as HTMLElement;
      wrap.style.maxWidth = '36rem';
      await waitFor(() => aligned());
    } finally {
      if (before === null) root.removeAttribute('data-text-size');
      else root.setAttribute('data-text-size', before);
    }
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The disclosure chevron points to the end of the line when closed, and the detail opens below. */
export const ExpandChevronFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      {(['ltr', 'rtl'] as const).map((dir) => (
        <div key={dir} dir={dir} data-direction={dir} className="mb-4">
          <DataTable
            aria-label={`Hosts ${dir}`}
            rows={HOSTS.slice(0, 2)}
            columns={summaryColumns}
            rowKey={(r) => r.host}
            renderExpandedRow={detail}
            defaultExpandedRows={new Set(['node-a02'])}
          />
        </div>
      ))}
    </>
  ),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const closed = within(box).getByRole('button', { name: /Show details for node-a01/ });
      const open = within(box).getByRole('button', { name: /Hide details for node-a02/ });
      expect(rotationOf(closed.querySelector('svg')!), `${dir}: closed`).toBe(
        dir === 'rtl' ? '180deg' : 'none'
      );
      expect(rotationOf(open.querySelector('svg')!), `${dir}: open`).toBe('90deg');
      // The toggle column is the first: nearest the start edge.
      const table = closed.closest('table')!;
      expect(startOffset(closed, table), dir).toBeLessThan(endOffset(closed, table));
    }
  },
};

/**
 * A start-pinned column sticks to the start edge and an end-pinned one to the end edge, in both
 * directions, and the shadow of a pinned edge falls on the side the content scrolls under.
 */
export const PinnedColumnsStickToTheirEdgesInBothDirections: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      {(['ltr', 'rtl'] as const).map((dir) => (
        <div key={dir} dir={dir} data-direction={dir} className="mb-4 max-w-3xl">
          <DataTable
            aria-label={`Hosts ${dir}`}
            rows={HOSTS.slice(0, 3)}
            columns={pinnedColumns}
            rowKey={(r) => r.host}
          />
        </div>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const side = directionBox(canvasElement, dir);
      const table = within(side).getByRole('table');
      const scroller = scrollerOf(table);
      const cells = within(within(table).getAllByRole('row')[1]!).getAllByRole('cell');
      const host = cells[0]!;
      const status = cells[cells.length - 1]!;
      await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
      scrollAlong(scroller, 300);
      const frame = scroller.getBoundingClientRect();
      // Pinned: the host column at the start edge of the scroller, the status at its end edge.
      await waitFor(() => expect(startEdge(box(host), side)).toBe(startEdge(frame, side)));
      await expect(endEdge(box(status), side)).toBe(endEdge(frame, side));
      // Content scrolls under both, so both cast their shadow: toward the content, which is to the
      // right of the start column in left to right and to its left in right to left.
      const shadow = (el: Element) => getComputedStyle(el).boxShadow;
      await waitFor(() =>
        expect(shadow(host), `${dir}: start shadow`).toContain(
          dir === 'ltr' ? ' 8px 0px 8px -8px' : ' -8px 0px 8px -8px'
        )
      );
      await waitFor(() =>
        expect(shadow(status), `${dir}: end shadow`).toContain(
          dir === 'ltr' ? ' -8px 0px 8px -8px' : ' 8px 0px 8px -8px'
        )
      );
    }
  },
};

/**
 * While the first rows load, each placeholder row has the cells of the header, the toggle's
 * included, and each one is under its column: with the header of the box or of the page, and with
 * a pinned first column.
 */
export const LoadingRowsKeepTheToggleColumn: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() =>
      (['box', 'page'] as const).map((stickyHeader) =>
        [summaryColumns, withPins(summaryColumns, { start: ['host'] })].map((columns, i) => (
          <DataTable
            key={`${stickyHeader}-${i}`}
            aria-label={`${stickyHeader}, ${i ? 'pinned' : 'plain'}`}
            rows={[]}
            columns={columns}
            rowKey={(r) => r.host}
            loading
            loadingRows={2}
            selectable
            stickyHeader={stickyHeader}
            renderExpandedRow={detail}
            renderRowAction={() => null}
          />
        ))
      )
    ),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const tables = within(directionBox(canvasElement, dir)).getAllByRole('table');
      await expect(tables).toHaveLength(4);
      for (const table of tables) {
        const at = `${dir}, ${table.getAttribute('aria-label')}`;
        const heads = [...table.querySelectorAll('thead th')];
        const placeholders = table.querySelectorAll('tbody > tr');
        await expect(placeholders, at).toHaveLength(2);
        for (const row of placeholders) {
          const cells = [...row.children];
          await expect(cells.length, at).toBe(heads.length);
          cells.forEach((cell, i) => {
            expect(Math.abs(startOffset(cell, heads[i]!)), `${at}, start of ${i}`).toBeLessThan(1);
            expect(Math.abs(endOffset(cell, heads[i]!)), `${at}, end of ${i}`).toBeLessThan(1);
          });
          // The toggle and the checkbox have no placeholder: the first one is the host's.
          await expect(cells[0]!.childElementCount, at).toBe(0);
          await expect(cells[1]!.childElementCount, at).toBe(0);
          const first = row.querySelector('.animate-pulse')!;
          await expect(Math.round(startOffset(first, heads[2]!)), at).toBe(16);
        }
      }
    }
  },
};

/**
 * While the first rows load, the placeholders of a pinned column stay under its header when the
 * table is scrolled sideways, those of the toggle, the checkbox and the action included: in both
 * directions, with the header of the box and of the page.
 */
export const PinnedLoadingRowsStayUnderTheirHeaders: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      {(['ltr', 'rtl'] as const).map((dir) => (
        <div key={dir} dir={dir} data-direction={dir} className="mb-4 max-w-3xl">
          {(['box', 'page'] as const).map((stickyHeader) => (
            <DataTable
              key={stickyHeader}
              // A table that scrolls is a named region: each needs its own name.
              aria-label={`${stickyHeader} ${dir}`}
              rows={[]}
              columns={pinnedColumns}
              rowKey={(r) => r.host}
              loading
              loadingRows={2}
              selectable
              stickyHeader={stickyHeader}
              renderExpandedRow={detail}
              renderRowAction={() => null}
            />
          ))}
        </div>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const side = directionBox(canvasElement, dir);
      for (const header of ['box', 'page'] as const) {
        const at = `${header} ${dir}`;
        const table = within(side).getByRole('table', { name: at });
        const scroller = header === 'box' ? scrollerOf(table) : table.querySelector('tbody')!;
        await expect(scroller.scrollWidth - scroller.clientWidth, at).toBeGreaterThan(200);
        scrollAlong(scroller, 150);
        const heads = [...table.querySelectorAll('thead th')];
        const last = heads.length - 1;
        const frame = box(scroller);
        for (const row of table.querySelectorAll('tbody > tr')) {
          const cells = [...row.children];
          await expect(cells.length, at).toBe(heads.length);
          // The header of the page follows the rows a frame later.
          await waitFor(() =>
            cells.forEach((cell, i) => {
              expect(Math.abs(startOffset(cell, heads[i]!)), `${at}, start of ${i}`).toBeLessThan(
                1
              );
              expect(Math.abs(endOffset(cell, heads[i]!)), `${at}, end of ${i}`).toBeLessThan(1);
            })
          );
          // Toggle, checkbox and host at the start edge, status and action at the end one.
          await expect(startEdge(box(cells[0]!), side), at).toBe(startEdge(frame, side));
          await expect(endEdge(box(cells[last]!), side), at).toBe(endEdge(frame, side));
          // The shadow of the pinned edges too, and the columns between them did scroll.
          await waitFor(() => expect(casts(cells[2]!), `${at}, start shadow`).toBe(true));
          await waitFor(() => expect(casts(cells[last - 1]!), `${at}, end shadow`).toBe(true));
          await expect(startEdge(box(cells[3]!), side), at).toBeLessThan(
            endEdge(box(cells[2]!), side)
          );
        }
      }
    }
  },
};
