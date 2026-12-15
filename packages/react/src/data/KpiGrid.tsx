import { clsx } from 'clsx';
import { Children, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { KPI_GRID_STEPS, kpiGridLayout } from './kpiGridModel';

export type KpiGridProps = ComponentPropsWithRef<'div'> & {
  /** The cards: one cell each. See the component's note on what counts as a card. */
  children: ReactNode;
};

// The classes are written out in full so Tailwind finds them: one column below 30rem, then each
// step reads the variables the model sets inline. The grid's own width decides, not the screen's.
const GRID_CLASSES = [
  '@min-[30rem]:grid-cols-(--kpi-grid-cols-2)',
  '@min-[45rem]:grid-cols-(--kpi-grid-cols-3)',
  '@min-[60rem]:grid-cols-(--kpi-grid-cols-4)',
  '@min-[75rem]:grid-cols-(--kpi-grid-cols-5)',
  '@min-[90rem]:grid-cols-(--kpi-grid-cols-6)',
];
const CELL_CLASSES = [
  '@min-[30rem]:col-span-(--kpi-cell-span-2)',
  '@min-[45rem]:col-span-(--kpi-cell-span-3)',
  '@min-[60rem]:col-span-(--kpi-cell-span-4)',
  '@min-[75rem]:col-span-(--kpi-cell-span-5)',
  '@min-[90rem]:col-span-(--kpi-cell-span-6)',
];

/**
 * KpiGrid — a row of `KpiCard`s that never leaves a hole. A card needs 14rem, so by the grid's own
 * width (a container query, not the screen's) it fits one column, then two from 30rem, three from
 * 45rem, four from 60rem, five from 75rem and six from 90rem, the most a row holds. The cards
 * spread over as few rows as fit, as evenly as possible with the fuller rows first (seven cards
 * make a row of four and a row of three), and each card of a row takes an equal share of it: the
 * cards of a shorter last row stretch.
 *
 * Each card sits in a cell of its own, which it fills to the row's height. What counts is what
 * `Children.toArray` keeps, so a falsy child (`{showGpu && <KpiCard … />}`) is left out and does not
 * change the layout. A child component that returns `null` is still a child and still takes a cell:
 * leave such a card out with a condition instead.
 */
export const KpiGrid = ({ children, className, ref, ...rest }: KpiGridProps) => {
  const items = Children.toArray(children);
  const layouts = KPI_GRID_STEPS.map(({ columns }) => ({
    columns,
    ...kpiGridLayout(items.length, columns),
  }));
  const gridStyle: Record<string, string> = {};
  for (const { columns, gridColumns } of layouts)
    gridStyle[`--kpi-grid-cols-${columns}`] = `repeat(${gridColumns}, minmax(0, 1fr))`;
  return (
    <div ref={ref} className={clsx('@container', className)} {...rest}>
      <div
        className={clsx('grid grid-cols-1 gap-4', GRID_CLASSES)}
        style={gridStyle as CSSProperties}
      >
        {items.map((item, index) => {
          const cellStyle: Record<string, number> = {};
          for (const { columns, spans } of layouts)
            cellStyle[`--kpi-cell-span-${columns}`] = spans[index]!;
          return (
            <div
              // `toArray` gives every child a key; the index is only the order of the cells.
              key={(typeof item === 'object' && 'key' in item && item.key) || index}
              className={clsx('grid min-w-0', CELL_CLASSES)}
              style={cellStyle as CSSProperties}
            >
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );
};
