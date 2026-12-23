import { ReferenceArea, ReferenceLine } from 'recharts';
import type { ChartReferenceProps } from '../types';
import { TEXT_SIZE } from './axes';
import type { TooltipRow } from './ChartTooltip';
import { BORDER, INTENT_COLORS, MUTED } from './colors';

type ReferenceOptions = ChartReferenceProps & {
  /** The axis the values are read on: `y` (default), or `x` on a chart of horizontal bars. */
  axis?: 'x' | 'y';
  /** The id of that axis, when the chart has several. */
  axisId?: string;
  /** Lines for a small chart: 1 wide, dashed `3 3`, a little faint. Default: off. */
  compact?: boolean;
  /**
   * What a line outside the scale does: `extendDomain` (default) makes the axis reach it,
   * `discard` leaves it undrawn and the scale where it was.
   */
  overflow?: 'extendDomain' | 'discard';
};

const DASH = '6 4';
const COMPACT_DASH = '3 3';
const COMPACT_OPACITY = 0.75;
// Behind the series (an area is at 100, a bar at 300) and above the grid.
const BAND_LAYER = 50;

// Plain SVG text in the muted color: an amber or red label would not read on
// the card in every theme, so the line and the band carry the intent.
const labelOf = (value: string, position: 'insideTopRight' | 'insideBottomLeft') => ({
  value,
  position,
  className: 'recharts-reference-label',
  fill: MUTED,
  style: { fontSize: TEXT_SIZE },
});

/**
 * The `ReferenceArea`s then the `ReferenceLine`s of a chart's `referenceBands`
 * and `referenceLines`, to render inside it, before `children`. A mark outside
 * the data makes the axis reach it (`ifOverflow="extendDomain"`) instead of
 * vanishing; `overflow: 'discard'` on the lines keeps the scale and draws
 * nothing. Colors come from `INTENT_COLORS`, so a theme switch repaints them;
 * labels are text, not markup.
 */
export const referenceMarks = ({
  referenceLines = [],
  referenceBands = [],
  axis = 'y',
  axisId,
  compact = false,
  overflow = 'extendDomain',
}: ReferenceOptions) => {
  const onAxis = axisId === undefined ? {} : { [`${axis}AxisId`]: axisId };
  return [
    ...referenceBands.map((band, i) => {
      const [low, high] = [Math.min(band.from, band.to), Math.max(band.from, band.to)];
      return (
        <ReferenceArea
          key={`band-${i}`}
          {...{ [`${axis}1`]: low, [`${axis}2`]: high }}
          {...onAxis}
          fill={INTENT_COLORS[band.intent ?? 'neutral']}
          fillOpacity={0.14}
          ifOverflow="extendDomain"
          zIndex={BAND_LAYER}
          // At the bottom of the band, and a line's label at the top: a line in or by a band
          // never prints its label over the band's.
          label={band.label ? labelOf(band.label, 'insideBottomLeft') : undefined}
        />
      );
    }),
    ...referenceLines.map((line, i) => (
      <ReferenceLine
        key={`line-${i}`}
        {...{ [axis]: line.value }}
        {...onAxis}
        stroke={INTENT_COLORS[line.intent ?? 'neutral']}
        strokeWidth={compact ? 1 : 1.5}
        strokeDasharray={line.dashed ? (compact ? COMPACT_DASH : DASH) : undefined}
        strokeOpacity={compact ? COMPACT_OPACITY : undefined}
        ifOverflow={overflow}
        label={line.label ? labelOf(line.label, 'insideTopRight') : undefined}
      />
    )),
  ];
};

/**
 * The tooltip rows of a chart's `referenceLines`, in their order, to list under the series; none
 * unless `referenceLinesInTooltip` is set. `format` is the one of the axis the lines sit on, and
 * `fallback` names a line that has neither a `name` nor a `label`.
 */
export const referenceRows = (
  {
    referenceLines = [],
    referenceLinesInTooltip = false,
  }: Pick<ChartReferenceProps, 'referenceLines' | 'referenceLinesInTooltip'>,
  fallback: string,
  format: (value: number) => string = String
): TooltipRow[] =>
  referenceLinesInTooltip
    ? referenceLines.map((line) => ({
        name: line.name || line.label || fallback,
        value: format(line.value),
        color: INTENT_COLORS[line.intent ?? 'neutral'],
        stroke: line.dashed ? 'dashed' : 'solid',
      }))
    : [];

/**
 * The line the two sides of a mirrored chart share: zero on `axis` (`x`, or `y`
 * on a chart of columns), in the border color, drawn over the bars so it
 * shows where they meet.
 */
export const centralAxis = (axis: 'x' | 'y') => (
  <ReferenceLine key="central-axis" {...{ [axis]: 0 }} stroke={BORDER} strokeWidth={1} />
);
