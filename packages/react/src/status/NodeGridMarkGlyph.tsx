import { clsx } from 'clsx';
import { nodeGridStateClass } from './nodeGridLook';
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

// On the map (`xl`), a dashed mark is drawn smaller than the others, in the same box. The sizes are
// the smallest at which Firefox still draws the dashes in the shape: a 10px circle comes out as
// four bars, which reads square, and an 8px diamond as a dotted ring, which reads round. The
// smaller boxes have less room than that, so there the dashes tell the fill and not the size: the
// circle stays at 11px while it fits, then takes 8px, where the four bars bend back into a ring,
// and the diamond is as large as the plain one.
const DASHED_SIZE: Record<MarkSize, Record<NodeGridMark, string>> = {
  sm: { square: 'size-2', circle: 'size-2', diamond: 'size-1.75' },
  md: { square: 'size-2.5', circle: 'size-2.75', diamond: 'size-2' },
  lg: { square: 'size-2.5', circle: 'size-2.75', diamond: 'size-2.25' },
  xl: { square: 'size-3', circle: 'size-2.75', diamond: 'size-2.25' },
};

const SHAPE: Record<NodeGridMark, string> = {
  square: 'rounded-xs',
  circle: 'rounded-full',
  diamond: 'rotate-45 rounded-xs',
};

// The angles a diamond, a square turned by 45°, sets to land as on the other shapes: the stripes
// of `hatched` at 90°, so that they run at 135° on screen, and the gradient of `half` at 135°, so
// that its line is horizontal on screen.
const TURNED_ANGLES = '[--node-grid-hatch-angle:90deg] [--node-grid-half-angle:135deg]';

const sizeOf = (look: NodeGridLook, size: MarkSize) =>
  (look.kind === 'state' && look.fill === 'dashed' ? DASHED_SIZE : MARK_SIZE)[size][look.shape];

const paintOf = (look: NodeGridLook) => {
  if (look.kind === 'status') return STATUS_DOT[look.status];
  // The state's classes, the ones `nodeGridStateClass` gives the app. A hollow mark is a border
  // and not an inset shadow, which forced colors would drop.
  return clsx(nodeGridStateClass(look), look.shape === 'diamond' && TURNED_ANGLES);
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
    className={clsx(
      'block shrink-0 forced-color-adjust-none',
      sizeOf(look, size),
      SHAPE[look.shape],
      paintOf(look)
    )}
  />
);
