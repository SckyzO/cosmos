import { describe, expect, it } from 'vitest';
import { frenchLabels } from '../locales/fr/frenchLabels';
import { NODE_STATE_BAR_LABELS } from './labels';
import type { NodeGridState } from './nodeGridModel';
import { nodeStateBarSegments } from './nodeStateBarModel';

const STATES: NodeGridState[] = [
  { id: 'idle', label: 'Idle', intent: 'success', fill: 'hollow' },
  { id: 'mixed', label: 'Mixed', intent: 'success', fill: 'half' },
  { id: 'alloc', label: 'Allocated', intent: 'success' },
  { id: 'down', label: 'Down', intent: 'danger', fill: 'hatched' },
];

describe('nodeStateBarSegments', () => {
  it('keeps the order of the states, not the order of the counts', () => {
    const segments = nodeStateBarSegments(STATES, { down: 1, idle: 6, mixed: 4 });
    expect(segments.map(({ state, count }) => [state.id, count])).toEqual([
      ['idle', 6],
      ['mixed', 4],
      ['down', 1],
    ]);
  });

  it('leaves out a state with no count, a zero, a negative or a non-finite count', () => {
    const segments = nodeStateBarSegments(STATES, {
      idle: 0,
      mixed: -2,
      alloc: Number.NaN,
      down: Number.POSITIVE_INFINITY,
    });
    expect(segments).toEqual([]);
  });

  it('ignores a count for a state the bar does not declare', () => {
    expect(nodeStateBarSegments(STATES, { drained: 3 })).toEqual([]);
  });
});

describe('nodeStateBar labels', () => {
  it('names the bar by its states and counts', () => {
    const { count, summary } = NODE_STATE_BAR_LABELS;
    expect(summary([count('Idle', 6), count('Mixed', 4)])).toBe('Idle 6, Mixed 4');
    const fr = frenchLabels.nodeStateBar;
    expect(fr.summary([fr.count('Inactif', 6), fr.count('Mixte', 4)])).toBe('Inactif 6, Mixte 4');
    expect(fr.empty).toBe('Aucun nœud');
  });
});
