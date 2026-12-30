import { clsx } from 'clsx';
import { Children, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import {
  KPI_CELL_CLASSES,
  KPI_GRID_CLASSES,
  KPI_GRID_COLUMNS,
  kpiGridLayout,
  type KpiGridMaxColumns,
  type KpiGridMinCardWidth,
} from './kpiGridModel';

export type { KpiGridMaxColumns, KpiGridMinCardWidth } from './kpiGridModel';

export type KpiGridProps = ComponentPropsWithRef<'div'> & {
  /** The cards: one cell each. See the component's note on what counts as a card. */
  children: ReactNode;
  /**
   * The narrowest a card gets, in whole rem from `8rem` to `14rem` (default). The grid takes one
   * column more each time its width holds one more card and its 1rem gap: with `10rem`, two
   * columns from 22rem, three from 33rem, four from 44rem. For small cards (a state, a short
   * figure) that should stay on one row in a narrow column; the card's own content has to fit.
   */
  minCardWidth?: KpiGridMinCardWidth;
  /**
   * The most cards a row holds, from 1 to 6 (default). The width still decides under it, and the
   * rows stay full: five cards with `maxColumns={3}` make a row of three and a row of two.
   */
  maxColumns?: KpiGridMaxColumns;
};

/**
 * KpiGrid — a row of `KpiCard`s that never leaves a hole. A card needs 14rem by default
 * (`minCardWidth`), so by the grid's own width (a container query, not the screen's) it fits one
 * column, then two from 30rem, three from 45rem, four from 60rem, five from 75rem and six from
 * 90rem, the most a row holds (`maxColumns` lowers it). The cards
 * spread over as few rows as fit, as evenly as possible with the fuller rows first (seven cards
 * make a row of four and a row of three), and each card of a row takes an equal share of it: the
 * cards of a shorter last row stretch.
 *
 * Each card sits in a cell of its own, which it fills to the row's height. What counts is what
 * `Children.toArray` keeps: a `false`, `null` or `undefined` child takes no cell, and the rows are
 * laid out for the cards that remain. `0` and `''` are kept, so `{count > 0 && <KpiCard … />}` is
 * the safe form. A child component that returns `null` is still a child and still takes a cell:
 * leave such a card out with a condition instead.
 *
 * The grid is a container with inline-size containment, so it needs a definite width: in a
 * shrink-to-fit parent (a flex item without `flex-1`, `w-fit`, an inline block) it collapses.
 */
export const KpiGrid = ({
  children,
  minCardWidth = '14rem',
  maxColumns = 6,
  className,
  ref,
  ...rest
}: KpiGridProps) => {
  const items = Children.toArray(children);
  const layouts = KPI_GRID_COLUMNS.map((columns) => ({
    columns,
    ...kpiGridLayout(items.length, Math.min(columns, maxColumns)),
  }));
  const gridStyle: Record<string, string> = {};
  for (const { columns, gridColumns } of layouts)
    gridStyle[`--kpi-grid-cols-${columns}`] = `repeat(${gridColumns}, minmax(0, 1fr))`;
  return (
    <div ref={ref} className={clsx('@container', className)} {...rest}>
      <div
        className={clsx('grid grid-cols-1 gap-4', KPI_GRID_CLASSES[minCardWidth])}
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
              className={clsx('grid min-w-0 grid-cols-1', KPI_CELL_CLASSES[minCardWidth])}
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
