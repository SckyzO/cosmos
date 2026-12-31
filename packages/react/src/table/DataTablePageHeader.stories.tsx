import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { directionBox, expectEdgeFade, mobileViewport, scrollAlong } from '../storybook-helpers';
import { SectionCard } from '../templates/SectionCard';
import { DataTable } from './DataTable';
import { hostColumns, makeHosts, patchColumns, withPins, type Host } from './storybook-fixtures';

// `stickyHeader="page"`: the table is as high as its rows, the page scrolls, and the header and the
// selection bar stay in view. The page is a box that scrolls here, as the content of a Shell does.
const meta = {
  title: 'Tables/DataTable page header',
  component: DataTable,
  parameters: { layout: 'padded' },
  // A feature, guide or provider page: not counted as a component (Welcome, README).
  tags: ['autodocs', 'not-a-component'],
  args: { rows: [], columns: [], rowKey: () => '' },
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const APP_BAR = 48;
const HOSTS = makeHosts(30);
const columns = patchColumns(hostColumns, {
  host: { searchValue: (r) => r.host },
  dc: { filterable: true, filterValue: (r) => r.dc },
});
const SELECTED = new Set(HOSTS.slice(10, 13).map((r) => r.host));

type HostsProps = Partial<ComponentProps<typeof DataTable<Host>>>;

/** A page with an app bar over its top, a table, and room to scroll past it. */
const Page = ({
  width,
  inside = (table) => table,
  ...props
}: HostsProps & { width?: number; inside?: (table: ReactNode) => ReactNode }) => (
  <div
    data-page
    className="h-112 overflow-y-auto rounded-lg border border-[var(--color-border)]"
    style={{ width }}
  >
    <div
      data-app-bar
      className="sticky top-0 z-10 flex items-center border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] px-4 text-sm font-medium text-[var(--color-text-base)]"
      style={{ height: APP_BAR }}
    >
      Inventory
    </div>
    <div className="p-4">
      {inside(
        <DataTable
          aria-label="Hosts"
          rows={HOSTS}
          columns={columns}
          rowKey={(r) => r.host}
          selectable
          defaultSearchValue=""
          defaultPageSize={25}
          stickyHeader="page"
          stickyOffset={APP_BAR}
          bulkActionItems={[{ key: 'drain', label: 'Drain', onClick: () => {} }]}
          {...props}
        />
      )}
      <div style={{ height: 600 }} />
    </div>
  </div>
);

/** One page per direction. `bothDirections` by hand: each table names its pager, so needs its own name. */
const Both = (props: HostsProps & { width: number }) =>
  (['ltr', 'rtl'] as const).map((dir) => (
    <div key={dir} dir={dir} data-direction={dir} className="mb-4">
      <Page aria-label={`Hosts ${dir}`} {...props} />
    </div>
  ));

const partsOf = (box: HTMLElement) => {
  // The first one: a row may hold another.
  const table = within(box).getAllByRole('table')[0]!;
  return {
    page: box.querySelector<HTMLElement>('[data-page]')!,
    table,
    head: table.querySelector<HTMLElement>(':scope > thead')!,
    body: table.querySelector<HTMLElement>(':scope > tbody')!,
    row: (n: number) => table.querySelectorAll<HTMLElement>(':scope > tbody > tr')[n]!,
    bar: () => box.querySelector<HTMLElement>('[data-selection-bar]')!,
  };
};
type Parts = ReturnType<typeof partsOf>;

const rect = (el: Element) => el.getBoundingClientRect();
/** Where the header and the bar stay: under the app bar. */
const lineOf = (page: HTMLElement) => rect(page).top + page.clientTop + APP_BAR;

const scrollTo = async ({ page }: Parts, target: Element) => {
  page.scrollTop += rect(target).top - rect(page).top - page.clientHeight / 2;
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
};

/** Both scrolled as far. Firefox stops at a fraction of a pixel at the end. */
const expectSamePlace = (a: Element, b: Element) =>
  expect(Math.abs(a.scrollLeft - b.scrollLeft), 'sideways').toBeLessThan(1);

/** Each header cell has the start edge and the width of its column. */
const expectAligned = async ({ head, row }: Parts, n: number, at: string) => {
  const cells = [...head.querySelectorAll('th')].map(rect);
  const under = [...row(n).children].map(rect);
  await expect(under.length, at).toBe(cells.length);
  cells.forEach((cell, i) => {
    expect(Math.abs(cell.left - under[i]!.left), `${at}, left of ${i}`).toBeLessThan(0.5);
    expect(Math.abs(cell.width - under[i]!.width), `${at}, width of ${i}`).toBeLessThan(0.5);
  });
};

/**
 * Scroll down: the header stays under the page's bar until the last row leaves. Select rows, and
 * the selection bar stays above it.
 */
export const StaysWithThePage: Story = {
  render: () => <Page defaultSelection={SELECTED} />,
};

/** The bar, then the header, then the rows; aligned, wherever the table is scrolled sideways. */
export const StaysWithThePageChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Both defaultSelection={SELECTED} width={560} />,
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const parts = partsOf(directionBox(canvasElement, dir));
      const { page, head, body, table, bar, row } = parts;
      await expect(body.scrollWidth - body.clientWidth).toBeGreaterThan(150);
      await scrollTo(parts, row(12));
      const line = lineOf(page);
      await expect(Math.abs(rect(bar()).top - line), `${dir} bar`).toBeLessThan(1);
      await expect(Math.abs(rect(head).top - rect(bar()).bottom), `${dir} head`).toBeLessThan(1);
      await expectAligned(parts, 12, `${dir} at rest`);
      scrollAlong(body, 120);
      await waitFor(() => expectSamePlace(head, body));
      await expect(Math.abs(body.scrollLeft)).toBe(120);
      await expectAligned(parts, 12, `${dir} scrolled`);
      // Nothing is drawn over the bar: its buttons can be reached.
      const clear = within(bar()).getByRole('button', { name: 'Clear' });
      const { left, top, width, height } = rect(clear);
      await expect(document.elementFromPoint(left + width / 2, top + height / 2)).toBe(clear);
      // The last row leaves, and all that stuck leaves with it; the pager is still there.
      page.scrollTop += rect(table).bottom - line;
      await waitFor(() => expect(rect(head).bottom).toBeLessThanOrEqual(line + 1));
      await expect(rect(bar()).bottom, `${dir} bar gone`).toBeLessThanOrEqual(line + 1);
      const pager = within(directionBox(canvasElement, dir)).getByRole('navigation');
      await expect(rect(pager).top).toBeGreaterThanOrEqual(line - 1);
      await userEvent.click(clear);
      await scrollTo(parts, row(12));
      await waitFor(() =>
        expect(Math.abs(rect(head).top - line), `${dir}, no selection`).toBeLessThan(1)
      );
    }
  },
};

/**
 * The header fades at its edges with the rows, and the ones that pass under it do not show through:
 * a sheet of the panel's colour is behind it, as high as it is.
 */
export const TheHeaderFadesWithTheRowsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Both width={560} />
      <div data-direction="pinned">
        <Page
          aria-label="Hosts pinned"
          width={560}
          columns={withPins(columns, { start: ['host'] })}
        />
      </div>
      <div data-direction="fits">
        <Page aria-label="Hosts that fit" columns={columns.slice(0, 2)} />
      </div>
      <div data-direction="scaled" style={{ transform: 'scale(0.8)' }}>
        <Page aria-label="Hosts on a scaled page" columns={columns.slice(0, 2)} />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const box = (name: string) =>
      canvasElement.querySelector<HTMLElement>(`[data-direction="${name}"]`)!;
    const maskOf = (el: Element) => getComputedStyle(el).maskImage;
    for (const name of ['ltr', 'rtl', 'pinned']) {
      const parts = partsOf(box(name));
      const { page, table, head, body, row } = parts;
      const atRest = rect(row(0)).top - rect(table).top;
      await expect(atRest, `${name}, the sheet takes no room`).toBeCloseTo(rect(head).height, 0);
      await scrollTo(parts, row(12));
      await expect(Math.abs(rect(head).top - lineOf(page)), name).toBeLessThan(1);
      await expectEdgeFade(head, { pinnedStart: name === 'pinned' });
      await expect(maskOf(head), name).toBe(maskOf(body));
      const sheet = getComputedStyle(table, '::before');
      const headStyle = getComputedStyle(head);
      await expect(sheet.position).toBe('sticky');
      await expect(sheet.top).toBe(headStyle.top);
      await expect(sheet.zIndex, 'over the rows').toBe(headStyle.zIndex);
      await expect(parseFloat(sheet.height)).toBeCloseTo(rect(head).height, 1);
      await expect(sheet.backgroundColor).toBe(
        getComputedStyle(table.closest('.rounded-2xl')!).backgroundColor
      );
    }
    await expect(maskOf(partsOf(box('fits')).head)).toBe('none');
    const scaled = partsOf(box('scaled'));
    await expect(
      parseFloat(getComputedStyle(scaled.table, '::before').height),
      'as high as the header is laid out'
    ).toBeCloseTo(parseFloat(getComputedStyle(scaled.head).height), 1);
  },
};

/** The header scrolls by itself (Tab to a control out of view, a wheel over it): the rows follow. */
export const RowsFollowTheHeaderChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Both width={420} columns={allSortable} />,
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const parts = partsOf(directionBox(canvasElement, dir));
      const { page, head, body, row } = parts;
      await scrollTo(parts, row(12));
      const { scrollTop } = page;
      const buttons = [...head.querySelectorAll<HTMLElement>('th button')];
      const last = buttons.at(-1)!;
      buttons.at(-2)!.focus();
      await userEvent.tab();
      await expect(last).toHaveFocus();
      await expect(Math.abs(head.scrollLeft), dir).toBeGreaterThan(100);
      await waitFor(() => expectSamePlace(head, body));
      await expectAligned(parts, 12, dir);
      await expect(page.scrollTop, 'the page did not move').toBe(scrollTop);
      // Several moves in a row end where the last one was, in both.
      for (const at of [90, 60, 30]) scrollAlong(head, at);
      await waitFor(() => expect(Math.abs(body.scrollLeft)).toBe(30));
      await expect(Math.abs(head.scrollLeft)).toBe(30);
    }
  },
};
const allSortable = columns.map((c) => ({ ...c, sortable: true }));

/** The rows are a stop of the keyboard while they scroll sideways, with the name of the table. */
export const TheRowsAreANamedStopChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Page
        width={420}
        aria-label="Wide"
        columns={columns.map((c) => ({ ...c, sortable: false }))}
      />
      <Page aria-label="Fits" columns={columns.slice(0, 2)} />
    </>
  ),
  play: async ({ canvas }) => {
    const wide = canvas.getByRole('table', { name: 'Wide' });
    const body = within(wide).getByRole('rowgroup', { name: 'Wide' });
    await expect(body).toHaveAttribute('tabindex', '0');
    await expect(within(wide).getAllByRole('columnheader')).toHaveLength(columns.length + 1);
    await expect(within(wide).getAllByRole('row')).toHaveLength(26);
    const fits = canvas.getByRole('table', { name: 'Fits' });
    await expect(fits.querySelector('tbody')).not.toHaveAttribute('tabindex');
    await expect(fits.querySelector('thead')).not.toHaveAttribute('tabindex');
  },
};

/** A height, from the class or from a parent, cuts no row. */
export const AHeightCutsNoRowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Page className="h-40 max-h-96" />
      <div className="flex h-60 flex-col">
        <DataTable
          aria-label="In a column"
          rows={HOSTS}
          columns={columns.slice(0, 2)}
          rowKey={(r) => r.host}
          stickyHeader="page"
          className="min-h-0 flex-1"
        />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    for (const table of canvas.getAllByRole('table')) {
      const root = table.parentElement!.parentElement!.parentElement!;
      const last = [...table.querySelectorAll('tbody > tr')].at(-1)!;
      await expect(rect(root).bottom).toBeGreaterThanOrEqual(rect(last).bottom);
      await expect(rect(root).height).toBeGreaterThan(1000);
    }
  },
};

/** `virtualize` needs the box: the option changes nothing there. */
export const IgnoredWithVirtualizeChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Page virtualize className="max-h-60" />,
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table');
    await expect(getComputedStyle(table).display).toBe('table');
    await expect(table.parentElement!.scrollHeight).toBeGreaterThan(
      table.parentElement!.clientHeight
    );
  },
};

/** Pinned columns stay at the edges of the header and of the rows, with the shadow of the edge. */
export const PinnedColumnsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Both
      width={560}
      columns={withPins(columns, { start: ['host'] })}
      renderRowAction={() => '…'}
    />
  ),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const parts = partsOf(directionBox(canvasElement, dir));
      const { head, body, row } = parts;
      const pinned = () => [head.querySelectorAll('th')[1]!, row(3).children[1]!];
      const before = pinned().map((c) => rect(c).left);
      const atRest = pinned().map((c) => getComputedStyle(c).boxShadow);
      scrollAlong(body, 120);
      await waitFor(() => expectSamePlace(head, body));
      pinned().forEach((c, i) =>
        expect(Math.abs(rect(c).left - before[i]!), `${dir} ${i}`).toBeLessThan(0.5)
      );
      await waitFor(() =>
        pinned().forEach((c, i) => expect(getComputedStyle(c).boxShadow).not.toBe(atRest[i]))
      );
    }
  },
};

/** The error and the empty state are centred on what shows of the table, in both directions. */
export const MessageStaysInViewChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Both width={420} rows={[]} emptyTitle="No hosts" />,
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const { body } = partsOf(box);
      for (const distance of [0, 100, body.scrollWidth - body.clientWidth]) {
        scrollAlong(body, distance);
        await waitFor(() => {
          const message = rect(within(box).getByText('No hosts'));
          const view = rect(body);
          const off = message.left + message.width / 2 - (view.left + view.width / 2);
          expect(Math.abs(off), `${dir} at ${distance}`).toBeLessThanOrEqual(1);
        });
      }
    }
  },
};

/** The detail of an open row is as wide as the rows, and a table in it is an ordinary one. */
export const ExpandedRowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Page
      width={560}
      defaultExpandedRows={new Set([HOSTS[2]!.host])}
      renderExpandedRow={() => (
        <DataTable
          aria-label="Neighbours"
          rows={HOSTS.slice(0, 2)}
          columns={columns.slice(0, 2)}
          rowKey={(r) => r.host}
        />
      )}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const detail = canvasElement.querySelector('[data-detail-row]')!;
    const row = detail.previousElementSibling!;
    await expect(Math.abs(rect(detail).width - rect(row).width)).toBeLessThan(0.5);
    await expect(detail).toHaveAttribute('role', 'row');
    const nested = canvas.getByRole('table', { name: 'Neighbours' });
    await expect(getComputedStyle(nested).display).toBe('table');
    await expect(getComputedStyle(nested.querySelector('tr')!).display).toBe('table-row');
    await expect(getComputedStyle(nested).minWidth).not.toBe(getComputedStyle(row).minWidth);
    await expectAligned(partsOf(canvasElement), 6, 'under the open row');
  },
};

/** A row reached with Shift+Tab stops under the header and the bar, never behind them. */
export const FocusedRowIsNotHiddenChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Page defaultSelection={SELECTED} rowHref={(r) => `#${r.host}`} />,
  play: async ({ canvasElement }) => {
    const parts = partsOf(canvasElement);
    const { page, head, row } = parts;
    row(14).querySelector<HTMLElement>('input')!.focus();
    page.scrollTop += rect(row(13)).top - rect(page).top;
    for (const n of [13, 13, 12, 12, 11, 11]) {
      await userEvent.tab({ shift: true });
      await expect(row(n)).toContainElement(document.activeElement as HTMLElement);
      await expect(rect(row(n)).top, `row ${n}`).toBeGreaterThanOrEqual(rect(head).bottom - 1);
    }
    // A host that scrolls to a row finds it there too.
    row(16).scrollIntoView({ block: 'start' });
    await expect(Math.abs(rect(row(16)).top - rect(head).bottom)).toBeLessThanOrEqual(1);
  },
};

/**
 * `scrollToTopOnChange` takes the page back to the top of the table, under the app bar, when that has
 * left the view. New rows alone, and a change made with the top in view, move nothing.
 */
export const BackToTheTopOfTheTableChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [rows, setRows] = useState(HOSTS);
    const [search, setSearch] = useState('');
    return (
      <>
        <Button size="sm" onClick={() => setRows(makeHosts(30))}>
          Refresh
        </Button>
        <Button size="sm" onClick={() => setSearch((s) => (s ? '' : 'node'))}>
          Search
        </Button>
        <Page
          rows={rows}
          searchValue={search}
          onSearchChange={setSearch}
          scrollToTopOnChange
          selectable={false}
        />
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const parts = partsOf(canvasElement);
    const { page, table } = parts;
    const root = table.parentElement!.parentElement!.parentElement!;
    const button = (name: string | RegExp) => canvas.getByRole('button', { name });
    // As a reader does: on a control they see.
    const clickInView = (name: string | RegExp) => {
      button(name).scrollIntoView({ block: 'center' });
      return userEvent.click(button(name));
    };
    const changes: [string, () => Promise<unknown>][] = [
      ['next page', () => clickInView(/^next/i)],
      ['sort', () => userEvent.click(button(/^host/i))],
      ['search', () => userEvent.click(button('Search'))],
      ['show all', () => clickInView('Show all')],
    ];
    for (const [name, change] of changes) {
      page.scrollTop = 300;
      await change();
      await waitFor(() =>
        expect(Math.abs(rect(root).top - lineOf(page)), name).toBeLessThanOrEqual(1)
      );
    }
    page.scrollTop = 300;
    await userEvent.click(button('Refresh'));
    await expect(page.scrollTop).toBe(300);
    page.scrollTop = 4;
    await userEvent.click(button('Search'));
    await expect(page.scrollTop, 'the top is in view').toBe(4);
  },
};

const LONG = 'a_name_with_no_place_to_break_'.repeat(8);
const lastWith = (patch: object) => columns.map((c, i) => (i === 9 ? { ...c, ...patch } : c));

/**
 * Something wider than its column, in a row or in the header: both scroll as far, and the columns
 * stay under their headers. The rows are a stop of the keyboard even if the header alone fits.
 */
export const AWideCellScrollsBothChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Both width={560} columns={lastWith({ render: () => <span>{LONG}</span> })} />
      <div data-direction="header">
        <Page
          aria-label="Header"
          width={560}
          columns={lastWith({ label: <span className="whitespace-nowrap">{LONG}</span> })}
        />
      </div>
      <div data-direction="fits">
        <Page
          aria-label="Fits"
          columns={columns.slice(0, 2).map((c) => ({ ...c, render: () => LONG.repeat(3) }))}
        />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const boxes = [...canvasElement.querySelectorAll<HTMLElement>('[data-direction]')];
    for (const box of boxes) {
      const at = box.dataset.direction!;
      const parts = partsOf(box);
      const { head, body } = parts;
      const widest = head.scrollWidth > body.scrollWidth ? head : body;
      const other = widest === head ? body : head;
      await expect(widest.scrollWidth, at).toBeGreaterThan(other.scrollWidth + 50);
      const end = widest.scrollWidth - widest.clientWidth;
      scrollAlong(widest, end);
      await waitFor(() => expectSamePlace(other, widest));
      await expect(Math.abs(Math.abs(widest.scrollLeft) - end), at).toBeLessThan(1);
      await expectAligned(parts, 3, at);
      await expect(body, at).toHaveAttribute('tabindex', '0');
      scrollAlong(other, 40);
      await waitFor(() => expectSamePlace(other, widest));
      await expectAligned(parts, 3, `${at}, back`);
    }
  },
};

const longOn = (hosts: string[]) => [
  { ...columns[0]!, render: (r: Host) => (hosts.includes(r.host) ? LONG.repeat(3) : r.host) },
  columns[1]!,
];

/** Pages with and without a cell too wide: the scroll, the stop and the fade are those of each. */
export const EachPageScrollsAsFarAsItsRowsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Page columns={longOn([HOSTS[0]!.host, HOSTS[25]!.host])} defaultPageSize={10} />,
  play: async ({ canvas, canvasElement }) => {
    const { head, body } = partsOf(canvasElement);
    const next = () => userEvent.click(canvas.getByRole('button', { name: /^next/i }));
    await expect(body).toHaveAttribute('tabindex', '0');
    scrollAlong(body, body.scrollWidth);
    await waitFor(() => expectSamePlace(head, body));
    await expect(Math.abs(head.scrollLeft)).toBeGreaterThan(100);
    await next();
    await waitFor(() => expect(head.scrollWidth).toBe(head.clientWidth));
    await expect(body.scrollWidth).toBe(body.clientWidth);
    await waitFor(() => expect(body).not.toHaveAttribute('tabindex'));
    await expect(getComputedStyle(body).maskImage).toBe('none');
    await next();
    await waitFor(() => expect(body).toHaveAttribute('tabindex', '0'));
    await expect(getComputedStyle(body).maskImage).not.toBe('none');
  },
};

/** The same rows, with a cell that gets too wide and is not any more, as a column shown and hidden. */
export const ACellThatChangesIsMeasuredChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [long, setLong] = useState(false);
    return (
      <>
        <Button size="sm" onClick={() => setLong(!long)}>
          Change
        </Button>
        <Page columns={longOn(long ? [HOSTS[0]!.host] : [])} />
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const { head, body } = partsOf(canvasElement);
    const change = () => userEvent.click(canvas.getByRole('button', { name: 'Change' }));
    await expect(body).not.toHaveAttribute('tabindex');
    await change();
    await waitFor(() => expect(body).toHaveAttribute('tabindex', '0'));
    scrollAlong(body, body.scrollWidth);
    await waitFor(() => expectSamePlace(head, body));
    await expect(Math.abs(head.scrollLeft)).toBeGreaterThan(100);
    await change();
    await waitFor(() => expect(head.scrollWidth).toBe(head.clientWidth));
    await waitFor(() => expect(body).not.toHaveAttribute('tabindex'));
  },
};

/** New rows that keep the wide one leave the reader where they were, at the end. */
export const NewRowsKeepThePlaceChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [count, setCount] = useState(5);
    return (
      <>
        <Button size="sm" onClick={() => setCount(8)}>
          More rows
        </Button>
        <Page columns={longOn([HOSTS[0]!.host])} rows={HOSTS.slice(0, count)} />
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const { head, body } = partsOf(canvasElement);
    scrollAlong(body, body.scrollWidth);
    await waitFor(() => expectSamePlace(head, body));
    const at = body.scrollLeft;
    await userEvent.click(canvas.getByRole('button', { name: 'More rows' }));
    await waitFor(() => expect(body.children).toHaveLength(8));
    await new Promise((done) => setTimeout(done, 100));
    await expect(body.scrollLeft).toBe(at);
    expectSamePlace(head, body);
  },
};

/** Widths in any unit: a column is as wide in the header as in the rows, and as in the box. */
export const ColumnWidthUnitsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const widths = ['12em', '20ch', '10rem', '15%', 'calc(4em + 20px)', undefined];
    const sized = columns.slice(0, 6).map((c, i) => ({ ...c, width: widths[i] }));
    return (
      <>
        <Page aria-label="Page" columns={sized} />
        <Page aria-label="Box" columns={sized} stickyHeader="box" />
        <Page aria-label="Loading" columns={sized} rows={[]} loading />
      </>
    );
  },
  play: async ({ canvas }) => {
    const cellsOf = (name: string, row: string) =>
      [...canvas.getByRole('table', { name }).querySelector(row)!.children].map(
        (c) => rect(c).width
      );
    const expected = cellsOf('Box', 'thead tr');
    for (const name of ['Page', 'Loading']) {
      for (const row of ['thead tr', 'tbody tr']) {
        cellsOf(name, row).forEach((width, i) =>
          expect(Math.abs(width - expected[i]!), `${name}, ${row}, ${i}`).toBeLessThan(1)
        );
      }
    }
  },
};

/** A reload keeps the focus and the place of the reader who scrolls the rows sideways. */
export const ReloadKeepsTheReaderChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [loading, setLoading] = useState(false);
    return (
      <>
        <Button size="sm" onClick={() => setLoading(!loading)}>
          Reload
        </Button>
        <Page width={560} loading={loading} />
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const { body, row } = partsOf(canvasElement);
    body.focus();
    scrollAlong(body, 80);
    // A click with no pointer, which leaves the focus where it is.
    canvas.getByRole('button', { name: 'Reload' }).click();
    await waitFor(() => expect(row(3)).toHaveAttribute('inert'));
    await expect(body).toHaveFocus();
    await expect(body).not.toHaveAttribute('inert');
    await expect(Math.abs(body.scrollLeft)).toBe(80);
  },
};

/** On a phone, a card reached with Shift+Tab stops under the selection bar. */
export const FocusedCardIsNotHiddenChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <Page mobileLayout="cards" defaultSelection={SELECTED} rowHref={(r) => `#${r.host}`} />
  ),
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector<HTMLElement>('[data-selection-bar]')!;
    const cards = [...canvasElement.querySelectorAll<HTMLElement>('li[data-row-key]')];
    const page = canvasElement.querySelector<HTMLElement>('[data-page]')!;
    cards[8]!.querySelector<HTMLElement>('input')!.focus();
    for (const n of [7, 7, 6, 6, 5, 5]) {
      // The first line of the card above is behind the bar.
      page.scrollTop += rect(cards[n]!).top - rect(page).top - APP_BAR;
      await userEvent.tab({ shift: true });
      const focused = document.activeElement!;
      await expect(cards[n]).toContainElement(focused as HTMLElement);
      await expect(rect(focused).top, `card ${n}`).toBeGreaterThanOrEqual(rect(bar).bottom - 1);
    }
  },
};

/** Changed with the width of the window, the option keeps what the table holds. */
export const TheOptionCanChangeChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [page, setPage] = useState(false);
    return (
      <>
        <Button size="sm" onClick={() => setPage(!page)}>
          Switch
        </Button>
        <Page width={560} stickyHeader={page ? 'page' : 'box'} />
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const parts = partsOf(canvasElement);
    await userEvent.type(canvas.getByRole('searchbox'), 'node');
    const search = canvas.getByRole('searchbox');
    const root = parts.table.parentElement!.parentElement!.parentElement!;
    const { height } = rect(root);
    await userEvent.click(canvas.getByRole('button', { name: 'Switch' }));
    await expect(canvas.getByRole('searchbox')).toBe(search);
    await expect(search).toHaveValue('node');
    await scrollTo(parts, parts.row(12));
    await expect(Math.abs(rect(parts.head).top - lineOf(parts.page))).toBeLessThan(1);
    scrollAlong(parts.body, 80);
    await waitFor(() => expectSamePlace(parts.head, parts.body));
    // The rows and the pager take the room they did.
    await expect(Math.abs(rect(root).height - height)).toBeLessThan(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Switch' }));
    await expect(getComputedStyle(parts.head).display).toBe('table-header-group');
    await expect(parts.table.parentElement!).toHaveAttribute('tabindex', '0');
  },
};

/** Cards have no header: the bar stays alone. */
export const CardsKeepTheBarChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => <Page mobileLayout="cards" defaultSelection={SELECTED} />,
  play: async ({ canvasElement }) => {
    const page = canvasElement.querySelector<HTMLElement>('[data-page]')!;
    const bar = canvasElement.querySelector<HTMLElement>('[data-selection-bar]')!;
    page.scrollTop = 900;
    await waitFor(() => expect(Math.abs(rect(bar).top - lineOf(page))).toBeLessThan(1));
    await expect(canvasElement.querySelector('thead')!.getClientRects()).toHaveLength(0);
  },
};

const CARDS: Record<string, (table: ReactNode) => ReactNode> = {
  'flush card': (table) => (
    <SectionCard title="Flush card" flush>
      {table}
    </SectionCard>
  ),
  'halo card': (table) => (
    <SectionCard title="Halo card" flush halo accent="brand" footer="30 hosts">
      {table}
    </SectionCard>
  ),
  'folding card': (table) => (
    <SectionCard title="Folding card" flush collapsible>
      {table}
    </SectionCard>
  ),
  card: (table) => <Card padding="none">{table}</Card>,
};

/** In a card, the header stays with the page too: the card cuts at its corners and scrolls nothing. */
export const StaysInACardChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      {Object.entries(CARDS).map(([name, inside]) => (
        <div key={name} data-card={name} className="mb-4">
          <Page aria-label={`Hosts, ${name}`} inside={inside} defaultSelection={SELECTED} />
        </div>
      ))}
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const check = async (name: string) => {
      const parts = partsOf(canvasElement.querySelector<HTMLElement>(`[data-card="${name}"]`)!);
      await scrollTo(parts, parts.row(12));
      const bar = rect(parts.bar());
      await expect(Math.abs(bar.top - lineOf(parts.page)), `${name}, bar`).toBeLessThan(1);
      await expect(Math.abs(rect(parts.head).top - bar.bottom), `${name}, header`).toBeLessThan(2);
    };
    for (const name of Object.keys(CARDS)) await check(name);
    // Folded and unfolded again.
    const toggle = canvas.getByRole('button', { name: /Folding card/ });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    await check('folding card');
  },
};
