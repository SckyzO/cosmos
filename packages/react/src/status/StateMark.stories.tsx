import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Badge } from '../ui/Badge';
import { NodeGrid } from './NodeGrid';
import type { NodeGridFill, NodeGridMark, NodeGridState } from './nodeGridModel';
import { StateMark, type StateMarkSize } from './StateMark';

const IDLE: NodeGridState = { id: 'idle', label: 'Idle', intent: 'success', fill: 'hollow' };
const DRAINED: NodeGridState = {
  id: 'drained',
  label: 'Drained',
  intent: 'warning',
  fill: 'hatched',
  shape: 'diamond',
};

// The Slurm states of a partition, with how many nodes are in each.
const SLURM: (NodeGridState & { count: number })[] = [
  { ...IDLE, count: 6 },
  { id: 'mixed', label: 'Mixed', intent: 'success', fill: 'half', count: 4 },
  { id: 'allocated', label: 'Allocated', intent: 'success', count: 18 },
  { ...DRAINED, count: 2 },
  { id: 'down', label: 'Down', intent: 'danger', shape: 'circle', count: 1 },
  { id: 'none', label: 'Not a Slurm node', intent: 'neutral', fill: 'dashed', count: 3 },
];

const meta = {
  title: 'Monitoring/State Mark',
  component: StateMark,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { state: DRAINED },
} satisfies Meta<typeof StateMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The mark says nothing to a screen reader, so the state is in the text beside it. */
export const InAList: Story = {
  render: () => (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {SLURM.map((state) => (
        <li key={state.id} className="inline-flex items-center gap-1.5">
          <StateMark state={state} />
          {state.label} <b className="tabular-nums">{state.count}</b>
        </li>
      ))}
    </ul>
  ),
};

const SIZES: { size: StateMarkSize; px: number }[] = [
  { size: 'sm', px: 10 },
  { size: 'md', px: 12 },
  { size: 'lg', px: 14 },
  { size: 'xl', px: 16 },
];

/** `xl` is the size of the grid's own marks. */
export const Sizes: Story = {
  render: () => (
    <ul className="space-y-2 text-sm">
      {SIZES.map(({ size, px }) => (
        <li key={size} data-testid={size} className="flex items-center gap-2">
          {SLURM.map((state) => (
            <StateMark key={state.id} state={state} size={size} />
          ))}
          <span>
            {size}, {px}px
          </span>
        </li>
      ))}
    </ul>
  ),
};

const FILLS: NodeGridFill[] = ['solid', 'hatched', 'half', 'hollow', 'dashed'];
const SHAPES: NodeGridMark[] = ['square', 'diamond', 'circle'];
const LOOKS: NodeGridState[] = FILLS.flatMap((fill) =>
  SHAPES.map((shape) => ({
    id: `${fill}-${shape}`,
    label: `${fill} ${shape}`,
    intent: 'info' as const,
    fill,
    shape,
  }))
);

/** Every fill in every shape, at every size. */
export const EveryLook: Story = {
  render: () => (
    <div className="space-y-3">
      {SIZES.map(({ size }) => (
        <div key={size} data-testid={size} className="flex flex-wrap gap-2">
          {LOOKS.map((state) => (
            <StateMark key={state.id} state={state} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};

const DrainedIcon = () => <StateMark state={DRAINED} />;

/** The icon of a neutral badge: the mark holds the color, the badge the word. */
export const InABadge: Story = {
  render: () => <Badge icon={DrainedIcon}>Drained</Badge>,
};

// ── Checks ───────────────────────────────────────────────────────────────────

// What a mark looks like, read from its computed style.
const PAINT = [
  'width',
  'height',
  'borderRadius',
  'rotate',
  'backgroundColor',
  'backgroundImage',
  'maskImage',
  'borderTopStyle',
  'borderTopWidth',
  'borderTopColor',
  'forcedColorAdjust',
] as const;
const paintOf = (mark: Element) => {
  const style = getComputedStyle(mark);
  return Object.fromEntries(PAINT.map((key) => [key, style[key]]));
};

/** At `xl`, each of the fifteen looks is the mark the grid draws for that state. */
export const DrawnAsTheGridDrawsIt: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <NodeGrid
        states={LOOKS}
        groups={[
          {
            id: 'all',
            label: 'All',
            nodes: LOOKS.map(({ id }) => ({ id, status: 'OK' as const, state: id })),
          },
        ]}
      />
      <div data-testid="marks">
        {LOOKS.map((state) => (
          <StateMark key={state.id} state={state} size="xl" />
        ))}
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const marks = canvas.getByTestId('marks').children;
    for (const [i, { label }] of LOOKS.entries()) {
      const node = canvas.getByRole('img', { name: `${LOOKS[i].id}, ${label}` });
      await expect(paintOf(marks[i].firstElementChild!), label).toEqual(
        paintOf(node.firstElementChild!)
      );
    }
  },
};

// The side of each shape in its box. The dashed ones are what Firefox still draws in the shape.
const SIDES: Record<StateMarkSize, Record<'plain' | 'dashed', Record<NodeGridMark, number>>> = {
  sm: {
    plain: { square: 10, circle: 8, diamond: 7 },
    dashed: { square: 8, circle: 8, diamond: 7 },
  },
  md: {
    plain: { square: 12, circle: 10, diamond: 8 },
    dashed: { square: 10, circle: 11, diamond: 8 },
  },
  lg: {
    plain: { square: 14, circle: 12, diamond: 9 },
    dashed: { square: 10, circle: 11, diamond: 9 },
  },
  xl: {
    plain: { square: 16, circle: 14, diamond: 10 },
    dashed: { square: 12, circle: 11, diamond: 9 },
  },
};

/** The box is the size asked for, whatever the look, and the mark fills it without leaving it. */
export const SizesChecks: Story = {
  ...EveryLook,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    for (const { size, px } of SIZES) {
      const boxes = canvas.getByTestId(size).children;
      await expect(boxes).toHaveLength(LOOKS.length);
      for (const [i, { label, fill, shape }] of LOOKS.entries()) {
        const box = boxes[i].getBoundingClientRect();
        await expect([box.width, box.height], `${size} ${label}`).toEqual([px, px]);
        const side = SIDES[size][fill === 'dashed' ? 'dashed' : 'plain'][shape!];
        const { width, height } = getComputedStyle(boxes[i].firstElementChild!);
        await expect([width, height], `${size} ${label}`).toEqual([`${side}px`, `${side}px`]);
        // A diamond is measured across its corners.
        const mark = boxes[i].firstElementChild!.getBoundingClientRect();
        await expect(mark.width, `${size} ${label}`).toBeLessThanOrEqual(px);
        await expect(mark.x + mark.width / 2, `${size} ${label}`).toBeCloseTo(box.x + px / 2, 0);
        await expect(mark.y + mark.height / 2, `${size} ${label}`).toBeCloseTo(box.y + px / 2, 0);
      }
    }
  },
};

/** A state with no fill and no shape is a solid square; attributes and classes reach the box. */
export const PassesPropsThrough: Story = {
  tags: ['!dev', '!autodocs'],
  args: { state: { intent: 'danger' }, className: 'mt-1', id: 'mark' },
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('#mark')!;
    await expect(box).toHaveClass('mt-1');
    await expect(box).toHaveAttribute('aria-hidden', 'true');
    const mark = paintOf(box.firstElementChild!);
    await expect(mark).toMatchObject({
      width: '12px',
      height: '12px',
      rotate: 'none',
      backgroundImage: 'none',
      forcedColorAdjust: 'none',
    });
    await expect(mark.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  },
};
