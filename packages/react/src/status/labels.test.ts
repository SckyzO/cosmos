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
});
