import { clsx } from 'clsx';
import type { ComponentPropsWithRef } from 'react';
import { stateLook, type NodeGridState } from './nodeGridModel';
import { NodeGridMarkGlyph, type MarkSize } from './NodeGridMarkGlyph';

export type StateMarkSize = MarkSize;

export type StateMarkProps = Omit<ComponentPropsWithRef<'span'>, 'children' | 'aria-hidden'> & {
  /**
   * The state to draw: one a `NodeGrid` declares, as it is, or its look alone (a `MarkStyle`).
   * `solid` and `square` when it names no fill or no shape, as on the grid.
   */
  state: Pick<NodeGridState, 'intent' | 'fill' | 'shape'>;
  /**
   * The box the mark is drawn in: `sm` 10px, `md` 12px, `lg` 14px, the icon sizes of a `Badge` of
   * the same name, or `xl` 16px, the size of the grid's own marks. Default `md`.
   */
  size?: StateMarkSize;
};

const BOX: Record<StateMarkSize, string> = {
  sm: 'size-2.5',
  md: 'size-3',
  lg: 'size-3.5',
  xl: 'size-4',
};

/**
 * StateMark — one state of a `NodeGrid` as a small mark: its color, its fill and its shape, as the
 * grid draws them. For a list, a legend of your own or a table that names the states of a map.
 *
 * The box is the same for every state, so the texts beside the marks line up. The colors stay in
 * forced colors, as the grid's do: they are the data.
 *
 * It is hidden from assistive technology: write the state's label in the text beside it.
 */
export const StateMark = ({ state, size = 'md', className, ...rest }: StateMarkProps) => (
  <span
    {...rest}
    aria-hidden="true"
    className={clsx('inline-grid shrink-0 place-items-center', BOX[size], className)}
  >
    <NodeGridMarkGlyph look={stateLook(state)} size={size} />
  </span>
);
