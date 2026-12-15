import type { Meta, StoryObj } from '@storybook/react-vite';
import { Cpu, HardDrive, Server, Thermometer, Users, Zap } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { expectNoHorizontalOverflow, mobileViewport } from '../storybook-helpers';
import { KpiCard } from './KpiCard';
import { KpiGrid } from './KpiGrid';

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
