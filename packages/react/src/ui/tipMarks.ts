/**
 * Internal to the package: the classes a dark tooltip (`Tooltip`, the one of `NodeGrid`) puts on
 * its box, for the marks of `nodeGridStateClass` in it (a `StateMark`). Their colors are made for a
 * card, and these fall under 3:1 (WCAG 1.4.11) on the tooltip, `gray-900`, or `gray-700` in the
 * dark themes: they take a lighter step there. Red and blue through variables that only the marks
 * read, so the rest of the content keeps the palette's. In forced colors the browser picks the
 * surface, which can be white: the marks keep their own colors.
 */
export const MARKS_ON_DARK_TIP =
  'not-forced-colors:dark:[--node-grid-danger:var(--color-red-400)] not-forced-colors:dark:[--node-grid-info:var(--color-blue-400)]';
