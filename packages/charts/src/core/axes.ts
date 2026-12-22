import { useMemo } from 'react';
import { GRID, MUTED } from './colors';
import { useFontLoads } from './fontLoads';

// Axis text is 12px at the normal text size and follows the text size setting:
// `--text-xs` is rescaled on <html> by `data-text-size`. The fallback is the
// normal size, for an app that doesn't load the theme.
export const TEXT_SIZE = 'var(--text-xs, 0.75rem)';

/** The look of every axis: no line, no tick mark, muted text. */
export const AXIS = {
  axisLine: false,
  tickLine: false,
  tickMargin: 8,
  tick: { fill: MUTED, style: { fontSize: TEXT_SIZE } },
} as const;

/**
 * `AXIS` for the axes of a chart, and how many times web fonts have loaded,
 * which goes in the `key` of each axis (`x${fontLoads}`, `y${fontLoads}`: the
 * axes of a chart are siblings, one key for both would draw them twice). The two
 * change together, and the axes measure their labels again in the font that is
 * drawn.
 *
 * Recharts 3.10.1 keeps the size of each label for the life of the page, by its
 * text, font size and letter spacing, and picks the labels that fit by those
 * sizes. It doesn't export the function that clears them, and a deep import of
 * it breaks in Node or in a bundler (`es6` for one, `lib` for the other). A
 * letter spacing of a ten-thousandth of a pixel per load has no size kept, so
 * the label is measured, and it shows in no engine; it replaces a letter spacing
 * the labels would inherit from the page. A font size that close would be
 * rounded to the last one by Firefox, which would find the old width. An axis reads the two
 * when its labels mount, hence the `key`.
 */
export const useAxis = () => {
  const fontLoads = useFontLoads();
  const axis = useMemo(
    () =>
      fontLoads === 0
        ? AXIS
        : {
            ...AXIS,
            tick: {
              ...AXIS.tick,
              style: { ...AXIS.tick.style, letterSpacing: `${fontLoads / 10000}px` },
            },
          },
    [fontLoads]
  );
  return [axis, fontLoads] as const;
};

/** The grid: horizontal dashed lines only. */
export const GRID_PROPS = {
  vertical: false,
  stroke: GRID,
  strokeDasharray: '4 4',
} as const;

// `fill` as an attribute too: the label's own default is gray.
const titleStyle = { fill: MUTED, fontSize: TEXT_SIZE } as const;

/** Props for an `XAxis` with an optional title under it. The title is SVG text: markup shows as written. */
export const xAxisTitle = (title?: string) =>
  title
    ? ({
        height: 52,
        label: {
          value: title,
          position: 'insideBottom',
          offset: 0,
          fill: MUTED,
          style: titleStyle,
        },
      } as const)
    : {};

/** Props for a `YAxis` with an optional title beside it. */
export const yAxisTitle = (title?: string) =>
  title
    ? ({
        label: {
          value: title,
          angle: -90,
          position: 'insideLeft',
          offset: 4,
          fill: MUTED,
          style: { ...titleStyle, textAnchor: 'middle' },
        },
      } as const)
    : {};
