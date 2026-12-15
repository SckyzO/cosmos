import { clsx } from 'clsx';
import { nodeGridStateClass } from './nodeGridLook';
import type { NodeGridLook, NodeGridMark } from './nodeGridModel';
import { STATUS_DOT } from './types';

// Internal to the package: the mark NodeGrid draws for a node, a legend entry or a group count,
// and that MarkStylePicker draws for a style. Not exported from the barrel.

// Every node sits in a 16px box, whatever its shape, so the grid keeps its rhythm: the shapes
// are drawn inside it. A diamond is a 10px square turned, 14px across its corners.
const MARK_SHAPE: Record<NodeGridMark, string> = {
  square: 'size-4 rounded-xs',
  circle: 'size-3.5 rounded-full',
  diamond: 'size-2.5 rotate-45 rounded-xs',
};

// A dashed mark is about three quarters of its shape's size, inside the same 16px box.
const DASHED_SHAPE: Record<NodeGridMark, string> = {
  square: 'size-3 rounded-xs',
  circle: 'size-2.5 rounded-full',
  diamond: 'size-2 rotate-45 rounded-xs',
};

// A diamond is a square turned by 45°: it sets the stripes of `hatched` at 90°, so that they
// land at 135° on screen, and the gradient of `half` at 135°, so that its line is horizontal on
// screen, as on the other shapes and outside the grid.
const TURNED_STRIPES = '[--node-grid-hatch-angle:90deg] [--node-grid-half-angle:135deg]';

const shapeOf = (look: NodeGridLook) =>
  look.kind === 'state' && look.fill === 'dashed'
    ? DASHED_SHAPE[look.shape]
    : MARK_SHAPE[look.shape];

const paintOf = (look: NodeGridLook) => {
  if (look.kind === 'status') return STATUS_DOT[look.status];
  // The state's classes, the ones `nodeGridStateClass` gives the app. A hollow mark is a border
  // and not an inset shadow, which forced colors would drop.
  return clsx(nodeGridStateClass(look), look.shape === 'diamond' && TURNED_STRIPES);
};

// A mark is decorative: the node's name, the tooltip or the text of the legend says the status.
// Its color is the data, so forced colors leave it alone, as they leave a color swatch: they
// would paint it in the card's color, and the system palette has no color for a status.
export const NodeGridMarkGlyph = ({ look }: { look: NodeGridLook }) => (
  <span
    aria-hidden="true"
    className={clsx('block shrink-0 forced-color-adjust-none', shapeOf(look), paintOf(look))}
  />
);
