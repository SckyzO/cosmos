import { clsx } from 'clsx';
import { CheckCircle } from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { directionOf } from '../hooks/direction';
import { isProductionBuild } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { FloatingPanel } from '../ui/FloatingPanel';
import { SectionLabel } from '../ui/SectionLabel';
import {
  HEALTH_STATUS_LABELS,
  NODE_GRID_LABELS,
  STATUS_BADGE_LABELS,
  type NodeGridLabels,
} from './labels';
import {
  catalogOf,
  groupLine,
  countNodes,
  headerStatuses,
  legendEntries,
  lookOf,
  markerOf,
  nodeKey,
  stateLook,
  stateOf,
  statusLook,
  statusesPresent,
  targetIndex,
  undeclaredIds,
  visibleGroups,
  type NodeGridEntry,
  type NodeGridGroup,
  type NodeGridGroupLayout,
  type NodeGridIntent,
  type NodeGridLook,
  type NodeGridMark,
  type NodeGridMarker,
  type NodeGridNode,
  type NodeGridShow,
  type NodeGridState,
} from './nodeGridModel';
import { STATUS_DOT, type HealthStatus } from './types';

export type NodeGridProps = {
  /** The nodes by group, a group being a room, a rack, a cluster. Drawn in the order given. */
  groups: NodeGridGroup[];
  /**
   * `all` draws every node. `alerting` draws the ones that are not OK, as an operations card does
   * when the healthy ones are only a number; the header still counts them, and a group with
   * nothing to show is left out. Default `all`.
   */
  show?: NodeGridShow;
  /**
   * The shape of the mark of each status: `square`, `diamond` or `circle`. Every status is a
   * square unless it is listed, so a grid is read by its colors and its names alone until the
   * host picks shapes that tell the statuses apart without them.
   */
  marks?: Partial<Record<HealthStatus, NodeGridMark>>;
  /**
   * The states of the app's own that the nodes may name with `state` (maintenance, drained,
   * powered off), in the order the legend lists them: a label, an `intent`, a `fill` and a
   * `shape`. A node with a state takes its look and is named by its label ("c017, Maintenance");
   * its `status` still decides the header counts, `show` and the status legend.
   */
  states?: readonly NodeGridState[];
  /**
   * The markers the nodes may carry with `marker`: a dot at the centre of the mark, on top of its
   * state, said after it in the node's name. Listed after the states in the legend.
   */
  markers?: readonly NodeGridMarker[];
  /** A title at the start of the header. */
  title?: ReactNode;
  /**
   * The counts at the end of the header: "40 CRIT 19 WARN 77 OK". They come from every node, also
   * the ones `show` leaves out. Critical, warning, unknown and info appear only above 0, OK
   * always. Default `true`.
   */
  showCounts?: boolean;
  /**
   * A legend under the groups, each entry with its mark. One entry per status drawn by default.
   * With `states` or `markers`: every state, in its order, then the status of the nodes that have
   * no state, worst first, then every marker, each with how many nodes are in it ("Maintenance
   * 12"), 0 included, counted over every node as the header is. Default `false`.
   */
  legend?: boolean;
  /**
   * After each group's label: how many nodes it holds ("384 nodes", `labels.groupSize`) and, for
   * its nodes that are not OK, how many are in each state, in the legend's order (each status,
   * worst first, for the nodes with no state), each with its mark: "3 Maintenance", "2 CRIT".
   * Counted over the group as given, as the header is, whatever `show` hides. Default `false`.
   */
  showGroupCounts?: boolean;
  /**
   * `stack` (default): one group under the other, each across the whole width. `wrap`: a group
   * marked `wide` takes a line of its own, across the whole width; the others share lines at equal
   * widths, as many to a line as their 9rem minimum allows, and wrap their marks inside their
   * share. The arrow keys move as the marks are drawn, into the group beside or below.
   */
  groupLayout?: NodeGridGroupLayout;
  /**
   * `true` (default) draws the grid on a card of its own. `false` drops the border, the
   * background, the corners and the outer padding, for a grid placed in a card of the host's: the
   * header, the groups, the legend and the tooltip stay, and the marks keep 4px around them for
   * the focus ring. The host's card is expected in the panel color, `--color-bg-panel`, which is
   * the color of the ring that sets a marker off from its mark.
   */
  card?: boolean;
  /**
   * The texts it writes (the grid's name, the legend, the empty states, a node's name, a group's
   * size), over `LabelsProvider`'s `nodeGrid` and the English defaults. The status in full
   * ("node-07, Critical") is the provider's `healthStatus`, the word after each count ("40 CRIT")
   * its `statusBadge`.
   */
  labels?: Partial<NodeGridLabels>;
  /**
   * Makes each node a button. Enter, Space or a click calls it with the node and its group.
   * Without it a node is not interactive: hovering or focusing it only shows its tooltip.
   */
  onNodeSelect?: (node: NodeGridNode, group: NodeGridGroup) => void;
  /**
   * What is said when there is nothing to draw. Default "All nodes healthy" with `show="alerting"`
   * and "No nodes" otherwise, or when there is no node at all.
   */
  emptyMessage?: ReactNode;
  /** Height past which the groups scroll inside the card, the header and the legend staying in view. */
  maxHeight?: number | string;
  /** Accessible name of the grid. Default `labels.grid`, "Node health". */
  ariaLabel?: string;
  className?: string;
};

// The color of a count written as text: a step darker than the mark, for 4.5:1 on the card.
const COUNT_TEXT: Record<HealthStatus, string> = {
  OK: 'text-[var(--color-text-secondary)]',
  WARN: 'text-amber-700 dark:text-amber-400',
  CRIT: 'text-red-700 dark:text-red-400',
  UNKNOWN: 'text-[var(--color-text-secondary)]',
  INFO: 'text-blue-700 dark:text-blue-400',
};

// Every node sits in a 16px box, whatever its shape, so the grid keeps its rhythm: the shapes
// are drawn inside it. A diamond is a 10px square turned, 14px across its corners.
const MARK_SHAPE: Record<NodeGridMark, string> = {
  square: 'size-4 rounded-xs',
  circle: 'size-3.5 rounded-full',
  diamond: 'size-2.5 rotate-45 rounded-xs',
};

// The color of a state or a marker, as a fill and as a border: the step of each intent that
// reaches 3:1 on the card in the four themes (WCAG 1.4.11). `danger`, `info` and `neutral` are
// the status colors of CRIT, INFO and UNKNOWN.
const INTENT_FILL: Record<NodeGridIntent, string> = {
  success: 'bg-green-600 dark:bg-green-500',
  warning: 'bg-amber-600 dark:bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  neutral: 'bg-gray-500 dark:bg-gray-400',
  teal: 'bg-teal-600 dark:bg-teal-500',
  violet: 'bg-violet-500',
};

const INTENT_BORDER: Record<NodeGridIntent, string> = {
  success: 'border-green-600 dark:border-green-500',
  warning: 'border-amber-600 dark:border-amber-500',
  danger: 'border-red-500',
  info: 'border-blue-500',
  neutral: 'border-gray-500 dark:border-gray-400',
  teal: 'border-teal-600 dark:border-teal-500',
  violet: 'border-violet-500',
};

// Stripes at 135°, 3px of the color and 2px of what is behind the mark (the card, or Canvas in
// forced colors), so a stripe reads as well as a solid mark. A diamond is a square turned by 45°:
// its stripes are drawn at 90° to land at 135° too. Stripes carry no direction: they do not mirror.
const STRIPES_135 = '[mask-image:repeating-linear-gradient(135deg,#000_0_3px,transparent_3px_5px)]';
const HATCH: Record<NodeGridMark, string> = {
  square: STRIPES_135,
  circle: STRIPES_135,
  diamond: '[mask-image:repeating-linear-gradient(90deg,#000_0_3px,transparent_3px_5px)]',
};

const paintOf = (look: NodeGridLook) => {
  if (look.kind === 'status') return STATUS_DOT[look.status];
  // A border and not an inset shadow, which forced colors would drop.
  if (look.fill === 'hollow') return clsx('border-2', INTENT_BORDER[look.intent]);
  return clsx(INTENT_FILL[look.intent], look.fill === 'hatched' && HATCH[look.shape]);
};

// A mark is decorative: the node's name, the tooltip or the text of the legend says the status.
// Its color is the data, so forced colors leave it alone, as they leave a color swatch: they
// would paint it in the card's color, and the system palette has no color for a status.
const Mark = ({ look }: { look: NodeGridLook }) => (
  <span
    aria-hidden="true"
    className={clsx(
      'block shrink-0 forced-color-adjust-none',
      MARK_SHAPE[look.shape],
      paintOf(look)
    )}
  />
);

// A marker: a 6px dot at the centre of the 16px box, inside a 1.5px ring of the card's color that
// sets it off from the mark under it, whatever the mark's shape and fill. The centre stays inside
// a diamond and clear of the focus ring. In forced colors the card is Canvas, and so is the ring.
const MarkerDot = ({ intent }: { intent: NodeGridIntent }) => (
  <span
    aria-hidden="true"
    className={clsx(
      'absolute inset-0 m-auto size-2.25 rounded-full border-[1.5px] border-[var(--color-bg-panel)] forced-color-adjust-none forced-colors:border-[Canvas]',
      INTENT_FILL[intent]
    )}
  />
);

// The mark of a legend entry: what the nodes of that entry look like, a marker's dot alone.
const Swatch = ({ entry, marks }: { entry: NodeGridEntry; marks: NodeGridProps['marks'] }) => {
  if (entry.kind === 'marker') {
    return (
      <span className="relative block size-4 shrink-0">
        <MarkerDot intent={entry.marker.intent} />
      </span>
    );
  }
  return (
    <Mark
      look={entry.kind === 'state' ? stateLook(entry.state) : statusLook(entry.status, marks)}
    />
  );
};

const entryKey = (entry: NodeGridEntry) =>
  entry.kind === 'state'
    ? entry.state.id
    : entry.kind === 'marker'
      ? entry.marker.id
      : entry.status;

// In a wrap, a group that is not wide takes an equal share of its line (flex 1 1 0), and no less
// than 9rem: room for its line, a label and a size such as "fn_management 4 nodes", and for seven
// marks on a row. Never more than the grid itself, so a narrow grid does not scroll sideways.
const WRAP_SHARE = 'min-w-[min(9rem,100%)] flex-1';

const NODE_ATTR = 'data-node';

const nodeOf = (target: EventTarget | null): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>(`[${NODE_ATTR}]`) : null;

const NODE_BOX =
  'focus-visible:focus-indicator relative inline-grid size-4 place-items-center rounded-sm focus-visible:z-10';

/**
 * NodeGrid — one mark per node, in a grid for each group, with the counts above.
 *
 * Built for a fleet: the "Node Health" card of a monitoring dashboard, a room of racks, hundreds
 * of nodes in a glance. A node is a 16px mark, a square unless `marks` gives its status another
 * shape, 4px from the next; the grid wraps with the width it has and follows the reading
 * direction. `show="alerting"` draws only the nodes that need a look.
 *
 * The grid is one tab stop. The arrow keys move across it: left and right in reading order (the
 * other way round in right to left), up and down by the visual column, which is read from where
 * the marks are drawn, since the wrapping depends on the width; Home and End go to the first and
 * last node. Hovering or focusing a node shows a tooltip with its name, its status and its
 * `detail`; Escape hides it. Each node is named in words ("node-07, Critical"), so no status
 * rests on its color.
 *
 * An app with states of its own (maintenance, drained, powered off) declares them in `states`,
 * each with a label, an intent, a fill (solid, hatched, hollow) and a shape, and a node names one
 * with `state`: it takes its look and its label ("c017, Maintenance"), while its `status` still
 * decides the counts and `show`. `markers` adds a dot at the centre of a mark, said in the name.
 */
export const NodeGrid = ({
  groups,
  show = 'all',
  marks,
  states,
  markers,
  title,
  showCounts = true,
  legend = false,
  showGroupCounts = false,
  groupLayout = 'stack',
  card = true,
  labels: ownLabels,
  onNodeSelect,
  emptyMessage,
  maxHeight,
  ariaLabel,
  className,
}: NodeGridProps) => {
  const labels = useLabels('nodeGrid', NODE_GRID_LABELS, ownLabels);
  const statuses = useLabels('healthStatus', HEALTH_STATUS_LABELS);
  const counted = useLabels('statusBadge', STATUS_BADGE_LABELS);
  const bodyRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const tipId = `${baseId}-tip`;
  // The node that is the tab stop, by key; the first one until a node is focused.
  const [active, setActive] = useState<string | null>(null);
  // The node the tooltip is on, by key: where the pointer is, else where the focus is.
  const [shown, setShown] = useState<string | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const hoverRef = useRef<HTMLElement | null>(null);
  const focusRef = useRef<HTMLElement | null>(null);

  const counts = useMemo(() => countNodes(groups), [groups]);
  const drawn = useMemo(() => visibleGroups(groups, show), [groups, show]);
  const entries = useMemo(
    () =>
      new Map(
        drawn.flatMap((group) =>
          group.nodes.map((node) => [nodeKey(group.id, node.id), { group, node }] as const)
        )
      ),
    [drawn]
  );

  const catalog = useMemo(() => catalogOf(states, markers), [states, markers]);
  // A legend that counts: the grid names states or markers of its own.
  const declares = catalog.states.length > 0 || catalog.markers.length > 0;
  // Without states or markers, as ever: the statuses drawn, no counts. With them, every entry
  // with its count, over every node of `groups`. Computed when the data changes, not on a hover.
  const legendItems = useMemo(
    (): readonly NodeGridEntry[] =>
      !legend
        ? []
        : declares
          ? legendEntries(groups, catalog)
          : statusesPresent(drawn).map((status) => ({ kind: 'status', status, count: 0 })),
    [legend, declares, groups, drawn, catalog]
  );
  // The line of each group, by id, counted over the group as the host gave it, not over the
  // nodes `show` kept.
  const lines = useMemo(
    () =>
      showGroupCounts
        ? new Map(groups.map((group) => [group.id, groupLine(group, catalog)]))
        : undefined,
    [showGroupCounts, groups, catalog]
  );

  // A node that names a state or a marker the grid does not declare is the host's bug. It is
  // drawn and named by its status, so the map stays whole, and the grid says so once.
  const warned = useRef(false);
  useEffect(() => {
    if (isProductionBuild || warned.current) return;
    const unknown = undeclaredIds(groups, catalog);
    if (unknown.states.length === 0 && unknown.markers.length === 0) return;
    warned.current = true;
    const ids = [
      ...unknown.states.map((id) => `state "${id}"`),
      ...unknown.markers.map((id) => `marker "${id}"`),
    ];
    console.warn(
      `Cosmos: NodeGrid nodes name ${ids.join(', ')}, which the grid's \`states\` and ` +
        '`markers` do not declare. A node with an undeclared state is drawn and named by its ' +
        'status, and an undeclared marker is left out.'
    );
  }, [groups, catalog]);

  const word = (status: HealthStatus) => statuses[status];
  // What a node is said to be: its state's label, or its status in full.
  const stateText = (node: NodeGridNode) => stateOf(node, catalog)?.label ?? word(node.status);
  const nameOf = (node: NodeGridNode) =>
    labels.node(node.label ?? node.id, stateText(node), markerOf(node, catalog)?.label);
  const entryText = (entry: NodeGridEntry) =>
    entry.kind === 'state'
      ? entry.state.label
      : entry.kind === 'marker'
        ? entry.marker.label
        : word(entry.status);

  const tabStop =
    active !== null && entries.has(active) ? active : (entries.keys().next().value ?? null);
  const shownEntry = shown === null ? undefined : entries.get(shown);

  const sync = () => {
    const next = hoverRef.current ?? focusRef.current;
    anchorRef.current = next;
    setShown(next?.dataset.key ?? null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const node = nodeOf(event.target);
    if (!node || event.altKey || event.ctrlKey || event.metaKey) return;
    const nodes = Array.from(
      bodyRef.current?.querySelectorAll<HTMLElement>(`[${NODE_ATTR}]`) ?? []
    );
    const from = nodes.indexOf(node);
    const to = targetIndex(event.key, from, nodes.length, directionOf(bodyRef.current), () =>
      nodes.map((element) => element.getBoundingClientRect())
    );
    if (to === undefined) return;
    event.preventDefault();
    nodes[to]?.focus();
  };

  const empty = drawn.length === 0;
  const healthy = show === 'alerting' && Object.values(counts).some((count) => count > 0);
  const shownState = shownEntry && stateOf(shownEntry.node, catalog);
  const shownMarker = shownEntry && markerOf(shownEntry.node, catalog);

  return (
    <div
      role="group"
      aria-label={ariaLabel ?? labels.grid}
      className={clsx(
        'min-w-0',
        // Without a card, the parts are spaced by the gap: 12px from a separator to the marks,
        // with the 4px the body keeps for the focus ring.
        card
          ? 'overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)]'
          : 'grid gap-2',
        className
      )}
    >
      {(title || showCounts) && (
        <div
          className={clsx(
            'flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[var(--color-border)]',
            card ? 'px-4 py-3' : 'px-1 pb-3'
          )}
        >
          {title && (
            <p className="m-0 text-sm font-semibold text-[var(--color-text-primary)]">
              <bdi>{title}</bdi>
            </p>
          )}
          {showCounts && (
            <p className="m-0 ms-auto flex flex-wrap gap-x-3 text-xs font-semibold tabular-nums [word-spacing:0.15em]">
              {headerStatuses(counts).map((status) => (
                <span key={status} className={COUNT_TEXT[status]}>
                  {/* Isolated, and read in the direction of its own words: "40 CRIT" stays in this order in a right-to-left line, and a word in Arabic puts the number after it. */}
                  <bdi>
                    {counts[status]} {counted[status]}
                  </bdi>
                </span>
              ))}
            </p>
          )}
        </div>
      )}
      <div
        ref={bodyRef}
        // The page reads the nodes in a list: each group is a `ul` named by its label, each node
        // an `li`. A `role="grid"` would promise rows and columns, and they are not there: the
        // marks wrap with the width, so no row is the same twice. The arrow keys move the focus
        // across the marks as they are drawn (a roving tab stop, as in a toolbar), and a list
        // reads in browse mode with no keys of ours.
        onKeyDown={onKeyDown}
        onMouseOver={(event) => {
          const node = nodeOf(event.target);
          if (node === hoverRef.current) return;
          hoverRef.current = node;
          sync();
        }}
        onMouseLeave={() => {
          hoverRef.current = null;
          sync();
        }}
        onFocus={(event) => {
          const node = nodeOf(event.target);
          if (!node) return;
          focusRef.current = node;
          setActive(node.dataset.key ?? null);
          sync();
        }}
        onBlur={() => {
          focusRef.current = null;
          sync();
        }}
        className={clsx(
          'overflow-y-auto',
          card ? 'px-4 py-3' : 'p-1',
          // `items-start`: a group as tall as its own content, not stretched to the tallest of
          // its line, which would push its marks down under a taller line of counts.
          groupLayout === 'wrap' ? 'flex flex-wrap items-start gap-x-6 gap-y-3' : 'grid gap-3'
        )}
        style={{ maxHeight }}
      >
        {empty ? (
          <p className="m-0 flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
            {healthy && (
              <CheckCircle
                aria-hidden="true"
                className="size-4 shrink-0 text-green-600 dark:text-green-400"
              />
            )}
            {emptyMessage ?? (healthy ? labels.allHealthy : labels.noNodes)}
          </p>
        ) : (
          drawn.map((group) => {
            const labelId = `${baseId}-${group.id}`;
            const label = (
              <SectionLabel>
                <span id={labelId}>
                  <bdi>{group.label}</bdi>
                </span>
              </SectionLabel>
            );
            const line = lines?.get(group.id);
            return (
              <div
                key={group.id}
                className={clsx(
                  'grid gap-1.5',
                  groupLayout === 'wrap' && (group.wide ? 'basis-full' : WRAP_SHARE)
                )}
              >
                {line ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {label}
                    <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-secondary)] tabular-nums">
                      <span>
                        <bdi>{labels.groupSize(line.size)}</bdi>
                      </span>
                      {line.entries.map((entry) => (
                        <span
                          key={`${entry.kind}-${entryKey(entry)}`}
                          className="inline-flex items-center gap-1.5"
                        >
                          <Swatch entry={entry} marks={marks} />
                          {/* "3 Maintenance", "2 CRIT": isolated, as the header's counts are. */}
                          <bdi>
                            {entry.count}{' '}
                            {entry.kind === 'status' ? counted[entry.status] : entryText(entry)}
                          </bdi>
                        </span>
                      ))}
                    </p>
                  </div>
                ) : (
                  label
                )}
                <ul
                  role="list"
                  aria-labelledby={labelId}
                  className="m-0 flex list-none flex-wrap gap-1 p-0"
                >
                  {group.nodes.map((node) => {
                    const key = nodeKey(group.id, node.id);
                    const props = {
                      [NODE_ATTR]: '',
                      'data-key': key,
                      'aria-label': nameOf(node),
                      'aria-describedby': shown === key ? tipId : undefined,
                      tabIndex: key === tabStop ? 0 : -1,
                    };
                    const marker = markerOf(node, catalog);
                    const mark = (
                      <>
                        <Mark look={lookOf(node, catalog, marks)} />
                        {marker && <MarkerDot intent={marker.intent} />}
                      </>
                    );
                    return (
                      <li key={node.id} className="flex">
                        {onNodeSelect ? (
                          <button
                            type="button"
                            {...props}
                            onClick={() => onNodeSelect(node, group)}
                            className={clsx(NODE_BOX, 'cursor-pointer')}
                          >
                            {mark}
                          </button>
                        ) : (
                          // A picture with a name, as the marks of a heartbeat strip are: it only
                          // answers to focus and hover, with the tooltip.
                          <span role="img" {...props} className={NODE_BOX}>
                            {mark}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </div>
      {legendItems.length > 0 && (
        <ul
          role="list"
          aria-label={labels.legend}
          className={clsx(
            'm-0 flex list-none flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-text-secondary)]',
            card ? 'px-4 pb-3' : 'px-1',
            // Under a scrolling box the legend needs a line of its own.
            maxHeight !== undefined && 'border-t border-[var(--color-border)] pt-3'
          )}
        >
          {legendItems.map((entry) => (
            <li
              key={`${entry.kind}-${entryKey(entry)}`}
              className="inline-flex items-center gap-1.5"
            >
              <Swatch entry={entry} marks={marks} />
              {declares ? (
                // "Maintenance 12", isolated as the header's counts are.
                <bdi>
                  {entryText(entry)} <span className="tabular-nums">{entry.count}</span>
                </bdi>
              ) : (
                entryText(entry)
              )}
            </li>
          ))}
        </ul>
      )}
      <FloatingPanel
        id={tipId}
        open={shownEntry !== undefined}
        onClose={() => {
          hoverRef.current = null;
          focusRef.current = null;
          sync();
        }}
        triggerRef={anchorRef}
        moveFocus={false}
        placement={{ side: 'top', align: 'center', offset: 8 }}
        role="tooltip"
        className="pointer-events-none w-max max-w-xs rounded-lg bg-gray-900 px-3 py-2 text-xs leading-relaxed text-white shadow-[0_0_20px_rgba(0,0,0,0.35)] dark:bg-gray-700"
      >
        {shownEntry && (
          <>
            <span className="block font-semibold">
              <bdi>{shownEntry.node.label ?? shownEntry.node.id}</bdi>
            </span>
            <span className="block text-gray-300">
              {shownState ? <bdi>{shownState.label}</bdi> : word(shownEntry.node.status)}
            </span>
            {shownMarker && (
              <span className="block text-gray-300">
                <bdi>{shownMarker.label}</bdi>
              </span>
            )}
            {shownEntry.node.detail && (
              <span className="block text-gray-300">{shownEntry.node.detail}</span>
            )}
          </>
        )}
      </FloatingPanel>
    </div>
  );
};
