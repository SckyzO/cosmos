import type { ReactNode } from 'react';
import type { DataAttributes } from '../ui/dataAttributes';
import type { Intent } from '../ui/intent';
import { SEVERITY_ORDER, type HealthCounts } from './health';
import type { HealthStatus } from './types';

/**
 * One node: a host, a rack unit, a pod. Drawn as one mark. Its `data-*` attributes go on that mark,
 * the button with `onNodeSelect`.
 */
export type NodeGridNode = DataAttributes & {
  /** Unique in its group. It is what the node is called without a `label`. */
  id: string;
  /** Decides the header counts, what `show` draws and the status legend, with or without a `state`. */
  status: HealthStatus;
  /** What the node is called. Default: its `id`. */
  label?: string;
  /** More for the tooltip, under the status: a reason, a metric. Plain text, the tooltip is not interactive. */
  detail?: ReactNode;
  /**
   * `true` leaves the status line out of the tooltip, for a `detail` that says the status itself,
   * such as a list of reasons with their marks. The line stays when `detail` draws nothing (`''`,
   * `null`, `false`, `[]`). The node's name says the status all the same. Default `false`.
   */
  detailReplacesStatus?: boolean;
  /**
   * More for the node's name, said last: "web-01, Critical, last reading 2 h ago". It is not drawn,
   * so put it in `detail` too, or only a screen reader gets it.
   */
  nameDetail?: string;
  /**
   * The id of one of the grid's `states`. The node takes its look and is named by its label
   * ("c017, Maintenance"); `status` still decides the counts, `show` and the status legend.
   */
  state?: string;
  /** The id of one of the grid's `markers`: a dot at the centre of the mark, named after the state. */
  marker?: string;
};

/** A group of nodes with a label above it: a room, a rack, a cluster. */
export type NodeGridGroup = {
  /** Unique among the groups. */
  id: string;
  /** The heading above the nodes, which names their list. */
  label: string;
  /** The nodes, in the order drawn. */
  nodes: NodeGridNode[];
  /**
   * With `groupLayout="wrap"`, the group takes a line of its own, across the whole width: the
   * big groups of a fleet, which the small ones should not share a line with. Without it, the
   * group shares its line with the next ones at an equal width. No effect with `stack`.
   */
  wide?: boolean;
};

/** Which nodes are drawn. */
export type NodeGridShow = 'all' | 'alerting';

/** How the groups are laid out: one under the other, or side by side when they fit. */
export type NodeGridGroupLayout = 'stack' | 'wrap';

/** The shape of a mark. */
export type NodeGridMark = 'square' | 'diamond' | 'circle';

/**
 * The color of a state or a marker: a meaning from `Intent`, or one of five category colors that
 * carry none: `teal`, `violet`, `orange`, `pink`, `indigo`. `brand` is left out: the accent can be
 * red, green or amber, and a state in it would pass for a status.
 */
export type NodeGridIntent =
  | Extract<Intent, 'neutral' | 'info' | 'success' | 'warning' | 'danger'>
  | 'teal'
  | 'violet'
  | 'orange'
  | 'pink'
  | 'indigo';

/**
 * How a mark is filled: with its color, with stripes of it, its lower half, or not at all, inside a
 * border of it, solid (`hollow`) or dashed (`dashed`). A dashed square and a dashed circle are
 * smaller; a dashed diamond keeps the same 10px side, without its corners.
 */
export type NodeGridFill = 'solid' | 'hatched' | 'half' | 'hollow' | 'dashed';

/**
 * A state of the app's own (maintenance, drained, powered off), declared once on the grid and named
 * by its nodes. It is the whole look of its nodes and the word of their name; their `status` still
 * decides the counts, `show` and the status legend.
 */
export type NodeGridState = {
  /** What the `state` of a node names. */
  id: string;
  /** Said in a node's name and tooltip, written in the legend and the group counts. */
  label: string;
  /** The color of its mark. */
  intent: NodeGridIntent;
  /** Default `solid`. */
  fill?: NodeGridFill;
  /** Default `square`. `marks` does not apply to a node with a state: the state is its whole look. */
  shape?: NodeGridMark;
};

/** A dot at the centre of a node's mark, on top of its state: an error under a maintenance. */
export type NodeGridMarker = {
  /** What the `marker` of a node names. */
  id: string;
  /** Said after the state in a node's name: "c017, Maintenance, error under maintenance". */
  label: string;
  /** The color of the dot. */
  intent: NodeGridIntent;
};

/** The states and the markers a grid declares, in the order given and by id. */
export type NodeGridCatalog = {
  states: readonly NodeGridState[];
  markers: readonly NodeGridMarker[];
  stateById: ReadonlyMap<string, NodeGridState>;
  markerById: ReadonlyMap<string, NodeGridMarker>;
};

export const catalogOf = (
  states: readonly NodeGridState[] = [],
  markers: readonly NodeGridMarker[] = []
): NodeGridCatalog => ({
  states,
  markers,
  stateById: new Map(states.map((state) => [state.id, state])),
  markerById: new Map(markers.map((marker) => [marker.id, marker])),
});

/** The state a node names, when the grid declares it. */
export const stateOf = (node: NodeGridNode, catalog: NodeGridCatalog) =>
  node.state === undefined ? undefined : catalog.stateById.get(node.state);

/** The marker a node carries, when the grid declares it. */
export const markerOf = (node: NodeGridNode, catalog: NodeGridCatalog) =>
  node.marker === undefined ? undefined : catalog.markerById.get(node.marker);

/** How a mark is drawn: in the color of a status, or in the intent and the fill of a state. */
export type NodeGridLook =
  | { kind: 'status'; status: HealthStatus; shape: NodeGridMark }
  | { kind: 'state'; intent: NodeGridIntent; fill: NodeGridFill; shape: NodeGridMark };

/** The look of the nodes of a state, and of its legend entry: `solid` and `square` by default. */
export const stateLook = (
  state: Pick<NodeGridState, 'intent' | 'fill' | 'shape'>
): NodeGridLook => ({
  kind: 'state',
  intent: state.intent,
  fill: state.fill ?? 'solid',
  shape: state.shape ?? 'square',
});

/** The look of a status, in the shape `marks` gives it: a square unless it is listed. */
export const statusLook = (
  status: HealthStatus,
  marks?: Partial<Record<HealthStatus, NodeGridMark>>
): NodeGridLook => ({ kind: 'status', status, shape: marks?.[status] ?? 'square' });

/**
 * The look of a node: its state's, or its status's when it names no state or one the grid does
 * not declare. Never both, so two looks never land on one mark.
 */
export const lookOf = (
  node: NodeGridNode,
  catalog: NodeGridCatalog,
  marks?: Partial<Record<HealthStatus, NodeGridMark>>
): NodeGridLook => {
  const state = stateOf(node, catalog);
  return state ? stateLook(state) : statusLook(node.status, marks);
};

/** An entry of the legend, or of a group's line, with how many nodes are in it. */
export type NodeGridEntry =
  | { kind: 'state'; state: NodeGridState; count: number }
  | { kind: 'status'; status: HealthStatus; count: number }
  | { kind: 'marker'; marker: NodeGridMarker; count: number };

// How many of `nodes` are in each declared state and carry each declared marker, and, for the
// nodes with no declared state, how many have each status.
const tally = (nodes: Iterable<NodeGridNode>, catalog: NodeGridCatalog) => {
  const states = new Map(catalog.states.map((state) => [state.id, 0]));
  const markers = new Map(catalog.markers.map((marker) => [marker.id, 0]));
  const statuses: HealthCounts = { OK: 0, WARN: 0, CRIT: 0, UNKNOWN: 0, INFO: 0 };
  for (const node of nodes) {
    const state = stateOf(node, catalog);
    if (state) states.set(state.id, (states.get(state.id) ?? 0) + 1);
    else statuses[node.status] += 1;
    const marker = markerOf(node, catalog);
    if (marker) markers.set(marker.id, (markers.get(marker.id) ?? 0) + 1);
  }
  return { states, markers, statuses };
};

/**
 * The entries of the legend of a grid that declares states or markers: every state in the order
 * given, 0 included; then the status of the nodes that have no state, worst first; then every
 * marker, 0 included. Each counts the nodes of `groups`: the host's groups, as the header counts
 * them, whatever `show` leaves out. A legend that lists the same entries from one minute to the
 * next stays in place on a live screen.
 */
export const legendEntries = (
  groups: readonly NodeGridGroup[],
  catalog: NodeGridCatalog
): NodeGridEntry[] => {
  const counts = tally(
    groups.flatMap((group) => group.nodes),
    catalog
  );
  return [
    ...catalog.states.map((state) => ({
      kind: 'state' as const,
      state,
      count: counts.states.get(state.id) ?? 0,
    })),
    ...SEVERITY_ORDER.filter((status) => counts.statuses[status] > 0).map((status) => ({
      kind: 'status' as const,
      status,
      count: counts.statuses[status],
    })),
    ...catalog.markers.map((marker) => ({
      kind: 'marker' as const,
      marker,
      count: counts.markers.get(marker.id) ?? 0,
    })),
  ];
};

/**
 * What the line of a group says after its label: how many nodes it holds, then how many of its
 * nodes that are not OK are in each state, in the legend's order, and in each status, worst first,
 * for the ones with no state. A state of OK nodes is quiet and not listed, as `show="alerting"`
 * leaves OK nodes out, and an entry with no node is left out. Counted over the group as given,
 * whatever `show` hides, as the header is.
 */
export const groupLine = (
  group: NodeGridGroup,
  catalog: NodeGridCatalog
): { size: number; entries: NodeGridEntry[] } => {
  const counts = tally(
    group.nodes.filter((node) => node.status !== 'OK'),
    catalog
  );
  return {
    size: group.nodes.length,
    entries: [
      ...catalog.states.flatMap((state) => {
        const count = counts.states.get(state.id) ?? 0;
        return count > 0 ? [{ kind: 'state' as const, state, count }] : [];
      }),
      ...SEVERITY_ORDER.filter((status) => counts.statuses[status] > 0).map((status) => ({
        kind: 'status' as const,
        status,
        count: counts.statuses[status],
      })),
    ],
  };
};

/**
 * The state and marker ids the nodes name and the grid does not declare, each once, in the order
 * met. The host's bug: those nodes are drawn and named by their status, and the grid warns.
 */
export const undeclaredIds = (
  groups: readonly NodeGridGroup[],
  catalog: NodeGridCatalog
): { states: string[]; markers: string[] } => {
  const states = new Set<string>();
  const markers = new Set<string>();
  for (const group of groups) {
    for (const node of group.nodes) {
      if (node.state !== undefined && !catalog.stateById.has(node.state)) states.add(node.state);
      if (node.marker !== undefined && !catalog.markerById.has(node.marker)) {
        markers.add(node.marker);
      }
    }
  }
  return { states: [...states], markers: [...markers] };
};

/** How many nodes there are of each status, in every group, whatever `show` hides. */
export const countNodes = (groups: readonly NodeGridGroup[]): HealthCounts => {
  const counts: HealthCounts = { OK: 0, WARN: 0, CRIT: 0, UNKNOWN: 0, INFO: 0 };
  for (const group of groups) {
    for (const node of group.nodes) counts[node.status] += 1;
  }
  return counts;
};

/**
 * The groups to draw. `alerting` keeps the nodes that are not OK (warning, critical, unknown and
 * info alike) and drops the group left with none. New objects when it filters, the given ones
 * otherwise. The order of groups and of nodes is the host's: it can mean a place in a room.
 */
export const visibleGroups = (
  groups: readonly NodeGridGroup[],
  show: NodeGridShow
): readonly NodeGridGroup[] => {
  if (show === 'all') return groups;
  return groups
    .map((group) => ({ ...group, nodes: group.nodes.filter((node) => node.status !== 'OK') }))
    .filter((group) => group.nodes.length > 0);
};

/** The statuses present in `groups`, worst first: the entries of a legend. */
export const statusesPresent = (groups: readonly NodeGridGroup[]): HealthStatus[] => {
  const counts = countNodes(groups);
  return SEVERITY_ORDER.filter((status) => counts[status] > 0);
};

/**
 * The statuses of the header counts, worst first. OK always shows, so the header is never blank
 * and "0 OK" reads as what it is; the others show only above 0.
 */
export const headerStatuses = (counts: HealthCounts): HealthStatus[] =>
  SEVERITY_ORDER.filter((status) => status === 'OK' || counts[status] > 0);

/** Identifies a node across groups: two rooms can both have a "node-01". */
export const nodeKey = (groupId: string, nodeId: string): string =>
  JSON.stringify([groupId, nodeId]);

/** The box of a mark on screen, as `getBoundingClientRect` gives it. */
export type Box = Pick<DOMRectReadOnly, 'top' | 'left' | 'width' | 'height'>;

/**
 * The mark one row down (`step` 1) or up (`step` -1) from `from`, in the same visual column: the
 * mark of that row whose centre is nearest to the centre of `from`, the first in reading order
 * among equals. Rows are read from the boxes, since the grid wraps with the width it has, and
 * the groups' labels between two grids do not count. `undefined` when there is no row that way.
 */
export const verticalTarget = (
  boxes: readonly Box[],
  from: number,
  step: 1 | -1
): number | undefined => {
  const origin = boxes[from];
  if (!origin) return undefined;
  const tolerance = origin.height / 2;
  const centre = origin.left + origin.width / 2;
  // Marks of the same row differ by a sub-pixel at most: half a mark apart is another row.
  const beyond = (box: Box) =>
    step === 1 ? box.top > origin.top + tolerance : box.top < origin.top - tolerance;
  let rowTop: number | undefined;
  for (const box of boxes) {
    if (!beyond(box)) continue;
    if (rowTop === undefined || (step === 1 ? box.top < rowTop : box.top > rowTop)) {
      rowTop = box.top;
    }
  }
  if (rowTop === undefined) return undefined;
  let best: number | undefined;
  let bestDistance = Infinity;
  for (const [index, box] of boxes.entries()) {
    if (Math.abs(box.top - rowTop) > tolerance) continue;
    const distance = Math.abs(box.left + box.width / 2 - centre);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  }
  return best;
};

/**
 * Where the key sends the focus, as an index into the marks in reading order, or `undefined` for
 * a key the grid does not handle. A key that cannot go further, the last mark and ArrowRight,
 * answers `from` itself: the grid stops the key, nothing moves. The arrows along the line follow
 * the reading direction (ArrowLeft is the next mark in `rtl`); ArrowUp and ArrowDown follow the
 * visual column, read from `boxes`, which is only asked for when one of them is pressed. Home and
 * End go to the first and the last mark of the whole grid.
 */
export const targetIndex = (
  key: string,
  from: number,
  count: number,
  direction: 'ltr' | 'rtl',
  boxes: () => readonly Box[]
): number | undefined => {
  const last = count - 1;
  const forward = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const backward = direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
  switch (key) {
    case forward:
      return Math.min(from + 1, last);
    case backward:
      return Math.max(from - 1, 0);
    case 'ArrowDown':
      return verticalTarget(boxes(), from, 1) ?? from;
    case 'ArrowUp':
      return verticalTarget(boxes(), from, -1) ?? from;
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return undefined;
  }
};
