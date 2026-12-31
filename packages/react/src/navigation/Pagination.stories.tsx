import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Pagination, type PaginationProps } from './Pagination';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectReadsLeftToRight,
  mobileViewport,
  startOffset,
} from '../storybook-helpers';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { page: 1, totalPages: 10, onPageChange: fn() },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { page: 5, totalPages: 10 },
};

export const FewPages: Story = {
  args: { page: 2, totalPages: 4 },
};

export const ManyPages: Story = {
  args: { page: 25, totalPages: 50 },
};

export const FirstPage: Story = {
  args: { page: 1, totalPages: 50 },
};

export const LastPage: Story = {
  args: { page: 50, totalPages: 50 },
};

export const WithInfo: Story = {
  args: {
    page: 2,
    totalPages: 9,
    showInfo: true,
    pageSize: 10,
    total: 87,
  },
};

export const Compact: Story = {
  args: { page: 7, totalPages: 25, variant: 'compact' },
};

export const SizeMd: Story = {
  args: { page: 5, totalPages: 10, size: 'md' },
};

export const SinglePage: Story = {
  args: { page: 1, totalPages: 1 },
};

export const Controlled: Story = {
  render: () => {
    const [page, setPage] = useState(1);
    const total = 245;
    const pageSize = 10;
    const totalPages = Math.ceil(total / pageSize);
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/40">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Currently viewing items <span className="font-mono">{(page - 1) * pageSize + 1}</span>–
            <span className="font-mono">{Math.min(page * pageSize, total)}</span> of{' '}
            <span className="font-mono">{total}</span>.
          </p>
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          showInfo
          pageSize={pageSize}
          total={total}
        />
      </div>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const ClickPageFiresChange: Story = {
  tags: ['!dev'],
  args: { page: 5, totalPages: 10, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Page 6' }));
    await expect(args.onPageChange).toHaveBeenCalledWith(6);
  },
};

export const PrevDisabledOnFirstPage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 1, totalPages: 10, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    const prev = canvas.getByRole('button', { name: /previous/i });
    await expect(prev).toBeDisabled();
    await userEvent.click(prev).catch(() => undefined);
    await expect(args.onPageChange).not.toHaveBeenCalled();
  },
};

export const NextDisabledOnLastPage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 10, totalPages: 10, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    const next = canvas.getByRole('button', { name: /next/i });
    await expect(next).toBeDisabled();
    await userEvent.click(next).catch(() => undefined);
    await expect(args.onPageChange).not.toHaveBeenCalled();
  },
};

export const PrevAdvancesPage: Story = {
  tags: ['!dev'],
  args: { page: 5, totalPages: 10, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /previous/i }));
    await expect(args.onPageChange).toHaveBeenCalledWith(4);
  },
};

export const NextAdvancesPage: Story = {
  tags: ['!dev'],
  args: { page: 5, totalPages: 10, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /next/i }));
    await expect(args.onPageChange).toHaveBeenCalledWith(6);
  },
};

export const ActivePageHasAriaCurrent: Story = {
  tags: ['!dev'],
  args: { page: 3, totalPages: 10 },
  play: async ({ canvas }) => {
    const active = canvas.getByRole('button', { name: 'Page 3' });
    await expect(active).toHaveAttribute('aria-current', 'page');
  },
};

// ── Controlled or not (#151) ─────────────────────────────────────────────────
// Only `undefined` means uncontrolled. The uncontrolled instance starts from its
// default and moves on its own; the controlled one, held at a fixed value, reports
// the change and keeps showing the value it is given.

export const UncontrolledFromDefaultPage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: undefined, defaultPage: 3, totalPages: 10, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Page 3' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(4);
    await expect(canvas.getByRole('button', { name: 'Page 4' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  },
};

export const ControlledPageOnlyReports: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 5, defaultPage: 2, totalPages: 10, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(6);
    await expect(canvas.getByRole('button', { name: 'Page 5' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  },
};

// ── Active page is visible (#290) ────────────────────────────────────────────
// The active page used to carry both its own and the neutral classes, and the
// neutral ones won: a white digit on a white button. The test compares computed
// colors, which is what the eye sees.

export const ActivePageDiffersFromInactive: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 3, totalPages: 10 },
  play: async ({ canvas }) => {
    const active = getComputedStyle(canvas.getByRole('button', { name: 'Page 3' }));
    const inactive = getComputedStyle(canvas.getByRole('button', { name: 'Page 4' }));
    await expect(active.backgroundColor).not.toBe(inactive.backgroundColor);
    await expect(active.borderTopColor).not.toBe(inactive.borderTopColor);
    await expect(active.color).not.toBe(active.backgroundColor);
  },
};

// ── Narrow screens (#291) ────────────────────────────────────────────────────

const mobile: Story = {
  globals: mobileViewport,
  args: { page: 2, totalPages: 9, showInfo: true, pageSize: 10, total: 87 },
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Pagination' });
    expectNoHorizontalOverflow(nav);
    // The numbered buttons give way to "Page 2 / 9" between Previous and Next...
    await expect(canvas.queryByRole('button', { name: 'Page 3' })).toBeNull();
    await expect(canvas.getByText(/^Page/)).toHaveTextContent('Page 2 / 9');
    await expect(canvas.getByRole('button', { name: 'Previous page' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Next page' })).toBeVisible();
    // ...and the info sits on a row of its own, above the controls.
    const info = canvas.getByText(/^Showing/);
    await expect(info.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      canvas.getByRole('button', { name: 'Next page' }).getBoundingClientRect().top
    );
  },
};

export const ShowAll: Story = {
  render: (args) => {
    const [showAll, setShowAll] = useState(false);
    return (
      <Pagination
        {...args}
        showAll={showAll}
        onShowAllChange={setShowAll}
        showInfo
        pageSize={10}
        total={87}
      />
    );
  },
  args: { page: 2, totalPages: 9 },
};

export const ShowAllChecks: Story = {
  ...ShowAll,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
    await expect(canvas.getByText(/^Showing all/)).toHaveTextContent('Showing all 87 results');
    await expect(canvas.queryByRole('button', { name: 'Next page' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Show paginated' }));
    await expect(canvas.getByRole('button', { name: 'Next page' })).toBeVisible();
  },
};

// ── First and last page (#303) ───────────────────────────────────────────────

export const WithEdges: Story = {
  args: { page: 25, totalPages: 50, showEdges: true },
};

export const CompactWithEdges: Story = {
  args: { page: 7, totalPages: 25, variant: 'compact', showEdges: true },
};

export const EdgesJumpToFirstAndLast: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: undefined, defaultPage: 25, totalPages: 50, showEdges: true, onPageChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Last page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(50);
    await expect(canvas.getByRole('button', { name: 'Page 50' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    // On the last page, Last and Next have nowhere to go.
    await expect(canvas.getByRole('button', { name: 'Last page' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Next page' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'First page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(1);
    await expect(canvas.getByRole('button', { name: 'First page' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  },
};

export const NoEdgesByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 5, totalPages: 10 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'First page' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Last page' })).toBeNull();
  },
};

/** Below `sm` the edges stay with Previous and Next, around "Page 2 / 9". */
const mobileWithEdges: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  args: { page: 2, totalPages: 9, showEdges: true, showInfo: true, pageSize: 10, total: 87 },
};

export const MobileWithEdgesChecks: Story = {
  ...mobileWithEdges,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow(canvas.getByRole('navigation', { name: 'Pagination' }));
    await expect(canvas.getByRole('button', { name: 'First page' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Last page' })).toBeVisible();
    await expect(canvas.getByText(/^Page/)).toHaveTextContent('Page 2 / 9');
  },
};

// ── Previous and Next as text (#411) ─────────────────────────────────────────
// `prevNextLabel="text"` adds the word beside the chevron. The accessible names stay
// "Previous page" and "Next page": they contain the visible word (WCAG 2.5.3).

/** The box of the word inside a Previous or Next button: its text node, not the chevron. */
const wordRect = (button: HTMLElement) => {
  const text = [...button.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
  const range = document.createRange();
  range.selectNodeContents(text!);
  return range.getBoundingClientRect();
};

const expectWordsAndChevrons = async (
  canvas: Parameters<NonNullable<Story['play']>>[0]['canvas']
) => {
  const prev = canvas.getByRole('button', { name: 'Previous page' });
  const next = canvas.getByRole('button', { name: 'Next page' });
  // The word is visible, and it is added to the chevron, not put in its place.
  await expect(prev).toHaveTextContent('Previous');
  await expect(next).toHaveTextContent('Next');
  await expect(prev).toBeVisible();
  await expect(next).toBeVisible();
  const prevIcon = prev.querySelector('svg')!.getBoundingClientRect();
  const nextIcon = next.querySelector('svg')!.getBoundingClientRect();
  // "‹ Previous" and "Next ›": the chevron is on the outer side of the word.
  // "Outer" and "before" follow the reading direction: right to left the order is mirrored.
  const rtl = getComputedStyle(prev).direction === 'rtl';
  const before = (a: DOMRect, b: DOMRect) => (rtl ? a.left >= b.right : a.right <= b.left);
  await expect(before(prevIcon, wordRect(prev))).toBe(true);
  await expect(before(wordRect(next), nextIcon)).toBe(true);
  // The accessible name is unchanged, and it contains the visible word.
  await expect(prev).toHaveAttribute('aria-label', 'Previous page');
  await expect(next).toHaveAttribute('aria-label', 'Next page');
  await expect(prev.getAttribute('aria-label')).toContain(prev.textContent);
  await expect(next.getAttribute('aria-label')).toContain(next.textContent);
};

export const TextLabels: Story = {
  args: { page: 5, totalPages: 10, prevNextLabel: 'text' },
};

export const TextLabelsChecks: Story = {
  ...TextLabels,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expectWordsAndChevrons(canvas);
  },
};

export const TextLabelsSizeMd: Story = {
  args: { page: 5, totalPages: 10, prevNextLabel: 'text', size: 'md' },
};

export const TextLabelsSizeMdChecks: Story = {
  ...TextLabelsSizeMd,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expectWordsAndChevrons(canvas);
    // Same height as the page buttons, whatever the size: the word does not grow the button.
    await expect(canvas.getByRole('button', { name: 'Previous page' }).offsetHeight).toBe(
      canvas.getByRole('button', { name: 'Page 5' }).offsetHeight
    );
  },
};

export const TextLabelsCompact: Story = {
  args: { page: 7, totalPages: 25, variant: 'compact', prevNextLabel: 'text' },
};

export const TextLabelsWithInfo: Story = {
  args: {
    page: 2,
    totalPages: 9,
    showInfo: true,
    pageSize: 10,
    total: 87,
    prevNextLabel: 'text',
  },
};

/** The words stay below `sm`: "Previous · Page 5 / 10 · Next" fits on one row. */
const mobileTextLabels: Story = {
  globals: mobileViewport,
  args: {
    page: 5,
    totalPages: 10,
    showInfo: true,
    pageSize: 10,
    total: 100,
    prevNextLabel: 'text',
  },
};

export const MobileTextLabelsChecks: Story = {
  ...mobileTextLabels,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow(canvas.getByRole('navigation', { name: 'Pagination' }));
    await expectWordsAndChevrons(canvas);
    await expect(canvas.queryByRole('button', { name: 'Page 6' })).toBeNull();
    await expect(canvas.getByText(/^Page/)).toHaveTextContent('Page 5 / 10');
    // Previous, "Page 5 / 10" and Next share a row.
    const prev = canvas.getByRole('button', { name: 'Previous page' }).getBoundingClientRect();
    const next = canvas.getByRole('button', { name: 'Next page' }).getBoundingClientRect();
    await expect(Math.abs(prev.top - next.top)).toBeLessThan(1);
  },
};

/** The widest case below `sm`: the edges keep their icons around the two words. */
export const MobileTextLabelsWithEdges: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  args: { page: 5, totalPages: 10, showEdges: true, prevNextLabel: 'text' },
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow(canvas.getByRole('navigation', { name: 'Pagination' }));
    await expectWordsAndChevrons(canvas);
    await expect(canvas.getByRole('button', { name: 'First page' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Last page' })).toBeVisible();
  },
};

export const IconLabelsByDefault: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 5, totalPages: 10 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Previous page' })).toHaveTextContent('');
    await expect(canvas.getByRole('button', { name: 'Next page' })).toHaveTextContent('');
  },
};

export const TextLabelsLeaveEdgesAlone: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 25, totalPages: 50, showEdges: true, prevNextLabel: 'text' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'First page' })).toHaveTextContent('');
    await expect(canvas.getByRole('button', { name: 'Last page' })).toHaveTextContent('');
    await expectWordsAndChevrons(canvas);
  },
};

export const TextPrevDisabledOnFirstPage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 1, totalPages: 10, prevNextLabel: 'text', onPageChange: fn() },
  play: async ({ args, canvas }) => {
    const prev = canvas.getByRole('button', { name: 'Previous page' });
    await expect(prev).toBeDisabled();
    // Same disabled state as the page buttons: dimmed to 40%, not clickable.
    await expect(getComputedStyle(prev).opacity).toBe('0.4');
    await expect(canvas.getByRole('button', { name: 'Next page' })).toBeEnabled();
    await userEvent.click(prev).catch(() => undefined);
    await expect(args.onPageChange).not.toHaveBeenCalled();
  },
};

export const TextNextDisabledOnLastPage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 10, totalPages: 10, prevNextLabel: 'text', onPageChange: fn() },
  play: async ({ args, canvas }) => {
    const next = canvas.getByRole('button', { name: 'Next page' });
    await expect(next).toBeDisabled();
    await expect(getComputedStyle(next).opacity).toBe('0.4');
    await expect(canvas.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    await userEvent.click(next).catch(() => undefined);
    await expect(args.onPageChange).not.toHaveBeenCalled();
  },
};

export const TextLabelsGoToNeighbourPage: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 5, totalPages: 10, prevNextLabel: 'text', onPageChange: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Previous page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(4);
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(6);
  },
};

/** A page button follows the density in height, and its minimum width follows with it: square. */
export const PageButtonsStaySquareInEachDensity: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 2, totalPages: 3 },
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(['compact', 'default', 'comfortable'] as const).map((density) => (
        <div key={density} data-density={density} className="flex flex-col gap-2">
          <Pagination {...args} aria-label={`${density} sm`} />
          <Pagination {...args} size="md" aria-label={`${density} md`} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = new Set<number>();
    for (const nav of canvas.getAllByRole('navigation')) {
      const { width, height } = within(nav)
        .getByRole('button', { name: 'Page 1' })
        .getBoundingClientRect();
      await expect(width, nav.getAttribute('aria-label') ?? '').toBe(height);
      heights.add(height);
    }
    // Six paginations, two sizes in three densities: the heights do move.
    await expect(heights.size).toBeGreaterThan(2);
  },
};

// ── A narrow box of a wide window (#876) ─────────────────────────────────────
// The layout follows the room the pager has, not the window's width. Each box below is a drawer or
// a side card in a window wide enough for the full row.

/** 7,680 rows in a drawer: the most a pager carries, in the least room. */
const crowded = {
  page: 1,
  totalPages: 768,
  showInfo: true,
  pageSize: 10,
  total: 7680,
  onShowAllChange: fn(),
} satisfies Partial<PaginationProps>;

const rowsPerPage = (
  <label className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
    Rows per page
    <select className="h-ctrl-32 rounded-md border border-gray-200 bg-transparent px-2 dark:border-gray-700">
      <option>10</option>
    </select>
  </label>
);

const boxed = (width: number, props: PaginationProps) => (
  <div style={{ width }}>
    <Pagination {...props} aria-label={`${props['aria-label'] ?? 'Pagination'} ${width}`} />
  </div>
);

/** Nothing the pager draws leaves its box, on either side. */
const expectInside = (nav: HTMLElement) => {
  const box = nav.getBoundingClientRect();
  for (const element of nav.querySelectorAll('span, button, select')) {
    const { left, right, width } = element.getBoundingClientRect();
    if (width === 0) continue;
    const name = `${nav.getAttribute('aria-label')}: ${element.textContent}`;
    expect(left, name).toBeGreaterThanOrEqual(box.left - 0.5);
    expect(right, name).toBeLessThanOrEqual(box.right + 0.5);
  }
};

const isShort = (nav: HTMLElement) =>
  within(nav).queryByRole('button', { name: 'Page 1' }) === null;

const middle = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return (top + bottom) / 2;
};

export const NarrowContainer: Story = {
  args: crowded,
  render: (args) => (
    <div className="space-y-6">
      {[720, 416, 280].map((width) => (
        <div
          key={width}
          style={{ maxWidth: width }}
          className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
        >
          <Pagination {...args} aria-label={`Pagination ${width}`} />
        </div>
      ))}
    </div>
  ),
};

export const NarrowContainerStaysInside: Story = {
  tags: ['!dev', '!autodocs'],
  args: crowded,
  render: (args) =>
    bothDirections(() => (
      <div className="space-y-4">
        {[720, 448, 416, 320, 240].map((width) => (
          <div key={width} className="space-y-4">
            {boxed(width, { ...args, 'aria-label': 'Crowded' })}
            {boxed(width, { ...args, page: 384, 'aria-label': 'Middle' })}
            {boxed(width, { ...args, page: 768, showEdges: true, 'aria-label': 'Edges' })}
            {boxed(width, { ...args, prevNextLabel: 'text', size: 'md', 'aria-label': 'Words' })}
            {boxed(width, { ...args, controls: rowsPerPage, 'aria-label': 'Controls' })}
            {boxed(width, { ...args, showInfo: false, 'aria-label': 'No info' })}
            {boxed(width, { ...args, variant: 'compact', 'aria-label': 'Compact' })}
            {boxed(width, { ...args, showAll: true, 'aria-label': 'Show all' })}
          </div>
        ))}
      </div>
    )),
  // The two directions repeat each landmark's name: the boxes are here to be measured.
  parameters: { a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } } },
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = within(directionBox(canvasElement, dir));
      box.getAllByRole('navigation').forEach(expectInside);
      const nav = (name: string) => box.getByRole('navigation', { name });
      // The numbers stay while their own row fits, and "Page 1 / 768" replaces them below that.
      expect(isShort(nav('Crowded 416')), dir).toBe(false);
      expect(isShort(nav('Crowded 320')), dir).toBe(true);
      expect(within(nav('Crowded 320')).getByText(/^Page/)).toHaveTextContent('Page 1 / 768');
      // Previous, the pages and Next always share a line there.
      for (const name of ['Crowded 416', 'Crowded 320', 'Crowded 240']) {
        const buttons = within(nav(name));
        expect(
          Math.abs(
            middle(buttons.getByRole('button', { name: 'Previous page' })) -
              middle(buttons.getByRole('button', { name: 'Next page' }))
          ),
          name
        ).toBeLessThan(1);
      }
    }
  },
};

/** Where the whole line fits it stays one line, in a box narrower than `sm` too. */
export const FullRowWhereItFits: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 2, totalPages: 9, showInfo: true, pageSize: 10, total: 87 },
  render: (args) => (
    <>
      {boxed(900, args)}
      {boxed(560, args)}
    </>
  ),
  play: ({ canvas }) => {
    for (const nav of canvas.getAllByRole('navigation')) {
      expect(isShort(nav)).toBe(false);
      const info = within(nav).getByText(/^Showing/);
      const next = within(nav).getByRole('button', { name: 'Next page' });
      expect(Math.abs(middle(info) - middle(next))).toBeLessThan(1);
      expect(startOffset(info, nav)).toBeCloseTo(0, 1);
      expect(endOffset(next, nav)).toBeCloseTo(0, 1);
    }
  },
};

/** The box is resized under it: the layout follows, both ways, also when the box fits its content. */
export const FollowsItsBox: Story = {
  tags: ['!dev', '!autodocs'],
  args: crowded,
  render: (args) => (
    <div data-testid="box" style={{ width: 900 }}>
      <Pagination {...args} />
      <div className="mt-4 flex">
        <Pagination page={1} totalPages={768} aria-label="In a flex row" />
      </div>
      <div className="mt-4 flex justify-end">
        <div>
          <Pagination {...args} aria-label="In a box that fits its content" />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    const navs = canvas.getAllByRole('navigation');
    for (const [width, short] of [
      [300, true],
      [900, false],
      [300, true],
    ] as const) {
      box.style.width = `${width}px`;
      await waitFor(() => {
        for (const nav of navs) {
          expect(isShort(nav), `${width}`).toBe(short);
          expectInside(nav);
        }
      });
    }
  },
};

/** A box that only gets taller, as around a list that grows, is not measured again. */
export const MeasuresOnlyWidths: Story = {
  tags: ['!dev', '!autodocs'],
  args: crowded,
  render: (args) => (
    <div data-testid="box" style={{ width: 600, height: 100 }}>
      <Pagination {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    const settle = () => new Promise((resolve) => setTimeout(resolve, 200));
    await settle();
    // A measure takes the nav's attributes off and puts them back.
    let seen = 0;
    const measures = new MutationObserver((records) => (seen += records.length));
    measures.observe(canvas.getByRole('navigation'), { attributes: true });
    box.style.height = '300px';
    await settle();
    await expect(seen).toBe(0);
    box.style.width = '500px';
    await waitFor(() => expect(seen).toBeGreaterThan(0));
    measures.disconnect();
  },
};

/** Stretched by a taller neighbour, the info and the controls stay together. */
export const StackedStaysTogether: Story = {
  tags: ['!dev', '!autodocs'],
  args: crowded,
  render: (args) => (
    <div className="flex h-60" style={{ width: 448 }}>
      <Pagination {...args} className="flex-1" />
    </div>
  ),
  play: async ({ canvas }) => {
    const info = canvas.getByText(/^Showing/).getBoundingClientRect();
    const next = canvas.getByRole('button', { name: 'Next page' }).getBoundingClientRect();
    await expect(next.top - info.bottom).toBeGreaterThan(0);
    await expect(next.top - info.bottom).toBeLessThan(20);
  },
};

/** The page button that had the focus gives way to the short form: Next takes the focus. */
export const FocusSurvivesTheShortForm: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 1, totalPages: 768 },
  render: (args) => (
    <div data-testid="box" style={{ width: 600 }}>
      <Pagination {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: 'Page 3' }).focus();
    canvas.getByTestId('box').style.width = '240px';
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Next page' })).toHaveFocus());
  },
};

/** On a phone, everything at once wraps instead of leaving the screen. */
export const MobileCrowdedChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  args: { ...crowded, showEdges: true, prevNextLabel: 'text', controls: rowsPerPage },
  render: (args) => {
    let count = 0;
    return bothDirections(() => (
      <>
        <Pagination {...args} aria-label={`Pagination ${++count}`} />
        <Pagination {...args} controls={undefined} aria-label={`Pagination ${++count}`} />
      </>
    ));
  },
  play: ({ canvas }) => {
    expectNoHorizontalOverflow();
    for (const nav of canvas.getAllByRole('navigation')) {
      expectInside(nav);
      expect(isShort(nav)).toBe(true);
    }
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** Previous sits at the start, its chevrons point the other way, and the counts read left to right. */
export const MirrorsInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  args: { page: 2, totalPages: 9, showEdges: true, showInfo: true, pageSize: 10, total: 87 },
  render: (args) => {
    // Both copies are on the page: each landmark needs a name of its own.
    let count = 0;
    return bothDirections(() => <Pagination {...args} aria-label={`Pagination ${++count}`} />);
  },
  play: ({ canvasElement }) => {
    for (const name of ['First page', 'Previous page', 'Next page', 'Last page']) {
      expectMirrored(canvasElement, (box) => within(box).getByRole('button', { name }));
    }
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      for (const name of ['First page', 'Previous page', 'Next page', 'Last page']) {
        const svg = within(box).getByRole('button', { name }).querySelector('svg')!;
        expect(getComputedStyle(svg).scale, `${dir}: ${name}`).toBe(
          dir === 'rtl' ? '-1 1' : 'none'
        );
      }
      expectReadsLeftToRight(within(box).getByText(/^Showing/));
    }
  },
};

/** Below `sm` the "Page 2 / 9" label is a sentence of its own: it reads left to right. */
export const PageLabelReadsLeftToRight: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  args: { page: 2, totalPages: 9 },
  render: (args) => {
    // Both copies are on the page: each landmark needs a name of its own.
    let count = 0;
    return bothDirections(() => <Pagination {...args} aria-label={`Pagination ${++count}`} />);
  },
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const label = within(directionBox(canvasElement, dir)).getByText(/^Page/);
      // An isolate of its own, so the page's direction cannot reorder it.
      expect(label.tagName, dir).toBe('BDI');
      expect(getComputedStyle(label).unicodeBidi, dir).toBe('isolate');
      expectReadsLeftToRight(label);
    }
  },
};

/** The provider writes the landmark, the buttons and the info, and the pager's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        pagination: {
          landmark: 'Pagination des résultats',
          showingAll: (total) => <>Affichage des {total} résultats</>,
          showing: (from, to, total) => (
            <>
              Affichage de {from} à {to} sur {total}
            </>
          ),
          showPaginated: 'Afficher par pages',
          showAll: 'Tout afficher',
          first: 'Première page',
          previous: 'Page précédente',
          next: 'Page suivante',
          last: 'Dernière page',
          previousText: 'Précédente',
          nextText: 'Suivante',
          page: (page) => `Page ${page}`,
          pageOf: (page, total) => (
            <>
              Page {page} sur {total}
            </>
          ),
        },
      }}
    >
      <div data-testid="pages" className="space-y-4">
        <Pagination
          page={2}
          totalPages={5}
          showInfo
          pageSize={10}
          total={48}
          showEdges
          prevNextLabel="text"
          onShowAllChange={fn()}
        />
        <Pagination
          page={1}
          totalPages={5}
          variant="compact"
          aria-label="Résultats compacts"
          labels={{ next: 'Suivante' }}
        />
        <Pagination
          page={1}
          totalPages={5}
          showInfo
          total={48}
          showAll
          onShowAllChange={fn()}
          aria-label="Tous"
        />
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const pages = within(canvas.getByTestId('pages'));
    const first = within(pages.getByRole('navigation', { name: 'Pagination des résultats' }));
    await expect(first.getByRole('button', { name: 'Première page' })).toBeVisible();
    await expect(first.getByRole('button', { name: 'Page précédente' })).toBeVisible();
    await expect(first.getByRole('button', { name: 'Page 3' })).toBeVisible();
    await expect(first.getByRole('button', { name: 'Dernière page' })).toBeVisible();
    await expect(first.getByText('Précédente')).toBeVisible();
    await expect(first.getByRole('button', { name: 'Tout afficher' })).toBeVisible();
    await expect(first.getByText(/Affichage de/)).toHaveTextContent('Affichage de 11 à 20 sur 48');
    // The pager's own label wins over the provider's.
    await expect(pages.getByRole('button', { name: 'Suivante' })).toBeVisible();
    await expect(pages.getByRole('navigation', { name: 'Résultats compacts' })).toHaveTextContent(
      'Page 1 sur 5'
    );
    // The text the app passes in (`aria-label`) wins over the landmark's label.
    const all = within(pages.getByRole('navigation', { name: 'Tous' }));
    await expect(all.getByText(/Affichage des/)).toHaveTextContent('Affichage des 48 résultats');
    await expect(all.getByRole('button', { name: 'Afficher par pages' })).toBeVisible();
  },
};
