import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, within } from 'storybook/test';
import { expectGraphicContrast, inEachTheme, portalDocsParams } from '../storybook-helpers';
import { Badge } from '../ui/Badge';
import { Tooltip } from '../ui/Tooltip';
import { NodeGrid } from './NodeGrid';
import type { NodeGridFill, NodeGridIntent, NodeGridMark, NodeGridState } from './nodeGridModel';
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

const INTENTS: NodeGridIntent[] = [
  'success',
  'warning',
  'danger',
  'info',
  'neutral',
  'teal',
  'violet',
  'orange',
  'pink',
  'indigo',
];

// Every intent in every fill, a line per intent.
const IntentMarks = () => (
  <span className="grid grid-cols-[repeat(5,auto)_1fr] items-center gap-x-1.5 gap-y-1">
    {INTENTS.map((intent) => (
      <span key={intent} data-intent={intent} className="contents">
        {FILLS.map((fill) => (
          <StateMark key={fill} state={{ intent, fill }} />
        ))}
        <span>{intent}</span>
      </span>
    ))}
  </span>
);

/**
 * On the dark surface of a `Tooltip`, the marks that would be too dark there take a lighter step on
 * their own.
 */
export const InATooltip: Story = {
  parameters: portalDocsParams.lg(),
  render: () => (
    <div className="flex justify-center pt-64">
      <Tooltip defaultOpen content={<IntentMarks />}>
        <button type="button" className="text-sm">
          node-014
        </button>
      </Tooltip>
    </div>
  ),
};

/** The same in the tooltip of a `NodeGrid`: a node's `detail` takes the marks of its other layers. */
export const InTheTooltipOfAGrid: Story = {
  parameters: portalDocsParams.lg(),
  render: () => (
    <div className="pt-64">
      <NodeGrid
        states={INTENTS.map((intent) => ({ id: intent, label: intent, intent }))}
        legend
        groups={[
          {
            id: 'rack',
            label: 'Rack 1',
            nodes: INTENTS.map((intent) => ({
              id: `node-${intent}`,
              status: 'OK' as const,
              state: intent,
              detail: <IntentMarks />,
            })),
          },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole('img', { name: 'node-info, info' }));
    await screen.findByRole('tooltip');
  },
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

// The side of each shape in its box.
const SIDES: Record<StateMarkSize, Record<'plain' | 'dashed', Record<NodeGridMark, number>>> = {
  sm: {
    plain: { square: 10, circle: 8, diamond: 7 },
    dashed: { square: 8, circle: 8, diamond: 8 },
  },
  md: {
    plain: { square: 12, circle: 10, diamond: 8 },
    dashed: { square: 10, circle: 10, diamond: 8 },
  },
  lg: {
    plain: { square: 14, circle: 12, diamond: 9 },
    dashed: { square: 10, circle: 12, diamond: 10 },
  },
  xl: {
    plain: { square: 16, circle: 14, diamond: 10 },
    dashed: { square: 12, circle: 12, diamond: 10 },
  },
};

// How far the drawing of a dashed diamond stops short of each of its four corners.
const CUT_CORNER = 2 * Math.SQRT1_2;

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
        const cut = fill === 'dashed' && shape === 'diamond' ? 2 * CUT_CORNER : 0;
        if (fill === 'dashed' && shape !== 'square') {
          const { maskImage } = getComputedStyle(boxes[i].firstElementChild!);
          await expect(maskImage, `${size} ${label}`).toContain('gradient');
        }
        await expect(mark.width - cut, `${size} ${label}`).toBeLessThanOrEqual(px);
      }
    }
  },
};

/**
 * Every mark is centered to the pixel. A browser paints a mark from a whole pixel, so the space
 * left on each side is a whole number, or the mark lands half a pixel off, which its rectangle does
 * not tell.
 */
export const CenteredToThePixel: Story = {
  ...EveryLook,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    for (const { size, px } of SIZES) {
      const boxes = canvas.getByTestId(size).children;
      for (const [i, { label }] of LOOKS.entries()) {
        const box = boxes[i].getBoundingClientRect();
        const mark = boxes[i].firstElementChild!;
        const { width, height, marginLeft, marginRight, marginTop, marginBottom } =
          getComputedStyle(mark);
        const across = [width, marginLeft, marginRight].map(parseFloat);
        const down = [height, marginTop, marginBottom].map(parseFloat);
        for (const lengths of [across, down]) {
          const room = px - lengths.reduce((sum, length) => sum + length, 0);
          await expect(room % 2, `${size} ${label}`).toBe(0);
        }
        const drawn = mark.getBoundingClientRect();
        await expect(drawn.x + drawn.width / 2, `${size} ${label}`).toBeCloseTo(box.x + px / 2, 2);
        await expect(drawn.y + drawn.height / 2, `${size} ${label}`).toBeCloseTo(box.y + px / 2, 2);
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

// In every theme, each mark of `IntentMarks` reaches 3:1 on the tooltip (WCAG 1.4.11): the fill of a
// solid and a hatched one, the border of the others, and the gradient of `half` in the same color.
const expectMarksToReadOn = async (tip: HTMLElement) => {
  const rows = INTENTS.map((intent) => {
    const boxes = tip.querySelectorAll(`[data-intent="${intent}"] > [aria-hidden="true"]`);
    return { intent, marks: [...boxes].map((box) => box.firstElementChild!) };
  });
  for (const { intent, marks } of rows) {
    await expect(marks, intent).toHaveLength(FILLS.length);
  }
  const failures: string[] = [];
  inEachTheme(() => {
    const theme = document.documentElement.className || 'light';
    for (const { intent, marks } of rows) {
      const [solid, hatched, half, hollow, dashed] = marks;
      const color = getComputedStyle(solid).backgroundColor;
      try {
        expectGraphicContrast(solid, { against: tip });
      } catch (error) {
        failures.push(`${theme} ${intent}: ${(error as Error).message}`);
      }
      expect(getComputedStyle(hatched).backgroundColor, `${intent} hatched`).toBe(color);
      for (const outlined of [half, hollow, dashed]) {
        expect(getComputedStyle(outlined).borderTopColor, `${intent} border`).toBe(color);
      }
      expect(getComputedStyle(half).backgroundImage, `${intent} half`).toContain(color);
    }
  });
  await expect(failures).toEqual([]);
};

export const InATooltipChecks: Story = {
  ...InATooltip,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await expectMarksToReadOn(await screen.findByRole('tooltip'));
  },
};

// The palette color of each intent that a dark tooltip lightens.
const ON_A_CARD = {
  danger: '--color-red-500',
  info: '--color-blue-500',
  violet: '--color-category-violet',
  pink: '--color-category-pink',
  indigo: '--color-category-indigo',
};

/** The marks of the tooltip read on it, and those of the grid and its legend keep their colors. */
export const InTheTooltipOfAGridChecks: Story = {
  ...InTheTooltipOfAGrid,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await userEvent.hover(canvas.getByRole('img', { name: 'node-info, info' }));
    await expectMarksToReadOn(await screen.findByRole('tooltip'));

    const legend = canvas.getByRole('list', { name: 'Legend' });
    const probe = document.createElement('span');
    canvasElement.append(probe);
    try {
      inEachTheme(() => {
        for (const [intent, variable] of Object.entries(ON_A_CARD)) {
          probe.style.backgroundColor = `var(${variable})`;
          const color = getComputedStyle(probe).backgroundColor;
          const node = canvas.getByRole('img', { name: `node-${intent}, ${intent}` });
          const entry = within(legend).getByText(intent).closest('li')!;
          for (const mark of [node.firstElementChild!, entry.firstElementChild!]) {
            expect(getComputedStyle(mark).backgroundColor, intent).toBe(color);
          }
        }
      });
    } finally {
      probe.remove();
    }
  },
};

const PaletteColors = () => (
  <span data-testid="palette" className="flex gap-1">
    <span className="size-3 bg-red-500" />
    <span className="size-3 bg-blue-500" />
  </span>
);

/** Only the marks change: another red or blue of the app keeps the palette's in a tooltip. */
export const TooltipKeepsItsOtherColors: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="pt-24">
      <PaletteColors />
      <Tooltip
        defaultOpen
        content={
          <>
            node-014 <PaletteColors />
          </>
        }
      >
        <button type="button">node-014</button>
      </Tooltip>
    </div>
  ),
  play: async () => {
    await screen.findByRole('tooltip');
    const palettes = screen.getAllByTestId('palette');
    await expect(palettes).toHaveLength(2);
    inEachTheme(() => {
      const [card, tip] = palettes.map((palette) =>
        [...palette.children].map((color) => getComputedStyle(color).backgroundColor)
      );
      expect(tip).toEqual(card);
    });
  },
};
