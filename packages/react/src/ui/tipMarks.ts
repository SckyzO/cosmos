// Red and blue through variables that only the marks read, so the rest of the content keeps the
// palette's.
const RED_AND_BLUE =
  'not-forced-colors:dark:[--node-grid-danger:var(--color-red-400)] not-forced-colors:dark:[--node-grid-info:var(--color-blue-400)]';

// The category colors through the theme's own tokens, which only fill marks. Indigo falls short in
// light and sand, where it is indigo-600: indigo-400 is what it already is in the dark themes.
const CATEGORIES =
  'not-forced-colors:dark:[--color-category-violet:var(--color-violet-400)] not-forced-colors:dark:[--color-category-pink:var(--color-pink-400)] not-forced-colors:[--color-category-indigo:var(--color-indigo-400)]';

/**
 * Internal to the package: the classes a dark tooltip (`Tooltip`, the one of `NodeGrid`) puts on
 * its box, for the marks of `nodeGridStateClass` (a `StateMark`) and the `HealthDot`s in it. Their
 * colors are made for a card, and these fall under 3:1 (WCAG 1.4.11) on the tooltip, `gray-900`, or
 * `gray-700` in the dark themes: they take a lighter step there. In forced colors the browser picks
 * the surface, which can be white: the marks keep their own colors.
 */
export const MARKS_ON_DARK_TIP = `${RED_AND_BLUE} ${CATEGORIES}`;
