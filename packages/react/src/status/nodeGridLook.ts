import { clsx } from 'clsx';
import type { NodeGridIntent, NodeGridState } from './nodeGridModel';

// The color of each intent, as a fill and as a border: the step that reaches 3:1 on the card in
// the four themes (WCAG 1.4.11), the 600 step in light and sand where the 500 one falls short.
// `danger`, `info` and `neutral` are the status colors of CRIT, INFO and UNKNOWN, `success` and
// `warning` those of OK and WARN: the five meaning colors keep the status colors' Tailwind steps.
// `teal`, `violet`, `orange`, `pink` and `indigo` are category colors and read the theme's
// `--color-category-*`. Whole class names, so the app's `@source` finds them.
// The red and the blue read a variable first: a dark tooltip sets it to a lighter step for the
// marks in it (`ui/tipMarks.ts`), and nothing sets it elsewhere.
const INTENT_FILL: Record<NodeGridIntent, string> = {
  success: 'bg-green-600 dark:bg-green-500',
  warning: 'bg-amber-600 dark:bg-amber-500',
  danger: 'bg-[var(--node-grid-danger,var(--color-red-500))]',
  info: 'bg-[var(--node-grid-info,var(--color-blue-500))]',
  neutral: 'bg-gray-500 dark:bg-gray-400',
  teal: 'bg-category-teal',
  violet: 'bg-category-violet',
  orange: 'bg-category-orange',
  pink: 'bg-category-pink',
  indigo: 'bg-category-indigo',
};

/** Internal to the package: `NodeGridMarkGlyph` draws the dashes of a mark itself. */
export const INTENT_BORDER: Record<NodeGridIntent, string> = {
  success: 'border-green-600 dark:border-green-500',
  warning: 'border-amber-600 dark:border-amber-500',
  danger: 'border-[var(--node-grid-danger,var(--color-red-500))]',
  info: 'border-[var(--node-grid-info,var(--color-blue-500))]',
  neutral: 'border-gray-500 dark:border-gray-400',
  teal: 'border-category-teal',
  violet: 'border-category-violet',
  orange: 'border-category-orange',
  pink: 'border-category-pink',
  indigo: 'border-category-indigo',
};

// The color of each intent as a value, for the gradient of `half`, which a `background-color`
// cannot be: the same steps as the fills, the theme pair included, read from the palette variables
// that the fills' own classes make Tailwind emit.
const INTENT_COLOR: Record<NodeGridIntent, string> = {
  success:
    '[--node-grid-color:var(--color-green-600)] dark:[--node-grid-color:var(--color-green-500)]',
  warning:
    '[--node-grid-color:var(--color-amber-600)] dark:[--node-grid-color:var(--color-amber-500)]',
  danger: '[--node-grid-color:var(--node-grid-danger,var(--color-red-500))]',
  info: '[--node-grid-color:var(--node-grid-info,var(--color-blue-500))]',
  neutral:
    '[--node-grid-color:var(--color-gray-500)] dark:[--node-grid-color:var(--color-gray-400)]',
  teal: '[--node-grid-color:var(--color-category-teal)]',
  violet: '[--node-grid-color:var(--color-category-violet)]',
  orange: '[--node-grid-color:var(--color-category-orange)]',
  pink: '[--node-grid-color:var(--color-category-pink)]',
  indigo: '[--node-grid-color:var(--color-category-indigo)]',
};

// The lower half of the mark in the intent's color, the upper half left to the card (or Canvas in
// forced colors). 180deg, unless `--node-grid-half-angle` says otherwise: NodeGrid turns a diamond
// by 45° and sets it to 135°, so the line stays horizontal on screen. The angle carries no
// direction: it does not mirror in right to left.
const HALF =
  'bg-[linear-gradient(var(--node-grid-half-angle,180deg),transparent_50%,var(--node-grid-color)_50%)]';

// Stripes, 3px of the color and 2px of what is behind (the card, or Canvas in forced colors), so a
// stripe reads as well as a solid mark. At 135°, unless `--node-grid-hatch-angle` says otherwise:
// NodeGrid turns a diamond by 45° and sets it to 90°, so its stripes land at 135° as well. Stripes
// carry no direction: they do not mirror in right to left.
const STRIPES =
  '[mask-image:repeating-linear-gradient(var(--node-grid-hatch-angle,135deg),#000_0_3px,transparent_3px_5px)]';

/**
 * The classes of a NodeGrid state's look: the fill of its intent, the step for each theme, with
 * the stripes of `hatched` over it, the lower half of `half` inside a 2px border of it, the 2px
 * border of `hollow` in place of it, or the 1.5px dashed border of `dashed`. NodeGrid draws
 * its marks, its legend and its markers with them, so a bar, a swatch or a chart of the app that
 * shows the same states takes the same colors from one place. Pass a declared state as it is.
 *
 * The classes paint the color and nothing else: the element brings its own size and shape (a
 * dashed square is drawn smaller than the others, as NodeGrid does). Where the color is the data, add
 * `forced-color-adjust-none`, as NodeGrid does on its marks, or forced colors paint it in the
 * color of what is behind it. An app that turns its own swatch into a diamond sets
 * `[--node-grid-hatch-angle:90deg]` and `[--node-grid-half-angle:135deg]` on it, as NodeGrid does,
 * so the stripes and the half line land as on the other shapes. NodeGrid cuts the dashes of a circle
 * and of a diamond itself, the same in every browser, which these classes do not. `StateMark` does
 * all of it: use it for a mark, and these classes for a bar or a chart.
 *
 * @example
 * ```tsx
 * <span className={clsx('h-2 rounded-sm', nodeGridStateClass(drained))} />
 * ```
 */
export const nodeGridStateClass = ({
  intent,
  fill = 'solid',
}: Pick<NodeGridState, 'intent' | 'fill'>): string => {
  switch (fill) {
    case 'hollow':
      return clsx('border-2', INTENT_BORDER[intent]);
    case 'half':
      return clsx('border-2', INTENT_BORDER[intent], INTENT_COLOR[intent], HALF);
    case 'dashed':
      return clsx('border-[1.5px] border-dashed', INTENT_BORDER[intent]);
    case 'hatched':
      return clsx(INTENT_FILL[intent], STRIPES);
    // An unknown or missing fill (stored data, read from JSON) is solid, as it always was.
    default:
      return INTENT_FILL[intent];
  }
};
