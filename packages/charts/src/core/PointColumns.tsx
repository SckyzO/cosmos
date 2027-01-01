import { usePlotArea, ZIndexLayer } from 'recharts';
import { pickPoint, type PlotPoint, type PointSelection } from './pointSelect';

// Over everything Recharts draws in the plot, the dot under the pointer included (1200).
const ABOVE_THE_MARKS = 1300;

/** The radius of the mark of a point: one on an edge of the plot is half outside it. */
export const POINT_RADIUS = 9;

const centerOf = (mark: Element) => {
  const box = mark.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/**
 * The whole plot as the pointer target of a chart with points to choose: a line two pixels wide is
 * no target. Reads where the points are from the chart's own marks, `data-point` for a value and
 * `data-gap` for a category a series has none in, each named `series:category`.
 */
export const PointColumns = ({
  stacked,
  onPick,
}: {
  stacked: boolean;
  onPick: (mark: SVGElement, point: PointSelection) => void;
}) => {
  const area = usePlotArea();
  if (!area) return null;

  const pick = (svg: SVGSVGElement, click: { x: number; y: number }) => {
    const points: PlotPoint[] = [];
    const columns: number[] = [];
    for (const mark of svg.querySelectorAll('[data-point], [data-gap]')) {
      const value = mark.getAttribute('data-point');
      const [seriesIndex, categoryIndex] = (value ?? mark.getAttribute('data-gap')!)
        .split(':')
        .map(Number);
      const { x, y } = centerOf(mark);
      columns[categoryIndex] = x;
      if (value !== null) points.push({ seriesIndex, categoryIndex, x, y });
    }
    const point = pickPoint(points, columns, click, stacked);
    if (!point) return;
    const mark = svg.querySelector<SVGElement>(
      `[data-point="${point.seriesIndex}:${point.categoryIndex}"]`
    );
    if (mark) onPick(mark, point);
  };

  return (
    <ZIndexLayer zIndex={ABOVE_THE_MARKS}>
      <rect
        data-columns=""
        x={area.x - POINT_RADIUS}
        y={area.y - POINT_RADIUS}
        width={area.width + 2 * POINT_RADIUS}
        height={area.height + 2 * POINT_RADIUS}
        fill="transparent"
        style={{ cursor: 'pointer' }}
        // As on the marks: no focus on the press, the click gives it.
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) =>
          pick(event.currentTarget.ownerSVGElement!, { x: event.clientX, y: event.clientY })
        }
      />
    </ZIndexLayer>
  );
};
