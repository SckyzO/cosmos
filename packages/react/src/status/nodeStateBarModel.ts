import type { NodeGridState } from './nodeGridModel';

/** One segment of a `NodeStateBar`: a state and how many nodes are in it. */
export type NodeStateBarSegment = { state: NodeGridState; count: number };

/**
 * The segments a bar draws: the states in their order, each with its count, leaving out a state
 * with no count, a count of zero or less, and one that is not a finite number.
 */
export const nodeStateBarSegments = (
  states: readonly NodeGridState[],
  counts: Readonly<Record<string, number>>
): NodeStateBarSegment[] =>
  states.flatMap((state) => {
    const count = counts[state.id];
    return Number.isFinite(count) && count > 0 ? [{ state, count }] : [];
  });
