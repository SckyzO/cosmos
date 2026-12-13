# Spec — NodeGrid: states of the app's own, fills and markers

> Status: approved (2026-12-13). Issue #685.

## Intent

The BlueBanquise UI draws its cluster map (488 hosts, five layers) with a local `ClusterMap`,
because `NodeGrid` knows five statuses, one color per status and no second encoding but the shape.
This change lets a grid declare the states of its app (a name, a color, a fill, a shape), lets a
node carry one of them and a marker, and adds the three layout options the map needs. The app then
drops its grid code and keeps only the adapter that turns hosts into nodes.

All of it is opt-in. A grid rendered with 0.10.1's props looks, reads and moves as in 0.10.1: same
marks, same names, same keyboard. The one exception is forced-colors mode, where today's marks
vanish: that is a bug, fixed in a commit of its own.

### What changes from the issue

- **States are declared once, on the grid** (`states`, `markers`), and a node names one by id. The
  issue put an `appearance` object on every node and a separate `legendItems` list. Declared once,
  the legend draws exactly what the nodes show, NodeGrid counts the nodes of each state (the legend,
  the group lines) instead of the app counting them a second time, and a node carries a string, not
  an object.
- **The state's label is said in place of the status word, not after it**: "c017, Maintenance",
  not "c017, Info, Maintenance". After it, the two often say the same thing twice ("Critical,
  Critical" on the alerts layer) or add a word that misleads ("Info" for a maintenance). The status
  still decides the counts and `show`; the legend, which lists every state with its count, is where
  a state meets its number. No `statusText`: a reason for one node goes in `detail`.
- **The color is an `intent` from a closed list**, not a token name or a class (see
  [Colors](#colors)).
- **`pattern` becomes `fill`**: `solid`, `hatched` or `hollow`. "ring" next to the shape `circle`
  read as a shape, and a hollow square or diamond is just as possible.
- **The marker sits at the centre of the mark**, not in a corner (see
  [Drawing at 16px](#drawing-at-16px)).
- **Three props the issue did not list**, which the switch needs (see
  [ClusterMap, item by item](#clustermap-item-by-item)): `showGroupCounts`, `groupLayout`, `card`.

## API

### `NodeGridNode`, two optional fields

```ts
type NodeGridNode = {
  // …every 0.10.1 field, unchanged: id, status, label, detail
  /**
   * The id of one of the grid's `states`. The node takes its look and is named by its label
   * ("c017, Maintenance"); `status` still decides the counts, `show` and the status legend.
   */
  state?: string;
  /** The id of one of the grid's `markers`: a dot at the centre of the mark, named after the state. */
  marker?: string;
};
```

### `NodeGridProps`, five optional props

```ts
type NodeGridProps = {
  // …every 0.10.1 prop, unchanged
  /** The states the nodes may name, in the order the legend lists them. */
  states?: readonly NodeGridState[];
  /** The markers the nodes may carry, listed after the states in the legend. */
  markers?: readonly NodeGridMarker[];
  /**
   * After each group's label: how many nodes it holds and, for its nodes that are not OK, how many
   * are in each state (each status, without `states`), with its mark. Default `false`.
   */
  showGroupCounts?: boolean;
  /**
   * `stack` (default): one group under the other, each across the whole width, as in 0.10.1.
   * `wrap`: a group marked `wide` takes a line of its own; the others share lines at equal widths.
   */
  groupLayout?: 'stack' | 'wrap';
  /**
   * `true` (default) draws the grid on a card of its own, as in 0.10.1. `false` drops the border,
   * the background, the corners and the outer padding, for a grid placed in a card of the host's.
   */
  card?: boolean;
};

/** A meaning from `Intent`, or `teal` or `violet`, category colors that carry none. */
type NodeGridIntent =
  Extract<Intent, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> | 'teal' | 'violet';

/** How a mark is filled: with its color, with stripes of it, or not at all, inside a border of it. */
type NodeGridFill = 'solid' | 'hatched' | 'hollow';

type NodeGridState = {
  id: string;
  /** Said in a node's name and tooltip, written in the legend and the group counts. */
  label: string;
  intent: NodeGridIntent;
  /** Default `solid`. */
  fill?: NodeGridFill;
  /** Default `square`. `marks` does not apply to a node with a state: the state is its whole look. */
  shape?: NodeGridMark;
};

type NodeGridMarker = {
  id: string;
  /** Said after the state in a node's name: "c017, Maintenance, error under maintenance". */
  label: string;
  intent: NodeGridIntent;
};
```

The four types are exported with the others of `status/`.

- `intent` follows the Component API rule: the five intents mean what they mean everywhere, and
  `teal` and `violet` are category colors, documented next to them, as `violet` is on
  `EventCalendar`. `brand` is left out: the accent can be red, green or amber, and a state in
  `brand` would then pass for a status.
- `shape` lives on the state because a legend entry must draw what the nodes of its state look like.
  A shape taken from the status (`marks`) would give a state two looks as soon as its nodes have two
  statuses.
- `status` stays required on every node, for the reason the issue gives: the header counts,
  `show="alerting"` and the status legend keep their meaning, and the type still catches a node
  without one. The nodes of one state should share a status; NodeGrid does not check it.
- A node that names a state or a marker the grid does not declare is drawn with its status's mark
  and named with its status word, and NodeGrid warns once, in development builds only, as
  `useControllableState` does for a mode switch. A wrong id is the host's bug; it must not blank the
  map.

### Labels

Two new keys of `NodeGridLabels`, English in `status/labels.ts`, French in
`locales/fr/frenchLabels.ts`. The name had its comma written in place; with three parts, the order
and the punctuation belong to the language.

| Key         | Value                         | English                                                           | French               |
| ----------- | ----------------------------- | ----------------------------------------------------------------- | -------------------- |
| `node`      | `(name, status, marker) => …` | "node-07, Critical", "c017, Maintenance, error under maintenance" | the same             |
| `groupSize` | `(count) => …`                | "1 node", "24 nodes"                                              | "1 nœud", "24 nœuds" |

`status` in `node` is the state's label when the node has one, its `healthStatus` label otherwise,
so the default gives 0.10.1's names character for character. The labels of states, markers, groups
and nodes, and `detail`, are app text, passed in. A count next to a word ("3 Maintenance" on a group
line) is written as the header writes "40 CRIT" today, in a `<bdi>`.

## Behavior

- **Counts and `show`.** Unchanged: the header counts the statuses of every node, and `alerting`
  draws the nodes that are not OK, whatever their state.
- **Name and tooltip.** A node reads the same in both: its label, its state (or status), its marker.
  The tooltip writes the marker's label on a line of its own under the state, then `detail`.
- **Legend.** Without `states` or `markers`, as in 0.10.1: one entry per status drawn, no counts.
  With `states` or `markers` (a grid that declares only markers still needs an entry for its dot)
  and `legend`: every declared state, in its order, 0 included; then the status of any node that has
  no state, worst first; then every declared marker, its dot alone as the swatch. Each entry carries
  how many nodes are in it and reads "Maintenance 12". The counts cover every node of `groups`, like
  the header, whatever `show` leaves out; the host passes the groups it draws, so it is the count of
  the nodes drawn. A legend that lists the same states from one minute to the next stays in place
  on a live screen, and a 0 there is news ("Error 0").
- **Group counts.** `showGroupCounts` writes on the line of each group's label its `groupSize`,
  then its nodes that are not OK by state, in the legend's order (by status, worst first, in the
  `statusBadge` words, for the nodes without one), each with its mark. Like the header, they count
  the group as given, whatever `show` hides. A state of OK nodes is quiet and not listed: the rule
  of `show="alerting"`. The list keeps its name, the group's label.
- **Wrap layout.** A group marked `wide` (`NodeGridGroup.wide`) takes a line of its own, across the
  whole width: the big groups of a fleet. Every other group shares lines at equal widths (flex
  `1 1 0`), as many to a line as fit at 9rem or more each, the room for its label, its size and a
  few marks, and wraps its marks inside its share. Each group is as tall as what it holds. 0.11.0
  sized a group by its marks on one line instead: in a 707px map body the four small groups of
  the BlueBanquise cluster (2, 4, 26 and 8 hosts) then took two lines, and at 1920px one of them
  still sat alone on a line. Equal shares keep them on one line, as `ClusterMap` did. The keyboard
  is unchanged: left and right in reading order, on to the next group; up and down by the column
  as drawn, which can lead into the group beside.
- **`card={false}`.** The header, the groups, the legend and the tooltip stay; only the frame goes.
  The marks keep 4px around them, the reach of the focus ring and its halo, which the groups' scroll
  box would clip otherwise.

## Colors

`intent` maps to whole Tailwind class names written out in NodeGrid's source, which the app's
`@source` already scans, as `INTENT_STYLE` does. A token name turned into `var(--color-…)` fails
twice: Tailwind emits a theme variable only when a utility uses it (the reason
`tailwind-tokens.css` keeps its status colors `static`), and one value cannot hold a step per theme.
A class string from the host would bypass the palette and the contrast check, and break the
class-order rule: the default fill and the host's would land on the same mark. The look comes from
the state or from the status, never both: `state ? INTENT_FILL[state.intent] : STATUS_DOT[status]`.

Each intent takes the step that reaches 3:1 on `--color-bg-panel` in the four themes (WCAG 1.4.11),
measured from Tailwind 4.3's values and the themes' own grays:

| `intent`  | light, sand | dark, deep-blue | light | sand | dark | deep-blue |
| --------- | ----------- | --------------- | ----- | ---- | ---- | --------- |
| `success` | green-600   | green-500       | 3.22  | 3.14 | 8.29 | 7.17      |
| `warning` | amber-600   | amber-500       | 3.19  | 3.12 | 8.59 | 7.43      |
| `danger`  | red-500     | red-500         | 3.82  | 3.73 | 4.82 | 4.17      |
| `info`    | blue-500    | blue-500        | 3.76  | 3.68 | 4.90 | 4.24      |
| `neutral` | gray-500    | gray-400        | 4.84  | 5.41 | 7.30 | 6.13      |
| `teal`    | teal-600    | teal-500        | 3.66  | 3.57 | 7.60 | 6.58      |
| `violet`  | violet-500  | violet-500      | 4.40  | 4.30 | 4.19 | 3.62      |

`danger`, `info` and `neutral` are the `STATUS_DOT` classes of CRIT, INFO and UNKNOWN. `success` and
`warning` take the 600 step in the light themes, where `green-500` and `amber-500` reach 2.22 and
2.15 on white: a new API does not ship under the bar. The default OK and WARN fills move to the same
steps in a fix of their own, released with this change (see [Decided](#decided)), so a `success`
state and a plain OK node look the same in every theme.

`teal` and `violet` are the two hues furthest from the five intents in every theme; sky and indigo,
which the map uses today, sit close to `info`'s blue. Under a red-green deficiency some marks still
look alike (violet and `info`, `teal` and `neutral` in the dark themes): a color never carries a
state alone. Two states of one layer that everyone must tell apart at a glance differ by fill or by
shape; the name always says it.

No faded look and no step under 3:1. The map's faded unknown (gray-400 at 55%) and its pale "not a
Slurm node" (gray-200) become `neutral` solid and `neutral` hollow. A hollow mark is the quiet one:
mostly card, with a border that still reads.

## Drawing at 16px

Every node keeps its 16px box and its 4px gap, and every shape its size: a 16px square, a 14px
circle, a 10px square turned for the diamond.

- `solid`: the background, as today.
- `hatched`: the solid mark under a mask of stripes at 135°, 3px of color and 2px of gap, about four
  stripes across a square. The gaps show what is behind (the card, the host's card with
  `card={false}`, `Canvas` in forced colors), so a stripe reads as well as the mark itself: 3:1 or
  more by the table above. The map's stripes, card color at 45% over the fill, reach 1.5:1 on its
  drained amber. The stripes do not mirror in right to left: they carry no direction. A diamond's
  stripes are drawn at 90°: the mask turns with the square, so they land at 135° like the others.
- `hollow`: no background, a 2px border of the color. A border and not an inset box shadow, which
  forced colors drop; `HealthMatrix` draws its unknown ring the same way.
- **Marker**: a 6px dot at the centre of the box, set off from the mark by a 1.5px ring of the card
  color. The centre suits the three shapes and the three fills, stays inside the box and clear of
  the focus ring, and is where the map draws it today at 14px. A corner dot would float outside a
  diamond and sit under the focus ring.

## Forced colors

Forced colors repaint backgrounds and borders in the system colors, at paint time, and drop box
shadows and gradients: every NodeGrid mark is painted in the card's color today, and the grid shows
nothing but the focus ring. The marks and the marker take `forced-color-adjust: none`, as a color
swatch does (the case Tailwind gives for the utility): in this component the color is the data, and
the system palette has no color to tell a critical node from a healthy one. The marker's ring takes
`Canvas` under `forced-colors:`. The marks keep the steps of the app's theme, which hold 3:1 on a
Canvas of the same lightness; a dark app under a light contrast theme can drop under it on its
lightest steps, and the name still says the state. The default marks get the same fix, in its own
`fix` commit, and so do `HealthDot` and the dots and squares of `HealthMatrix`, legends included,
which paint their status the same way and vanish for the same reason.

## Contrast checks

axe's `color-contrast` checks text only, so the theme passes never looked at a mark. A hidden story
draws every intent in each fill, and its play function asserts, with `expectGraphicContrast` from
`storybook-helpers.ts`, that each solid mark and each marker dot reaches 3:1 on what is behind it;
that a hollow mark's border and a hatched mark's fill are the solid one's color; and that each mark
has `forced-color-adjust: none`. The story tests run it in dark and the contrast pass in light, sand
and deep-blue, so every PR checks the four themes. The new text (the group lines, the legend counts)
is `--color-text-secondary`, under axe like the rest.

## ClusterMap, item by item

| What `ClusterMap` does                                                                    | `NodeGrid` 0.10.1                                            | With this spec                                                                                                  |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Five layers: what a cell says changes with the layer                                      | One status per node                                          | The app builds `groups` and `states` per layer; `mapLayers.ts` stays. In the app, by design                     |
| Twelve states over the layers                                                             | Five statuses                                                | `states`, each node keeping a status. Closed                                                                    |
| Idle, mixed and allocated told apart                                                      | One color per status                                         | `intent`: `teal` and `violet` for mixed and allocated (sky and indigo today). Closed                            |
| Maintenance and drained hatched                                                           | —                                                            | `fill: 'hatched'`. Closed                                                                                       |
| Power off as a ring, never an error color                                                 | —                                                            | `fill: 'hollow'`, `neutral`, status INFO. Closed                                                                |
| Unknown faded, "not a Slurm node" pale                                                    | UNKNOWN in gray                                              | `neutral` solid and `neutral` hollow, at 3:1. Changed on purpose                                                |
| A dot for an error under maintenance                                                      | —                                                            | `markers` and `marker`, the dot still at the centre. Closed                                                     |
| Legend: every state of the layer with its count of hosts drawn, 0 included, and the dot's | The statuses drawn, no counts                                | `legend` with `states`. Closed; under the groups instead of above                                               |
| Group header: name, host count, notable states with count and swatch                      | The name                                                     | `showGroupCounts`, `labels.groupSize` for "384 hosts". Closed; "3 Maintenance" where it wrote "3 maintenance"   |
| Big groups full width, small ones side by side, each in a box                             | One under the other                                          | `groupLayout="wrap"`, the big groups `wide`, the others at equal widths. Closed, without the boxes              |
| Inside the app's card, under a header with a layer switch and a subtitle                  | A card of its own; `title` is a `<p>`, no place for a switch | `card={false}`. Closed                                                                                          |
| One tooltip, a row per source, then "fn_gpu · rack 3 · click to open"                     | Label, status, `detail`                                      | The rows go in `detail`, as spans in two columns. In the app; anchored above the node, dark, not at the pointer |
| One tab stop, arrows, Home, End                                                           | Yes, right to left too                                       | Unchanged. Closed                                                                                               |
| A click: the host page, a toast for a viewer, or `onHostClick`                            | `onNodeSelect(node, group)`                                  | Unchanged; the role logic stays in the app. Closed                                                              |
| Names: "c017, Maintenance, error under maintenance", "mg1, OK"                            | "node-07, Critical"                                          | The same names. One marker label serves the name and the legend: one of the two changes case. Closed            |
| The grid named "Cluster map, Federated layer"                                             | `ariaLabel`                                                  | Closed                                                                                                          |
| Each group named "fn_compute, 384 hosts"                                                  | Each list named by the group's label                         | Named "fn_compute", the size written beside it. Changed                                                         |
| Memoized cells: a tick or a pointer move redraws only the cells that changed              | Every node renders again when the tooltip moves              | Measured first, see [Not in this change](#not-in-this-change)                                                   |
| A 400 ms color transition, a cell that zooms on hover                                     | —                                                            | Not ported: decoration                                                                                          |
| The groups in order, big first; the Slurm page passes its own                             | Drawn in the order given                                     | In the app                                                                                                      |

## Migrating the BlueBanquise UI

Once 0.11.0 is out:

1. `mapLayers.ts` keeps the layers, `cellState`, `hostRows` and its words, and trades its classes
   (`STATE_CLASS`, `HATCH`, `HIDDEN_ERROR`) for one `NodeGridState[]` per layer, a status per state,
   and the federated marker:

   | Layer       | States: label (status, intent, fill)                                                                                                                                                                |
   | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Federated   | OK (OK, success), Error (CRIT, danger), Maintenance (INFO, info, hatched), Unknown or old data (UNKNOWN, neutral); marker: Error under maintenance (danger)                                         |
   | Supervision | The same, "Never probed" for the unknown, no marker                                                                                                                                                 |
   | Power       | On (OK, success), Off (INFO, neutral, hollow), BMC error (CRIT, danger), Unknown or old data (UNKNOWN, neutral)                                                                                     |
   | Slurm       | Idle (OK, success), Mixed (OK, teal), Allocated (OK, violet), Drained (WARN, warning, hatched), Down (CRIT, danger), Unknown or old data (UNKNOWN, neutral), Not a Slurm node (OK, neutral, hollow) |
   | Alerts      | Critical (CRIT, danger), Warning (WARN, warning), No alert (OK, neutral, hollow)                                                                                                                    |

   The OK states are exactly today's `QUIET` set, so the group lines count what the map counts now.
   Off is INFO: not a fault, still worth a line.

2. `ClusterMap.tsx` becomes an adapter: hosts to nodes (`status`, `state`, `marker`, and `detail`
   from `hostRows`), the groups in order with the big ones `wide`, the role-aware click in
   `onNodeSelect`, and
   `<NodeGrid states markers legend showGroupCounts groupLayout="wrap" card={false} showCounts={false} labels={{ groupSize }} ariaLabel={…} />`.
   The cells, the roving tab stop, the arrow keys, the tooltip and its placement, the legend and the
   group headers go: most of its 291 lines.
3. `ClusterMap.test.tsx` keeps its cases: the names stay but for the marker's case, the tooltip
   opens on hover instead of a pointer move, and a legend count is still the last number of its
   entry.

## Tests

Each written first and seen failing, then the code.

- **Unit** (Node), in `nodeGridModel.test.ts`: the look of a node (its state's, `square` and
  `solid` by default; its status's without a state, or with an unknown id); the counts per state,
  per marker and per status of the nodes without a state, over every node whatever `show` hides;
  the legend entries in order (the states as declared, 0 included, then the statuses, then the
  markers); a group's line (its size, its nodes that are not OK by state, the OK states left out).
  The default `node` and `groupSize`, English and French, in a test next to `labels.ts`.
- **Stories**, visible: `States` (the five layers of the issue on a seeded 488-node cluster of six
  groups, a SegmentedControl to switch, with the legend, the group counts and the wrap layout),
  `Fills` (every intent in each fill, with and without a marker, on the three shapes), `WithoutCard`
  (in a `Card` with a header of its own). Hidden twins, which check:
  - the counts and `show="alerting"` follow `status`, not the state;
  - names and tooltips: "c017, Maintenance", and "…, error under maintenance" with a marker;
  - the legend: every state with its count, 0 included, the statuses of the nodes without a state,
    the markers; the counts of every node under `show="alerting"`; each swatch has its nodes' shape,
    fill and color;
  - the contrast story of [Contrast checks](#contrast-checks);
  - the geometry: every node box stays 16px, 4px apart, in every fill; the dot is centred; a hatched
    mark has its mask, a hollow one a 2px border and no background;
  - the group counts: the size through `groupSize`, only the states that are not OK, in the
    legend's order;
  - `wrap`: the small groups share a line, the big one runs full width, the arrow keys move by what
    is drawn; at the mobile viewport, `expectNoHorizontalOverflow`;
  - `card={false}`: no border, background or corners, still one tab stop;
  - an unknown state id: the status's look and name, and one warning (`spyOn(console, 'warn')`);
  - right to left: the wrapped groups and the group lines mirror; `LabelsProvider` translates
    `node` and `groupSize`.
- The existing hidden stories stay as they are and pass unchanged: they guard 0.10.1's names, keys
  and marks. axe in the default pass with no new `a11y-todo.json` entry, the contrast pass, the
  right-to-left pass.
- **E2E**, `tests/e2e/specs/forced-colors.spec.ts`, next to `reduced-motion.spec.ts`, since the
  story tests cannot emulate a media feature: `emulateMedia({ forcedColors: 'active' })`, then in a
  screenshot of a node, the centre of a solid mark, a stripe of a hatched one and the border of a
  hollow one differ from the card. Pixels, because forced colors apply at paint time and
  `getComputedStyle` does not see them. It fails on 0.10.1's marks. The same check covers a
  `HealthDot` story and the dots and squares of a `HealthMatrix` story.
- `make visual-diff STORIES=monitoring-node-grid`: the existing stories do not move, the new ones
  appear.

## Docs

`docs/components/monitoring.md`, Node grid: a "Custom states" part (why `status` still drives the
counts and `show`; `states` and `markers`; the fills; the intents, with `teal` and `violet`
documented as category colors next to them; the legend counts; color vision), a bullet each for
`showGroupCounts`, `groupLayout` and `card`, and a sentence on forced colors. JSDoc on every new
prop and type. No new component, so the README counts stay.

## Delivery

One PR, closing #685, four commits:

1. `fix(react): keep status marks in forced-colors mode`
2. `feat(react): give NodeGrid declared states, fills and markers`
3. `feat(react): add group counts and a wrapping layout to NodeGrid`
4. `feat(react): let NodeGrid sit in a card of the host's`

The docs go with the commit they describe. Every new field and prop is optional, so it is a `feat`,
not a breaking change: release-please makes it 0.11.0 for the three packages. Then the BlueBanquise
UI moves to 0.11.0 and switches its map.

## Not in this change

- The default OK and WARN fills under 3:1 in the light themes: a fix of their own (see
  [Decided](#decided)).
- Memoized cells. The map memoizes its cells; NodeGrid renders every node again when the tooltip
  moves. The 488-node `States` story measures a hover first, and a follow-up memoizes the cell, with
  no API change, if a hover costs more than a frame.
- More than one marker per node, a faded look, `brand`, a render prop for the mark (the issue's
  reasons hold).
- A box per group, the legend above the groups, a tooltip that follows the pointer.

## Decided

1. The default OK and WARN fills (`green-500`, `amber-500`) reach 2.22 and 2.15 on white, under the
   3:1 a mark needs. They move to the 600 step in the light themes, and the dark themes keep 500,
   which aligns them with `success` and `warning`. It changes the look of `HealthDot`,
   `HealthMatrix` and `NodeGrid` for every user, so it is a `fix` of its own, in a separate pull
   request released with this one in 0.11.0. This change leaves `STATUS_DOT` and the default fills
   alone.
