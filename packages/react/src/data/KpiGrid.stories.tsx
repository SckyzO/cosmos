import type { Meta, StoryObj } from '@storybook/react-vite';
import { Cpu, HardDrive, Server, Thermometer, Users, Zap } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { expectNoHorizontalOverflow, mobileViewport } from '../storybook-helpers';
import { KpiCard } from './KpiCard';
import { KpiGrid, type KpiGridMaxColumns } from './KpiGrid';

const meta = {
  title: 'Data/Kpi Grid',
  component: KpiGrid,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { children: null },
} satisfies Meta<typeof KpiGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

const CARDS = [
  <KpiCard key="nodes" label="Nodes up" value="468" sub="of 488" icon={Server} />,
  <KpiCard key="cpu" label="CPU load" value="72%" icon={Cpu} intent="warning" />,
  <KpiCard key="disk" label="Disk used" value="61%" icon={HardDrive} />,
  <KpiCard key="temp" label="Inlet temperature" value="24 °C" icon={Thermometer} />,
  <KpiCard key="power" label="Power draw" value="312 kW" icon={Zap} />,
  <KpiCard key="users" label="Active users" value="86" icon={Users} />,
  <KpiCard key="jobs" label="Running jobs" value="1 204" />,
];

const cards = (count: number) => CARDS.slice(0, count);

/** Four and five cards. Each row is full: the last row of five stretches its two cards. */
export const Demo: Story = {
  render: () => (
    <div className="space-y-8">
      <KpiGrid data-testid="four">{cards(4)}</KpiGrid>
      <KpiGrid data-testid="five">{cards(5)}</KpiGrid>
    </div>
  ),
};

// The cells of a grid, as the rows they make: the cells that share a top.
const cellsOf = (root: HTMLElement) =>
  Array.from(root.firstElementChild!.children) as HTMLElement[];

const rowsOf = (grid: HTMLElement) => {
  const cells = cellsOf(grid);
  const rows = new Map<number, HTMLElement[]>();
  for (const cell of cells) {
    const top = Math.round(cell.getBoundingClientRect().top);
    rows.set(top, [...(rows.get(top) ?? []), cell]);
  }
  return [...rows.values()];
};

/** The rows hold their cards edge to edge: the first cell starts at the box, the last ends at it. */
const expectFullRows = (grid: HTMLElement, box: HTMLElement) => {
  const b = box.getBoundingClientRect();
  for (const row of rowsOf(grid)) {
    const rects = row.map((c) => c.getBoundingClientRect());
    expect(Math.min(...rects.map((r) => r.left)), 'a row starts at the box').toBeCloseTo(b.left, 0);
    expect(Math.max(...rects.map((r) => r.right)), 'a row ends at the box').toBeCloseTo(b.right, 0);
  }
};

/** The cards of a row are as tall as each other: a cell fills its row. */
const expectEqualHeights = (grid: HTMLElement) => {
  for (const row of rowsOf(grid)) {
    const heights = row.map((cell) => cell.firstElementChild!.getBoundingClientRect().height);
    expect(
      Math.max(...heights) - Math.min(...heights),
      'cards of a row differ in height'
    ).toBeLessThan(1);
  }
};

const Boxed = ({ rem, count }: { rem: number; count: number }) => (
  <div data-testid="box" style={{ width: `${rem}rem` }}>
    <KpiGrid data-testid="grid">{cards(count)}</KpiGrid>
  </div>
);

const shape = (canvas: ReturnType<typeof within>) =>
  rowsOf(canvas.getByTestId('grid')).map((row) => row.length);

export const FiveCardsMakeThreeAndTwo: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Boxed rem={50} count={5} />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([3, 2]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
  },
};

export const FourCardsMakeTwoAndTwo: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Boxed rem={40} count={4} />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([2, 2]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
  },
};

export const SevenCardsMakeFourAndThree: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Boxed rem={100} count={7} />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([4, 3]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
    expectEqualHeights(canvas.getByTestId('grid'));
  },
};

/** Six cards in a box of 95rem make one row of six: pins the last step. */
export const SixCardsMakeOneRow: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Boxed rem={95} count={6} />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([6]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
  },
};

/**
 * A figure with no break in it wraps in its card and the card stays in its cell: it does not
 * cover the next card.
 */
export const AWideFigureStaysInItsCell: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    // 46rem plus the borders of the box: three columns from 45rem.
    <div data-testid="box" style={{ width: '46rem' }}>
      <KpiGrid data-testid="grid">
        <KpiCard label="Revenue" value="€12,418,906.40" />
        <KpiCard label="Orders" value="1 204" />
        <KpiCard label="Users" value="86" />
      </KpiGrid>
    </div>
  ),
  play: async ({ canvas }) => {
    const grid = canvas.getByTestId('grid');
    await expect(shape(canvas)).toEqual([3]);
    for (const cell of cellsOf(grid)) {
      const c = cell.getBoundingClientRect();
      const card = cell.firstElementChild!.getBoundingClientRect();
      await expect(card.right).toBeLessThanOrEqual(c.right + 1);
      await expect(card.left).toBeGreaterThanOrEqual(c.left - 1);
    }
    expectEqualHeights(grid);
  },
};

/** A card left out by a condition is not counted: four children and a `false` make three cells. */
export const AFalseChildMakesThree: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="box" style={{ width: '40rem' }}>
      <KpiGrid data-testid="grid">
        {cards(3)}
        {false}
      </KpiGrid>
    </div>
  ),
  play: async ({ canvas }) => {
    const grid = canvas.getByTestId('grid');
    await expect(cellsOf(grid)).toHaveLength(3);
    await expect(shape(canvas)).toEqual([2, 1]);
    expectFullRows(grid, canvas.getByTestId('box'));
  },
};

/** Below 30rem every card has a row to itself, and the page does not scroll sideways. */
export const MobileChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <div data-testid="box">
      <KpiGrid data-testid="grid">{cards(5)}</KpiGrid>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([1, 1, 1, 1, 1]);
    expectNoHorizontalOverflow(canvas.getByTestId('box'));
  },
};

// ── minCardWidth ────────────────────────────────────────────────────────────

const STATES = [
  <KpiCard key="sup" label="Supervision" value="OK" />,
  <KpiCard key="slurm" label="Slurm" value="Idle" />,
  <KpiCard key="power" label="Power" value="On" />,
  <KpiCard key="alerts" label="Alerts" value="0" />,
];

/**
 * `minCardWidth` lowers the 14rem a card needs, for small cards that should stay on one row in a
 * narrow column: in this 44rem column, four cards of 10rem make one row, where the default makes
 * two by two.
 */
export const MinCardWidth: Story = {
  render: () => (
    <div className="max-w-[44rem] space-y-8">
      <KpiGrid minCardWidth="10rem">{STATES}</KpiGrid>
      <KpiGrid>{STATES}</KpiGrid>
    </div>
  ),
};

const BoxedStates = ({ rem, minCardWidth }: { rem: number; minCardWidth?: '10rem' | '11rem' }) => (
  <div data-testid="box" style={{ width: `${rem}rem` }}>
    <KpiGrid data-testid="grid" minCardWidth={minCardWidth}>
      {STATES}
    </KpiGrid>
  </div>
);

/** Four cards of 10rem fit one row from 44rem, and the row stays full. */
export const MinCardWidthMakesOneRowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <BoxedStates rem={44} minCardWidth="10rem" />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([4]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
  },
};

/** Just under that step, two by two: the step is the cards' width and their gaps. */
export const MinCardWidthStepsAtItsWidthChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <BoxedStates rem={43.5} minCardWidth="10rem" />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([2, 2]);
  },
};

/** 11rem gives four columns from 48rem; the default keeps two by two at that width. */
export const MinCardWidthAgainstTheDefaultChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <BoxedStates rem={48} minCardWidth="11rem" />
      <div data-testid="default" style={{ width: '48rem' }}>
        <KpiGrid>{STATES}</KpiGrid>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([4]);
    const fallback = canvas.getByTestId('default').firstElementChild as HTMLElement;
    await expect(rowsOf(fallback).map((row) => row.length)).toEqual([2, 2]);
  },
};

// ── maxColumns ──────────────────────────────────────────────────────────────

/**
 * `maxColumns` holds a row to that many cards, however wide the grid: five cards and three at most
 * make a row of three and a row of two, both full to the edges.
 */
export const MaxColumns: Story = {
  render: () => <KpiGrid maxColumns={3}>{cards(5)}</KpiGrid>,
};

const BoxedMax = ({
  rem,
  count,
  maxColumns,
}: {
  rem: number;
  count: number;
  maxColumns: KpiGridMaxColumns;
}) => (
  <div data-testid="box" style={{ width: `${rem}rem` }}>
    <KpiGrid data-testid="grid" minCardWidth="8rem" maxColumns={maxColumns}>
      {cards(count)}
    </KpiGrid>
  </div>
);

/** In 95rem, where five cards make one row by default, three at most make three and two. */
export const MaxColumnsHoldsTheRowsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <BoxedMax rem={95} count={5} maxColumns={3} />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([3, 2]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
    expectEqualHeights(canvas.getByTestId('grid'));
  },
};

/** Under its limit, the width still decides: two fit in 20rem, whatever `maxColumns` allows. */
export const MaxColumnsStillFollowsTheWidthChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <BoxedMax rem={20} count={4} maxColumns={3} />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([2, 2]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
  },
};

/** One at most is a column of cards at any width. */
export const MaxColumnsOfOneChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <BoxedMax rem={95} count={3} maxColumns={1} />,
  play: async ({ canvas }) => {
    await expect(shape(canvas)).toEqual([1, 1, 1]);
    expectFullRows(canvas.getByTestId('grid'), canvas.getByTestId('box'));
  },
};
