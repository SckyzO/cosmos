import { clsx } from 'clsx';
import { useLabels } from '../labels/labelsContext';
import { NODE_STATE_BAR_LABELS, type NodeStateBarLabels } from './labels';
import { nodeGridStateClass } from './nodeGridLook';
import type { NodeGridState } from './nodeGridModel';
import { nodeStateBarSegments } from './nodeStateBarModel';

export type NodeStateBarProps = {
  /**
   * The states, in the order their segments are drawn: the same list a `NodeGrid` takes, so a
   * segment looks like the marks of its state (colour, stripes, half, hollow, dashed).
   */
  states: readonly NodeGridState[];
  /** How many nodes are in each state, by state id. A state with no count, or zero, is not drawn. */
  counts: Readonly<Record<string, number>>;
  /** The texts it writes, over `LabelsProvider`'s `nodeStateBar` and the English defaults. */
  labels?: Partial<NodeStateBarLabels>;
  /** As wide as its parent by default: a `max-w-*` class caps it. */
  className?: string;
};

/**
 * NodeStateBar — how a set of nodes splits between states, in one horizontal bar: a segment per
 * state, as long as its share of the nodes, drawn with the look of the state's marks in a
 * `NodeGrid`. A partition's line in a table, a rack's footer, the head of a card.
 *
 * The bar is one image for assistive technology, named by its states and their counts in order
 * (`Idle 6, Mixed 4`). Write the counts next to it when the reader needs the numbers: a segment
 * has no tooltip.
 */
export const NodeStateBar = ({
  states,
  counts,
  labels: ownLabels,
  className,
}: NodeStateBarProps) => {
  const labels = useLabels('nodeStateBar', NODE_STATE_BAR_LABELS, ownLabels);
  const segments = nodeStateBarSegments(states, counts);
  const name =
    segments.length === 0
      ? labels.empty
      : labels.summary(segments.map(({ state, count }) => labels.count(state.label, count)));
  return (
    <div
      role="img"
      aria-label={name}
      className={clsx(
        'flex h-3 w-full gap-0.5 overflow-hidden rounded-full',
        // With no node, the bar is an empty track, so it still holds its place.
        segments.length === 0 && 'bg-gray-100 dark:bg-gray-800',
        className
      )}
    >
      {segments.map(({ state, count }) => (
        // A basis of 0 shares the width by count alone, whatever border the look draws inside; the
        // minimum keeps one node visible.
        <span
          key={state.id}
          data-state={state.id}
          className="min-w-1 basis-0"
          style={{ flexGrow: count }}
        >
          <span
            // The colour is the data: forced colors leave it alone, as they leave NodeGrid's marks.
            className={clsx('block size-full forced-color-adjust-none', nodeGridStateClass(state))}
          />
        </span>
      ))}
    </div>
  );
};
