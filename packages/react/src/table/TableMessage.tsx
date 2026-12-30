import { useRef, type ReactNode } from 'react';
import { useElementWidth } from '../hooks/useElementWidth';

// The 1rem of the message cell's `px-4`, on both sides.
const CELL_PADDING = '2rem';

/**
 * The error or the empty state of a DataTable, in the cell that spans every column. Centred on what
 * shows of the table, not on the cell: in a table wider than its box, the middle of the cell can be
 * out of view. It is as wide as the scrolling area and sticks to its start edge, so it stays put
 * while the table scrolls sideways under it. In a table that fits, that is the whole cell.
 *
 * Internal to the package, not exported.
 */
export const TableMessage = ({ children }: { children: ReactNode }) => {
  // The scrolling area, the table's parent. Found from here: React runs the effects of a child
  // before it attaches its parent's refs, so DataTable's own ref is still empty on the first mount.
  const scrollerRef = useRef<HTMLElement | null>(null);
  const width = useElementWidth(scrollerRef);
  return (
    <div
      ref={(node) => {
        scrollerRef.current = node?.closest('table')?.parentElement ?? null;
      }}
      className="inset-s-4 sticky flex max-w-full justify-center"
      style={width ? { width: `calc(${width}px - ${CELL_PADDING})` } : undefined}
    >
      {children}
    </div>
  );
};
