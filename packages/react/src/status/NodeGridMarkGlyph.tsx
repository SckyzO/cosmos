import { clsx } from 'clsx';
import { INTENT_BORDER, nodeGridStateClass } from './nodeGridLook';
import type { NodeGridLook, NodeGridMark } from './nodeGridModel';
import { STATUS_DOT } from './types';

// Internal to the package: the mark NodeGrid draws for a node, a legend entry or a group count, and
// that StateMark draws at a size of its own. Not exported from the barrel.

/** The box a mark is drawn in: 10, 12, 14 or 16px, `xl` being the map's. */
export type MarkSize = 'sm' | 'md' | 'lg' | 'xl';

// Every mark sits in a square box, whatever its shape, so a grid or a list keeps its rhythm: the
// shapes are drawn inside it. A diamond is a square turned: a 10px one is 14px across its corners.
// Whole pixels and not a share of the box: a fraction blurs the edges.
const MARK_SIZE: Record<MarkSize, Record<NodeGridMark, string>> = {
  sm: { square: 'size-2.5', circle: 'size-2', diamond: 'size-1.75' },
  md: { square: 'size-3', circle: 'size-2.5', diamond: 'size-2' },
  lg: { square: 'size-3.5', circle: 'size-3', diamond: 'size-2.25' },
  xl: { square: 'size-4', circle: 'size-3.5', diamond: 'size-2.5' },
};

// On the map (`xl`), a dashed mark looks smaller than the plain ones, in the same box: its square
// and its circle are, and its diamond has no corners. Every side is even, as the boxes are: an odd
// one leaves half a pixel over, and lands off center.
const DASHED_SIZE: Record<MarkSize, Record<NodeGridMark, string>> = {
  sm: { square: 'size-2', circle: 'size-2', diamond: 'size-2' },
  md: { square: 'size-2.5', circle: 'size-2.5', diamond: 'size-2' },
  lg: { square: 'size-2.5', circle: 'size-3', diamond: 'size-2.5' },
  xl: { square: 'size-3', circle: 'size-3', diamond: 'size-2.5' },
};

// The plain diamonds of 7 and 9px: no even side fits their box as well. The margin makes the room
// they take even, so they start on a whole pixel, and the shift puts them back on the center. A
// turned square has no straight edge for half a pixel to blur.
const CENTERED = '[margin:1px_0_0_1px] [translate:-0.5px_-0.5px]';
const ODD_DIAMOND: Record<MarkSize, string | false> = {
  sm: CENTERED,
  md: false,
  lg: CENTERED,
  xl: false,
};

const SHAPE: Record<NodeGridMark, string> = {
  square: 'rounded-xs',
  circle: 'rounded-full',
  diamond: 'rotate-45 rounded-xs',
};

// The dashes of a circle and of a diamond are cut in a solid border by a mask. A browser places
// those of a dashed border as it likes, and at this size Firefox makes a square of a 10px circle
// and a ring of a diamond. The circle has six dashes, and the diamond its four sides without their
// corners, which stay sharp: rounded, they would bend the ends of the sides.
const DASHES: Record<Exclude<NodeGridMark, 'square'>, string> = {
  circle:
    'rounded-full [mask-image:repeating-conic-gradient(from_-18deg,#000_0_36deg,transparent_0_60deg)]',
  diamond:
    'rotate-45 [mask-image:linear-gradient(90deg,transparent_2px,#000_0_calc(100%_-_2px),transparent_0),linear-gradient(transparent_2px,#000_0_calc(100%_-_2px),transparent_0)]',
};

// The angles a diamond, a square turned by 45°, sets to land as on the other shapes: the stripes
// of `hatched` at 90°, so that they run at 135° on screen, and the gradient of `half` at 135°, so
// that its line is horizontal on screen.
const TURNED_ANGLES = '[--node-grid-hatch-angle:90deg] [--node-grid-half-angle:135deg]';

const paintOf = (look: NodeGridLook) => {
  if (look.kind === 'status') return STATUS_DOT[look.status];
  // The state's classes, the ones `nodeGridStateClass` gives the app. A hollow mark is a border
  // and not an inset shadow, which forced colors would drop.
  return clsx(nodeGridStateClass(look), look.shape === 'diamond' && TURNED_ANGLES);
};

const classesOf = (look: NodeGridLook, size: MarkSize) => {
  const { shape } = look;
  if (look.kind === 'state' && look.fill === 'dashed') {
    return shape === 'square'
      ? [DASHED_SIZE[size].square, SHAPE.square, paintOf(look)]
      : [DASHED_SIZE[size][shape], DASHES[shape], 'border-[1.5px]', INTENT_BORDER[look.intent]];
  }
  return [
    MARK_SIZE[size][shape],
    SHAPE[shape],
    shape === 'diamond' && ODD_DIAMOND[size],
    paintOf(look),
  ];
};

// A mark is decorative: the node's name, the tooltip or the text of the legend says the status.
// Its color is the data, so forced colors leave it alone, as they leave a color swatch: they
// would paint it in the card's color, and the system palette has no color for a status.
export const NodeGridMarkGlyph = ({
  look,
  size = 'xl',
}: {
  look: NodeGridLook;
  size?: MarkSize;
}) => (
  <span
    aria-hidden="true"
    className={clsx('block shrink-0 forced-color-adjust-none', classesOf(look, size))}
  />
);
