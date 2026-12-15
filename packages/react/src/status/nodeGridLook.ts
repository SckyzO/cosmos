import { clsx } from 'clsx';
import type { NodeGridIntent, NodeGridState } from './nodeGridModel';

// The color of each intent, as a fill and as a border: the step that reaches 3:1 on the card in
// the four themes (WCAG 1.4.11), the 600 step in light and sand where the 500 one falls short.
// `danger`, `info` and `neutral` are the status colors of CRIT, INFO and UNKNOWN, `success` and
// `warning` those of OK and WARN: the five meaning colors keep the status colors' Tailwind steps.
// `teal`, `violet`, `orange`, `pink` and `indigo` are category colors and read the theme's
// `--color-category-*`. Whole class names, so the app's `@source` finds them.
const INTENT_FILL: Record<NodeGridIntent, string> = {
  success: 'bg-green-600 dark:bg-green-500',
  warning: 'bg-amber-600 dark:bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  neutral: 'bg-gray-500 dark:bg-gray-400',
  teal: 'bg-category-teal',
  violet: 'bg-category-violet',
  orange: 'bg-category-orange',
  pink: 'bg-category-pink',
  indigo: 'bg-category-indigo',
};

const INTENT_BORDER: Record<NodeGridIntent, string> = {
  success: 'border-green-600 dark:border-green-500',
  warning: 'border-amber-600 dark:border-amber-500',
  danger: 'border-red-500',
  info: 'border-blue-500',
  neutral: 'border-gray-500 dark:border-gray-400',
  teal: 'border-category-teal',
  violet: 'border-category-violet',
  orange: 'border-category-orange',
  pink: 'border-category-pink',
  indigo: 'border-category-indigo',
};

// Stripes, 3px of the color and 2px of what is behind (the card, or Canvas in forced colors), so a
// stripe reads as well as a solid mark. At 135°, unless `--node-grid-hatch-angle` says otherwise:
// NodeGrid turns a diamond by 45° and sets it to 90°, so its stripes land at 135° as well. Stripes
// carry no direction: they do not mirror in right to left.
const STRIPES =
  '[mask-image:repeating-linear-gradient(var(--node-grid-hatch-angle,135deg),#000_0_3px,transparent_3px_5px)]';

/**
 * The classes of a NodeGrid state's look: the fill of its intent, the step for each theme, with
 * the stripes of `hatched` over it, or the 2px border of `hollow` in place of it. NodeGrid draws
 * its marks, its legend and its markers with them, so a bar, a swatch or a chart of the app that
 * shows the same states takes the same colors from one place. Pass a declared state as it is.
 *
 * The classes paint the color and nothing else: the element brings its own size and shape. Where
 * the color is the data, add `forced-color-adjust-none`, as NodeGrid does on its marks, or forced
 * colors paint it in the color of what is behind it.
 *
 * @example
 * ```tsx
 * <span className={clsx('h-2 rounded-sm', nodeGridStateClass(drained))} />
 * ```
 */
export const nodeGridStateClass = ({
  intent,
  fill = 'solid',
}: Pick<NodeGridState, 'intent' | 'fill'>): string =>
  fill === 'hollow'
    ? clsx('border-2', INTENT_BORDER[intent])
    : clsx(INTENT_FILL[intent], fill === 'hatched' && STRIPES);
