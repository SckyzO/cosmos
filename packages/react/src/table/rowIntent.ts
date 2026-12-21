import type { Intent } from '../ui/intent';

// What `rowIntent` draws: a 4px band in the intent's colour on the start side of a row, in its first
// cell, and of a card. It is a background image, so it takes no room (the first column's content
// and header stay lined up), paints over a pinned cell's own background, and leaves the row's
// focus ring (a box-shadow) and the selected or open background as they are. A gradient has no
// logical direction, so right to left takes the other one.

/** The colour of the band, by intent: `-600` in light, `-500` in dark, as `INTENT_STYLE.edge`. */
const ROW_INTENT_COLOR: Record<Intent, string> = {
  neutral:
    '[--cosmos-row-intent:var(--color-gray-600)] dark:[--cosmos-row-intent:var(--color-gray-500)]',
  brand:
    '[--cosmos-row-intent:var(--color-brand-600)] dark:[--cosmos-row-intent:var(--color-brand-500)]',
  info: '[--cosmos-row-intent:var(--color-blue-600)] dark:[--cosmos-row-intent:var(--color-blue-500)]',
  success:
    '[--cosmos-row-intent:var(--color-green-600)] dark:[--cosmos-row-intent:var(--color-green-500)]',
  warning:
    '[--cosmos-row-intent:var(--color-amber-600)] dark:[--cosmos-row-intent:var(--color-amber-500)]',
  danger:
    '[--cosmos-row-intent:var(--color-red-600)] dark:[--cosmos-row-intent:var(--color-red-500)]',
};

/** The band on the element itself: a card. */
const EDGE_ON_SELF =
  '[background-image:linear-gradient(to_right,var(--cosmos-row-intent)_4px,transparent_4px)] rtl:[background-image:linear-gradient(to_left,var(--cosmos-row-intent)_4px,transparent_4px)]';

/** The band on the first cell of a row, whatever that cell holds (a chevron, a checkbox, data). */
const EDGE_ON_FIRST_CELL =
  '[&>td:first-child]:[background-image:linear-gradient(to_right,var(--cosmos-row-intent)_4px,transparent_4px)] rtl:[&>td:first-child]:[background-image:linear-gradient(to_left,var(--cosmos-row-intent)_4px,transparent_4px)]';

/** The classes of a `<tr>` whose row has `intent`; none without one. */
export const rowIntentClass = (intent: Intent | undefined) =>
  intent ? `${ROW_INTENT_COLOR[intent]} ${EDGE_ON_FIRST_CELL}` : undefined;

/** The classes of a card (`<li>`) whose row has `intent`; none without one. */
export const cardIntentClass = (intent: Intent | undefined) =>
  intent ? `${ROW_INTENT_COLOR[intent]} ${EDGE_ON_SELF}` : undefined;
