/** A point of the chart. */
export type PointSelection = {
  /** The index of its series in `series`. */
  seriesIndex: number;
  /** The index of its category in `categories`. */
  categoryIndex: number;
};

/** A point and where it is drawn, in the coordinates of the window. */
export type PlotPoint = PointSelection & { x: number; y: number };

/**
 * The point a click on the plot chooses: in the category nearest in `x` (`columns` has the x of
 * each), the series nearest in height, or in a stack the one whose band holds the click, the top
 * one above them all. `points` come in the order of `series`, which decides between two at one
 * height. Nothing in a category with no point.
 */
export const pickPoint = (
  points: readonly PlotPoint[],
  columns: readonly number[],
  click: { x: number; y: number },
  stacked: boolean
): PointSelection | undefined => {
  let category: number | undefined;
  columns.forEach((x, i) => {
    if (category === undefined || Math.abs(x - click.x) < Math.abs(columns[category] - click.x)) {
      category = i;
    }
  });
  const column = points.filter((point) => point.categoryIndex === category);
  // A band goes from the point of its series down to the one below: the click is in the band of
  // the lowest point above it.
  const above = column.filter((point) => point.y <= click.y);
  const [candidates, distance]: [PlotPoint[], (point: PlotPoint) => number] =
    stacked && above.length === 0
      ? [column, (point) => point.y]
      : stacked
        ? [above, (point) => -point.y]
        : [column, (point) => Math.abs(point.y - click.y)];
  let chosen: PlotPoint | undefined;
  for (const point of candidates) {
    if (!chosen || distance(point) < distance(chosen)) chosen = point;
  }
  return chosen && { seriesIndex: chosen.seriesIndex, categoryIndex: chosen.categoryIndex };
};
