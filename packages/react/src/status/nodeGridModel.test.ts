import { describe, expect, it } from 'vitest';
import {
  catalogOf,
  countNodes,
  groupLine,
  headerStatuses,
  legendEntries,
  lookOf,
  markerOf,
  nodeKey,
  stateLook,
  stateOf,
  statusesPresent,
  targetIndex,
  undeclaredIds,
  verticalTarget,
  visibleGroups,
  type Box,
  type NodeGridGroup,
  type NodeGridMarker,
  type NodeGridNode,
  type NodeGridState,
} from './nodeGridModel';
import type { HealthStatus } from './types';

const group = (id: string, statuses: HealthStatus[]): NodeGridGroup => ({
  id,
  label: `Room ${id}`,
  nodes: statuses.map((status, index) => ({ id: `${id}${index}`, status })),
});

const GROUPS = [
  group('a', ['OK', 'CRIT', 'OK', 'WARN']),
  group('b', ['OK', 'OK']),
  group('c', ['UNKNOWN', 'INFO', 'CRIT']),
];

describe('countNodes', () => {
  it('counts every status across the groups', () => {
    expect(countNodes(GROUPS)).toEqual({ OK: 4, WARN: 1, CRIT: 2, UNKNOWN: 1, INFO: 1 });
  });

  it('counts nothing for no groups, and for a group with no nodes', () => {
    const zero = { OK: 0, WARN: 0, CRIT: 0, UNKNOWN: 0, INFO: 0 };
    expect(countNodes([])).toEqual(zero);
    expect(countNodes([group('a', [])])).toEqual(zero);
  });
});

describe('visibleGroups', () => {
  it('keeps every group and node for all, as given', () => {
    expect(visibleGroups(GROUPS, 'all')).toBe(GROUPS);
  });

  it('keeps the nodes that are not OK for alerting, info and unknown included, in order', () => {
    const shown = visibleGroups(GROUPS, 'alerting');
    expect(shown.map((g) => g.nodes.map((n) => n.id))).toEqual([
      ['a1', 'a3'],
      ['c0', 'c1', 'c2'],
    ]);
  });

  it('drops a group with no node left, and answers nothing when every node is OK', () => {
    expect(visibleGroups(GROUPS, 'alerting').map((g) => g.id)).toEqual(['a', 'c']);
    expect(visibleGroups([group('a', ['OK', 'OK'])], 'alerting')).toEqual([]);
  });

  it('leaves the given groups alone', () => {
    const before = JSON.stringify(GROUPS);
    visibleGroups(GROUPS, 'alerting');
    expect(JSON.stringify(GROUPS)).toBe(before);
  });
});

describe('statusesPresent', () => {
  it('lists the statuses in use, worst first', () => {
    expect(statusesPresent(GROUPS)).toEqual(['CRIT', 'WARN', 'UNKNOWN', 'INFO', 'OK']);
    expect(statusesPresent([group('a', ['OK', 'WARN', 'OK'])])).toEqual(['WARN', 'OK']);
    expect(statusesPresent([])).toEqual([]);
  });
});

describe('headerStatuses', () => {
  it('shows critical and warning only above 0, and OK always', () => {
    expect(headerStatuses({ OK: 0, WARN: 0, CRIT: 0, UNKNOWN: 0, INFO: 0 })).toEqual(['OK']);
    expect(headerStatuses({ OK: 77, WARN: 19, CRIT: 40, UNKNOWN: 0, INFO: 0 })).toEqual([
      'CRIT',
      'WARN',
      'OK',
    ]);
    expect(headerStatuses({ OK: 3, WARN: 0, CRIT: 1, UNKNOWN: 2, INFO: 1 })).toEqual([
      'CRIT',
      'UNKNOWN',
      'INFO',
      'OK',
    ]);
  });
});

describe('nodeKey', () => {
  it('tells two nodes of one id apart across groups, and cannot be forged by an id', () => {
    expect(nodeKey('a', 'n1')).not.toBe(nodeKey('b', 'n1'));
    expect(nodeKey('a', 'b,n1')).not.toBe(nodeKey('a,b', 'n1'));
  });
});

// The states of a Slurm layer, and the marker of the federated one.
const STATES: NodeGridState[] = [
  { id: 'idle', label: 'Idle', intent: 'success' },
  { id: 'allocated', label: 'Allocated', intent: 'violet', shape: 'circle' },
  { id: 'drained', label: 'Drained', intent: 'warning', fill: 'hatched' },
  { id: 'off', label: 'Off', intent: 'neutral', fill: 'hollow', shape: 'diamond' },
];
const MARKERS: NodeGridMarker[] = [
  { id: 'hidden', label: 'Error under maintenance', intent: 'danger' },
  { id: 'silenced', label: 'Silenced', intent: 'info' },
];
const CATALOG = catalogOf(STATES, MARKERS);

const node = (id: string, status: HealthStatus, state?: string, marker?: string): NodeGridNode => ({
  id,
  status,
  ...(state === undefined ? {} : { state }),
  ...(marker === undefined ? {} : { marker }),
});

describe('catalogOf', () => {
  it('keeps the states and the markers in the order given, and finds them by id', () => {
    expect(CATALOG.states).toBe(STATES);
    expect(CATALOG.markers).toBe(MARKERS);
    expect(CATALOG.stateById.get('drained')).toBe(STATES[2]);
    expect(CATALOG.markerById.get('silenced')).toBe(MARKERS[1]);
  });

  it('declares nothing when the grid has no states or markers', () => {
    const empty = catalogOf();
    expect(empty.states).toEqual([]);
    expect(empty.markers).toEqual([]);
    expect(empty.stateById.size + empty.markerById.size).toBe(0);
  });
});

describe('stateOf and markerOf', () => {
  it('find the state and the marker a node names, when the grid declares them', () => {
    expect(stateOf(node('n', 'OK', 'idle', 'hidden'), CATALOG)).toBe(STATES[0]);
    expect(markerOf(node('n', 'OK', 'idle', 'hidden'), CATALOG)).toBe(MARKERS[0]);
  });

  it('find nothing for a node that names none, or an id the grid does not declare', () => {
    expect(stateOf(node('n', 'OK'), CATALOG)).toBeUndefined();
    expect(markerOf(node('n', 'OK'), CATALOG)).toBeUndefined();
    expect(stateOf(node('n', 'OK', 'nope', 'nope'), CATALOG)).toBeUndefined();
    expect(markerOf(node('n', 'OK', 'nope', 'nope'), CATALOG)).toBeUndefined();
  });
});

describe('lookOf', () => {
  it("draws a node with a state in its state's look, solid and square by default", () => {
    expect(lookOf(node('n', 'OK', 'idle'), CATALOG)).toEqual({
      kind: 'state',
      intent: 'success',
      fill: 'solid',
      shape: 'square',
    });
    expect(lookOf(node('n', 'WARN', 'drained'), CATALOG)).toEqual({
      kind: 'state',
      intent: 'warning',
      fill: 'hatched',
      shape: 'square',
    });
    expect(lookOf(node('n', 'INFO', 'off'), CATALOG)).toEqual({
      kind: 'state',
      intent: 'neutral',
      fill: 'hollow',
      shape: 'diamond',
    });
  });

  it('ignores `marks` for a node with a state: the state is its whole look', () => {
    expect(lookOf(node('n', 'OK', 'idle'), CATALOG, { OK: 'circle' }).shape).toBe('square');
    expect(lookOf(node('n', 'OK', 'allocated'), CATALOG, { OK: 'diamond' }).shape).toBe('circle');
  });

  it("draws a node with no state, or an undeclared one, in its status's look and mark", () => {
    const status = { kind: 'status', status: 'CRIT', shape: 'square' };
    expect(lookOf(node('n', 'CRIT'), CATALOG)).toEqual(status);
    expect(lookOf(node('n', 'CRIT', 'nope'), CATALOG)).toEqual(status);
    expect(lookOf(node('n', 'CRIT'), catalogOf())).toEqual(status);
    expect(lookOf(node('n', 'WARN', 'nope'), CATALOG, { WARN: 'diamond' })).toEqual({
      kind: 'status',
      status: 'WARN',
      shape: 'diamond',
    });
  });

  it('gives a legend entry the look its nodes have', () => {
    for (const state of STATES) {
      expect(stateLook(state)).toEqual(lookOf(node('n', 'OK', state.id), CATALOG));
    }
  });
});

describe('legendEntries', () => {
  const groups: NodeGridGroup[] = [
    {
      id: 'a',
      label: 'Room A',
      nodes: [
        node('a1', 'OK', 'idle'),
        node('a2', 'WARN', 'drained', 'hidden'),
        node('a3', 'CRIT'),
        node('a4', 'OK', 'idle'),
      ],
    },
    {
      id: 'b',
      label: 'Room B',
      nodes: [node('b1', 'UNKNOWN', 'nope'), node('b2', 'CRIT', undefined, 'hidden')],
    },
  ];

  it('lists every state in its order, 0 included, then the statuses of the nodes with none, then every marker', () => {
    expect(
      legendEntries(groups, CATALOG).map((entry) => [entry.kind, keyOf(entry), entry.count])
    ).toEqual([
      ['state', 'idle', 2],
      ['state', 'allocated', 0],
      ['state', 'drained', 1],
      ['state', 'off', 0],
      // Worst first; the node of an undeclared state is counted by its status.
      ['status', 'CRIT', 2],
      ['status', 'UNKNOWN', 1],
      ['marker', 'hidden', 2],
      ['marker', 'silenced', 0],
    ]);
  });

  it('counts the nodes it is given: the host passes every group, whatever `show` draws', () => {
    const alerting = legendEntries(visibleGroups(groups, 'alerting'), CATALOG);
    const all = legendEntries(groups, CATALOG);
    expect(all.find((entry) => keyOf(entry) === 'idle')?.count).toBe(2);
    expect(alerting.find((entry) => keyOf(entry) === 'idle')?.count).toBe(0);
  });

  it('lists the statuses alone, worst first, for a grid that declares only markers', () => {
    expect(
      legendEntries(groups, catalogOf([], MARKERS)).map((entry) => [keyOf(entry), entry.count])
    ).toEqual([
      ['CRIT', 2],
      ['WARN', 1],
      ['UNKNOWN', 1],
      ['OK', 2],
      ['hidden', 2],
      ['silenced', 0],
    ]);
  });
});

const keyOf = (entry: ReturnType<typeof legendEntries>[number]) =>
  entry.kind === 'state'
    ? entry.state.id
    : entry.kind === 'marker'
      ? entry.marker.id
      : entry.status;

describe('undeclaredIds', () => {
  it('lists the ids the nodes name and the grid does not declare, each once, in the order met', () => {
    const groups: NodeGridGroup[] = [
      {
        id: 'a',
        label: 'Room A',
        nodes: [
          node('a1', 'OK', 'idle', 'hidden'),
          node('a2', 'OK', 'busy'),
          node('a3', 'OK', 'busy', 'muted'),
        ],
      },
      { id: 'b', label: 'Room B', nodes: [node('b1', 'OK', 'gone', 'muted')] },
    ];
    expect(undeclaredIds(groups, CATALOG)).toEqual({
      states: ['busy', 'gone'],
      markers: ['muted'],
    });
  });

  it('finds nothing when every id is declared, or no node names one', () => {
    const none = { states: [], markers: [] };
    expect(undeclaredIds([group('a', ['OK', 'CRIT'])], catalogOf())).toEqual(none);
    expect(
      undeclaredIds(
        [{ id: 'a', label: 'A', nodes: [node('a1', 'OK', 'idle', 'silenced')] }],
        CATALOG
      )
    ).toEqual(none);
  });
});

// A grid of 16px marks, 4px apart, `perRow` to a row, from (0, 0): index = row * perRow + column.
const gridBoxes = (count: number, perRow: number, rtl = false): Box[] =>
  Array.from({ length: count }, (_, index) => {
    const column = index % perRow;
    return {
      top: Math.floor(index / perRow) * 20,
      left: rtl ? (perRow - 1 - column) * 20 : column * 20,
      width: 16,
      height: 16,
    };
  });

describe('verticalTarget', () => {
  it('goes to the mark below and above, in the same column', () => {
    const boxes = gridBoxes(12, 4);
    expect(verticalTarget(boxes, 1, 1)).toBe(5);
    expect(verticalTarget(boxes, 5, 1)).toBe(9);
    expect(verticalTarget(boxes, 9, -1)).toBe(5);
  });

  it('stays still past the first and the last row', () => {
    const boxes = gridBoxes(12, 4);
    expect(verticalTarget(boxes, 2, -1)).toBeUndefined();
    expect(verticalTarget(boxes, 10, 1)).toBeUndefined();
  });

  it('lands on the nearest column when the next row is shorter', () => {
    // 10 marks, 4 to a row: the last row holds columns 0 and 1 only.
    const boxes = gridBoxes(10, 4);
    expect(verticalTarget(boxes, 7, 1)).toBe(9);
    expect(verticalTarget(boxes, 6, 1)).toBe(9);
    expect(verticalTarget(boxes, 4, 1)).toBe(8);
  });

  it('reads the columns from the boxes, whatever the direction the row is laid out in', () => {
    // Right to left: the first mark of a row is at the right.
    const boxes = gridBoxes(8, 4, true);
    expect(boxes[0]!.left).toBeGreaterThan(boxes[3]!.left);
    expect(verticalTarget(boxes, 0, 1)).toBe(4);
    expect(verticalTarget(boxes, 3, 1)).toBe(7);
  });

  it('crosses from one grid to the next, over the label between them', () => {
    // Two grids, the second starting 40px lower than where a row would: a label sits between.
    const first = gridBoxes(6, 3);
    const second = gridBoxes(3, 3).map((box) => ({ ...box, top: box.top + 60 }));
    const boxes = [...first, ...second];
    expect(verticalTarget(boxes, 4, 1)).toBe(7);
    expect(verticalTarget(boxes, 7, -1)).toBe(4);
  });

  it('breaks a tie toward the earlier mark in reading order', () => {
    // The origin sits half way between two marks of the row below.
    const boxes: Box[] = [
      { top: 0, left: 10, width: 16, height: 16 },
      { top: 20, left: 0, width: 16, height: 16 },
      { top: 20, left: 20, width: 16, height: 16 },
    ];
    expect(verticalTarget(boxes, 0, 1)).toBe(1);
  });

  it('answers nothing for a mark that does not exist', () => {
    expect(verticalTarget([], 0, 1)).toBeUndefined();
  });
});

describe('targetIndex', () => {
  const none = () => {
    throw new Error('the boxes are only read for ArrowUp and ArrowDown');
  };

  it('moves along the line with the arrows, without reading a box', () => {
    expect(targetIndex('ArrowRight', 3, 10, 'ltr', none)).toBe(4);
    expect(targetIndex('ArrowLeft', 3, 10, 'ltr', none)).toBe(2);
  });

  it('swaps the arrows along the line in right to left', () => {
    expect(targetIndex('ArrowLeft', 3, 10, 'rtl', none)).toBe(4);
    expect(targetIndex('ArrowRight', 3, 10, 'rtl', none)).toBe(2);
  });

  it('stops at the ends of the grid', () => {
    expect(targetIndex('ArrowRight', 9, 10, 'ltr', none)).toBe(9);
    expect(targetIndex('ArrowLeft', 0, 10, 'ltr', none)).toBe(0);
    expect(targetIndex('ArrowLeft', 9, 10, 'rtl', none)).toBe(9);
  });

  it('goes to the first and the last mark of the whole grid with Home and End', () => {
    expect(targetIndex('Home', 6, 10, 'ltr', none)).toBe(0);
    expect(targetIndex('End', 6, 10, 'rtl', none)).toBe(9);
  });

  it('follows the visual column with ArrowUp and ArrowDown, and stops at the first and last row', () => {
    const boxes = gridBoxes(8, 4);
    expect(targetIndex('ArrowDown', 1, 8, 'ltr', () => boxes)).toBe(5);
    expect(targetIndex('ArrowUp', 5, 8, 'rtl', () => boxes)).toBe(1);
    expect(targetIndex('ArrowUp', 1, 8, 'ltr', () => boxes)).toBe(1);
    expect(targetIndex('ArrowDown', 5, 8, 'ltr', () => boxes)).toBe(5);
  });

  it('does not handle the other keys', () => {
    for (const key of ['Enter', ' ', 'Tab', 'a', 'PageDown', 'Escape']) {
      expect(targetIndex(key, 1, 10, 'ltr', none)).toBeUndefined();
    }
  });
});

describe('groupLine', () => {
  const rack: NodeGridGroup = {
    id: 'r1',
    label: 'Rack 1',
    nodes: [
      node('n1', 'OK', 'idle'),
      node('n2', 'WARN', 'drained', 'hidden'),
      node('n3', 'CRIT'),
      node('n4', 'INFO', 'off'),
      node('n5', 'WARN', 'drained'),
      node('n6', 'OK'),
      node('n7', 'UNKNOWN', 'nope'),
      node('n8', 'CRIT', 'allocated'),
    ],
  };
  const read = (line: ReturnType<typeof groupLine>) => [
    line.size,
    ...line.entries.map((entry) => [keyOf(entry), entry.count]),
  ];

  it('counts every node, then the ones that are not OK by state in the legend order, then by status', () => {
    expect(read(groupLine(rack, CATALOG))).toEqual([
      8,
      // A state holds the nodes that name it and are not OK, whatever their status.
      ['allocated', 1],
      ['drained', 2],
      ['off', 1],
      // Then the nodes with no state, or an undeclared one, worst first.
      ['CRIT', 1],
      ['UNKNOWN', 1],
    ]);
  });

  it('leaves out the OK nodes, and the states and statuses with no node', () => {
    const quiet: NodeGridGroup = {
      id: 'r2',
      label: 'Rack 2',
      nodes: [node('m1', 'OK', 'idle'), node('m2', 'OK', 'allocated'), node('m3', 'OK')],
    };
    expect(read(groupLine(quiet, CATALOG))).toEqual([3]);
    expect(read(groupLine({ ...quiet, nodes: [] }, CATALOG))).toEqual([0]);
  });

  it('counts by status alone, worst first, when the grid declares no states', () => {
    expect(
      read(groupLine(group('a', ['OK', 'WARN', 'CRIT', 'INFO', 'CRIT']), catalogOf()))
    ).toEqual([5, ['CRIT', 2], ['WARN', 1], ['INFO', 1]]);
  });
});
