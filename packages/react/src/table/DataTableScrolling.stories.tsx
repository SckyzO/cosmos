import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../ui/Button';
import { scrollAlong } from '../storybook-helpers';
import { DataTable } from './DataTable';
import { hostColumns, makeHosts, patchColumns, type Host } from './storybook-fixtures';

// How a DataTable scrolls in its own box: where it goes when the rows change, what the sticky
// header leaves in view, and where a message sits in a table wider than its box.
const meta = {
  title: 'Tables/DataTable scrolling',
  component: DataTable,
  parameters: { layout: 'padded' },
  // A feature, guide or provider page: not counted as a component (Welcome, README).
  tags: ['autodocs', 'not-a-component'],
  args: { rows: [], columns: [], rowKey: () => '' },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const COUNT = 60;
const columns = patchColumns(hostColumns, {
  host: { searchValue: (r) => r.host },
  dc: { filterable: true, filterValue: (r) => r.dc },
});

type HostsProps = Partial<React.ComponentProps<typeof DataTable<Host>>>;

/** The hosts in a box of a fixed height, and a button that brings new rows as a refresh does. */
const Hosts = (props: HostsProps) => {
  const [rows, setRows] = useState(() => makeHosts(COUNT));
  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="secondary" size="sm" onClick={() => setRows(makeHosts(COUNT))}>
        Refresh
      </Button>
      <DataTable
        aria-label="Hosts"
        rows={rows}
        columns={columns}
        rowKey={(r) => r.host}
        defaultSearchValue=""
        pageSizeOptions={[25, 50]}
        className="h-96 w-full max-w-3xl"
        {...props}
      />
    </div>
  );
};

const scrollerOf = (table: HTMLElement) => table.parentElement as HTMLElement;

/**
 * `scrollToTopOnChange`: scroll down, then sort, search or go to the next page. The table goes back
 * to its first row and keeps its place sideways. "Refresh" brings new rows and moves nothing.
 */
export const BackToTheFirstRow: Story = {
  render: () => <Hosts scrollToTopOnChange />,
};

/** Every change that shows other rows goes back to the first one; new rows alone do not. */
export const BackToTheFirstRowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Hosts scrollToTopOnChange defaultFilters={{ dc: new Set(['nowhere']) }} />,
  play: async ({ canvas }) => {
    const scroller = scrollerOf(canvas.getByRole('table', { name: 'Hosts' }));
    // Clearing the filter brings the rows in; it is checked again further down.
    await userEvent.click(canvas.getByRole('button', { name: 'Clear all' }));
    const scrolledDown = async () => {
      scroller.scrollTop = 200;
      scrollAlong(scroller, 60);
      await expect(scroller.scrollTop).toBe(200);
      await expect(Math.abs(scroller.scrollLeft)).toBe(60);
    };
    const button = (name: string | RegExp) => canvas.getByRole('button', { name });
    const changes: [string, () => Promise<unknown>][] = [
      ['next page', () => userEvent.click(button(/^next/i))],
      ['sort', () => userEvent.click(button(/^host/i))],
      ['search', () => userEvent.type(canvas.getByRole('searchbox'), 'n')],
      [
        'page size',
        () =>
          userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Rows per page' }), '50'),
      ],
      ['show all', () => userEvent.click(button('Show all'))],
      [
        'filter',
        async () => {
          await userEvent.click(button('Filter Datacenter'));
          const options = await within(document.body).findAllByRole('checkbox');
          await userEvent.click(options[0]!);
        },
      ],
    ];
    for (const [name, change] of changes) {
      await scrolledDown();
      await change();
      await waitFor(() => expect(scroller.scrollTop, name).toBe(0));
      await expect(Math.abs(scroller.scrollLeft), `${name}, sideways`).toBe(60);
    }
    await userEvent.keyboard('{Escape}');
    await scrolledDown();
    await userEvent.click(button('Refresh'));
    await expect(scroller.scrollTop).toBe(200);
    await expect(Math.abs(scroller.scrollLeft)).toBe(60);
  },
};

const onPageChange = fn();

/** The host moves the page of a controlled, windowed table: the same, and the first rows are drawn. */
export const BackToTheFirstRowFromTheHostChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [page, setPage] = useState(1);
    return (
      <>
        <Button size="sm" onClick={() => setPage(2)}>
          Go to page 2
        </Button>
        <Hosts
          scrollToTopOnChange
          virtualize
          defaultPageSize={30}
          pageSizeOptions={undefined}
          page={page}
          onPageChange={onPageChange}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    const scroller = scrollerOf(canvas.getByRole('table', { name: 'Hosts' }));
    scroller.scrollTop = 600;
    await waitFor(() => expect(scroller.querySelector('tr[aria-rowindex="2"]')).toBeNull());
    await userEvent.click(canvas.getByRole('button', { name: 'Go to page 2' }));
    await waitFor(() => expect(scroller.scrollTop).toBe(0));
    await waitFor(() =>
      expect(scroller.querySelector('tr[aria-rowindex="2"]')).toHaveAttribute(
        'data-row-key',
        makeHosts(COUNT)[30]!.host
      )
    );
  },
};

/** Without the prop the table stays where it was scrolled to, as it always did. */
export const StaysInPlaceByDefaultChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Hosts />,
  play: async ({ canvas }) => {
    const scroller = scrollerOf(canvas.getByRole('table', { name: 'Hosts' }));
    scroller.scrollTop = 200;
    await userEvent.click(canvas.getByRole('button', { name: /^next/i }));
    await expect(await canvas.findByText('node-00026')).toBeInTheDocument();
    await expect(scroller.scrollTop).toBe(200);
  },
};

/** Going up the rows with Shift+Tab: the focused row is never under the header, however tall it is. */
export const FocusedRowIsClearOfTheHeaderChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Hosts
      onRowClick={() => {}}
      columns={patchColumns(columns, { host: { label: 'Host name as the inventory knows it' } })}
    />
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Hosts' });
    const scroller = scrollerOf(table);
    const head = table.querySelector('thead')!;
    const row = (n: number) => table.querySelectorAll<HTMLElement>('tbody tr')[n]!;
    const top = (element: Element) => element.getBoundingClientRect().top;
    row(12).focus();
    // The row above is at the top of the box, wholly under the header.
    scroller.scrollTop += top(row(11)) - top(scroller);
    await expect(top(row(11))).toBeLessThan(head.getBoundingClientRect().bottom - 10);
    for (let n = 11; n > 7; n--) {
      await userEvent.tab({ shift: true });
      await expect(row(n)).toHaveFocus();
      await expect(top(row(n)), `row ${n}`).toBeGreaterThanOrEqual(
        head.getBoundingClientRect().bottom - 1
      );
    }
  },
};

/**
 * The same for rows that are links: the focus shows on the whole row, which is higher than the link
 * and than the checkbox in it.
 */
export const LinkedRowIsClearOfTheHeaderChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Hosts
      rowHref={(r) => `#${r.host}`}
      selectable
      density="comfortable"
      columns={patchColumns(columns, {
        owner: {
          render: (r) => (
            <>
              {r.owner}
              <br />
              {r.rack}
              <br />
              {r.dc}
            </>
          ),
        },
      })}
    />
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Hosts' });
    const scroller = scrollerOf(table);
    const headBottom = () => table.querySelector('thead')!.getBoundingClientRect().bottom;
    const row = (n: number) => table.querySelectorAll<HTMLElement>('tbody tr')[n]!;
    row(8).querySelector<HTMLElement>('input')!.focus();
    scroller.scrollTop += row(7).getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    // Up through the link and the checkbox of each row.
    for (const n of [7, 7, 6, 6, 5, 5]) {
      await userEvent.tab({ shift: true });
      await expect(row(n)).toContainElement(document.activeElement as HTMLElement);
      await expect(row(n).getBoundingClientRect().top, `row ${n}`).toBeGreaterThanOrEqual(
        headBottom() - 1
      );
    }
  },
};
