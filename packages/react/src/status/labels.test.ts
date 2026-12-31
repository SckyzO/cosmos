import { describe, expect, it } from 'vitest';
import { frenchLabels } from '../locales/fr/frenchLabels';
import { NODE_GRID_LABELS } from './labels';

describe('nodeGrid.node', () => {
  it("names a node by its name and its status, 0.10.1's names character for character", () => {
    expect(NODE_GRID_LABELS.node('node-07', 'Critical')).toBe('node-07, Critical');
    expect(frenchLabels.nodeGrid.node('node-07', 'Critique')).toBe('node-07, Critique');
  });

  it('says the marker after the state', () => {
    expect(NODE_GRID_LABELS.node('c017', 'Maintenance', 'error under maintenance')).toBe(
      'c017, Maintenance, error under maintenance'
    );
    expect(frenchLabels.nodeGrid.node('c017', 'Maintenance', 'erreur en maintenance')).toBe(
      'c017, Maintenance, erreur en maintenance'
    );
  });

  it("says a node's extra words last, with or without a marker", () => {
    for (const { node } of [{ node: NODE_GRID_LABELS.node }, frenchLabels.nodeGrid]) {
      expect(node('web-01', 'Critical', undefined, 'last reading 2 h ago')).toBe(
        'web-01, Critical, last reading 2 h ago'
      );
      expect(node('c017', 'Maintenance', 'flagged', 'last reading 2 h ago')).toBe(
        'c017, Maintenance, flagged, last reading 2 h ago'
      );
    }
  });
});

describe('nodeGrid.groupSize', () => {
  it('says how many nodes a group holds', () => {
    expect([0, 1, 24].map(NODE_GRID_LABELS.groupSize)).toEqual(['0 nodes', '1 node', '24 nodes']);
    expect([0, 1, 24].map(frenchLabels.nodeGrid.groupSize)).toEqual([
      '0 nœud',
      '1 nœud',
      '24 nœuds',
    ]);
  });
});
