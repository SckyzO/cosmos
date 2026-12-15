# Spec: what the BlueBanquise UI needs from Cosmos, wave 2

> Status: approved by the maintainer (2026-12-15)

## Intent

BB UI 8.5 lets an operator choose how the cluster map draws each state of each layer: a color, a
fill and a shape, from presets (BlueBanquise, colorblind-safe, high contrast, shapes only) or one
state at a time, with a live preview. The site's style is set by an admin, and each person can
override it. Choices come from a closed Cosmos palette, never a free hex. A style that leaves two
states of a layer told apart by color alone is accepted, with a warning that names them; the
presets never do that. A state's style is defined once and used wherever the state is drawn: the
map, the partition state bars, the legends.

The work is split. BB UI owns the states, the presets, the warning rule, the storage and its
Settings section. Cosmos owns the drawing, and wave 2 gives it the three things it lacks:

- three more category colors, **orange**, **pink** and **indigo**, in the theme and in NodeGrid;
- two more fills for NodeGrid's marks: **half**, and the small **dashed** outline;
- **`MarkStylePicker`**, the field that picks a color, a fill and a shape.

The half fill and the dashed outline come from the Slurm map mockup approved on 2026-12-14:
Idle hollow, Mixed half filled, Allocated solid, and "Not a Slurm node" a small dashed outline, so
it no longer looks like Idle. Occupancy then reads without the color.

Nothing changes for an app that changes nothing: every new value is opt-in, and teal and violet
keep their exact colors. No change is breaking.

## Out of scope

- The new colors anywhere but NodeGrid and `nodeGridStateClass`: `EventCalendar`'s category
  `violet`, `SectionCard`'s icon tones and `Tag` keep their lists. The theme variables stay
  available to them when an app asks.
- Judging a style. Whether two states differ by color alone is BB UI's rule: the picker edits one
  style and knows nothing of the others.
- Presets, storage, the Settings section, the admin and personal levels: BB UI 8.5.
- A free color (hex) in the picker or in NodeGrid.

## Landing order

| #   | PR                                    | Depends on                                 |
| --- | ------------------------------------- | ------------------------------------------ |
| 1   | [NodeGrid](#1-nodegrid)               | wave 1 merged on `main`                    |
| 2   | [MarkStylePicker](#2-markstylepicker) | 1: it draws its options with the new looks |

The colors and the fills are one PR: both change `nodeGridLook.ts` and the same stories, and one
visual diff (`monitoring-node-grid`) covers them. Two PRs would conflict on the same lines. PR 2 is
built at the same time, on a branch cut from PR 1's and brought up to date with merge commits; it
is merged after PR 1. Every PR follows CONTRIBUTING's checklist.

<a id="1-nodegrid"></a>

## 1. NodeGrid: three category colors and two fills

### Category colors in the theme

The five category colors (teal and violet, which NodeGrid has, plus orange, pink and indigo) become
theme variables, `--color-category-{teal,violet,orange,pink,indigo}`, declared as the status colors
are:

- in the `@theme static` block of `tailwind-tokens.css`, at their dark-theme values, so Tailwind
  emits them and makes `bg-category-orange` and `border-category-orange` utilities;
- in `css-vars.css`, at their light values in `:root` (which `sand` inherits), and back to the dark
  values in `.dark` and `.deep-blue`, as `--color-status-ok` does.

The values are Tailwind 4.3's own, written out as `oklch()` so the theme does not depend on which
palette variables an app happens to emit. Like the status colors, the light values live in
`css-vars.css`: an app that imports the theme's `tailwind` entry without its `vars` would get the
dark steps in the light themes, which is why the setup asks for both. Teal and violet keep the
steps NodeGrid paints today, so they do not move. Contrast measured on the panel and on the page:

| Token    | light, sand | dark, deep-blue | light       | sand        | dark        | deep-blue   |
| -------- | ----------- | --------------- | ----------- | ----------- | ----------- | ----------- |
| `teal`   | teal-600    | teal-500        | 3.67 / 3.51 | 3.58 / 3.37 | 7.60 / 8.17 | 6.58 / 7.78 |
| `violet` | violet-500  | violet-500      | 4.40 / 4.21 | 4.30 / 4.04 | 4.19 / 4.50 | 3.62 / 4.28 |
| `orange` | orange-700  | orange-500      | 5.22 / 5.00 | 5.10 / 4.80 | 6.38 / 6.86 | 5.52 / 6.53 |
| `pink`   | pink-500    | pink-500        | 3.58 / 3.43 | 3.50 / 3.29 | 5.14 / 5.52 | 4.45 / 5.26 |
| `indigo` | indigo-600  | indigo-400      | 6.46 / 6.19 | 6.32 / 5.94 | 5.89 / 6.33 | 5.10 / 6.03 |

**Why these steps, not the first that reaches 3:1.** NodeGrid's rule so far took, for each intent,
the first step that reaches 3:1 on the card in every theme. For the new colors that gives
orange-600, pink-500 and indigo-500. Orange-600 then sits 5 units (OKLab distance × 100) from
`danger`'s red, so an orange state reads as an outage, and indigo-500 sits 7 from `violet` and 8
from `info`'s blue. A darker orange in the light themes and a lighter one in the dark themes puts it
10 from red and amber. Indigo goes darker in light and lighter in dark, and ends 12 from violet in
light; in the dark themes it stays the closest pair, 8 from `info`. Pink-500 is already 13 from red.
These distances are in normal vision. Under a color deficiency several of the ten colors still meet,
which is why NodeGrid never relies on the color alone (below).

`check-contrast.mjs` takes the `category-` tokens as it takes the `status-` ones: 3:1 on
`bg-panel` and `bg-base`, in the four themes. `docs/guides/tokens.md` lists them next to the
status colors: fills of a mark with no text, never a text color.

The NodeGrid spec of #685 kept token names out of its classes because Tailwind emitted no variable
without a utility and one value could not hold a step per theme. The `static` block and the
per-theme values settle both, as they do for the status colors. The classes stay whole names in
NodeGrid's source, and the host still passes an `intent`, never a class or a token.

### Category colors in NodeGrid

```ts
/**
 * A meaning from `Intent`, or one of five category colors that carry none: `teal`, `violet`,
 * `orange`, `pink`, `indigo`.
 */
export type NodeGridIntent =
  | Extract<Intent, 'neutral' | 'info' | 'success' | 'warning' | 'danger'>
  | 'teal'
  | 'violet'
  | 'orange'
  | 'pink'
  | 'indigo';
```

- `INTENT_FILL` and `INTENT_BORDER` paint the five category colors with the theme's utilities
  (`bg-category-teal`, `border-category-teal`…), in place of `bg-teal-600 dark:bg-teal-500` and
  `bg-violet-500`. The five meaning colors keep their Tailwind steps: they are the status colors'
  steps, documented as such.
- Teal and violet are moved in a `refactor` commit of their own, which must not move a pixel. The
  three new ones follow in a `feat` commit.

### Two more fills

```ts
/**
 * How a mark is filled: with its color, with stripes of it, its lower half, or not at all, inside a
 * border of it, solid (`hollow`) or dashed and smaller (`dashed`).
 */
export type NodeGridFill = 'solid' | 'hatched' | 'half' | 'hollow' | 'dashed';
```

- **`half`**: the 2px border of `hollow`, and the lower half of the mark filled with the same
  color. The line is horizontal on the screen whatever the shape: on a diamond, which is a square
  turned by 45°, the gradient turns back by 45°, as the stripes of `hatched` do through
  `--node-grid-hatch-angle`. It does not mirror in right to left. It reads between `hollow` and
  `solid`, which is what Slurm's Mixed means.
- **`dashed`**: a dashed border of 1.5px around nothing, on a smaller mark: about three quarters
  of its shape's size (a 12px square, a 10px circle, an 8px diamond; the builder can adjust them by
  a pixel for a clean dash pattern). It is the quietest look, for a node that is not part of the
  layer at all. Each mark keeps its 16px cell, so the grid does not shift.
- `nodeGridStateClass` returns the classes of both, as it does for the other fills: color and fill
  only, never a size or a shape. A swatch of the app's own that takes `dashed` brings its own size.
- The half fill is a gradient, so it needs the intent's color as a value, where the other fills
  only set `background-color` or `border-color`. Whole gradient classes per intent, or a
  `--node-grid-color` variable set by a whole class per intent (theme pair included for the meaning
  colors): the builder's call, as long as every class stays a whole name in NodeGrid's source.
- The legend, the group counts and the tooltip draw the new fills with no change: they draw the
  look of the state.
- A marker on a `half` mark keeps the ring of the panel's color that sets it off, as on the others.
- Forced colors: the marks keep `forced-color-adjust-none`, so the half and the dashes stay drawn.

### Tests

- Unit, `nodeGridLook.test.ts`: every intent, the five category colors included, in each of the
  five fills; `half` is the border of `hollow` plus a fill of the lower half; `dashed` is a dashed
  border and no fill; teal and violet now give `bg-category-teal` and `bg-category-violet`.
- `packages/theme` test: the five category tokens pass 3:1 on the panel and on the page in the four
  themes (the script fails on the first that does not).
- Hidden stories, each written first and seen failing:
  - `HalfFill`: a `half` square has a 2px border and a background image that fills its lower half;
    a `half` diamond's line is horizontal on the screen; under `dir="rtl"` nothing changes.
  - `DashedFill`: the mark's border style is `dashed`, its box is smaller than 16px, and the
    distance from one node to the next is the same as in a solid row.
  - `CategoryColors`: a node in each of the five category colors has the background color of its
    `--color-category-*` variable, read from the page, in the four themes.
  - The legend and the group counts draw a `half` and a `dashed` state with their look.
- Visible stories: `Looks`, a grid of the ten intents in the five fills; the Slurm states example
  takes the approved look (Idle `hollow`, Mixed `half`, Allocated `solid`, Not a Slurm node
  `dashed`).
- `make visual-diff STORIES=monitoring-node-grid`: the teal and violet marks do not move, the Slurm
  example shows its new fills, the new stories appear.

### Docs

`docs/components/monitoring.md`, "Custom states": the five fills and the ten intents. Its color
note says which pairs with a new color still meet under a deficiency (indigo with `info` and
`violet`, pink with `neutral` and `danger`, orange with `danger`), on top of the ones it names
today, and keeps the rule: two states of one layer that must be told apart at a glance differ by
fill or by shape as well. The Slurm example takes the approved look.

### Removes in BB UI

Nothing. The cluster map takes the approved Slurm look; 8.5's presets use the new colors and fills.

Commits: `feat(theme): add category colors as theme variables`,
`refactor(react): paint NodeGrid's teal and violet from the theme`,
`feat(react): add orange, pink and indigo to NodeGrid`,
`feat(react): add half and dashed fills to NodeGrid's marks`.

<a id="2-markstylepicker"></a>

## 2. MarkStylePicker

A new component (`forms/MarkStylePicker.tsx`, `Forms/Mark Style Picker`, `make counts`): a field
that shows a mark style and opens a panel to change it.

### API

```ts
/** How a mark looks: the part of a `NodeGridState` that is not its id or its label. */
export type MarkStyle = {
  intent: NodeGridIntent;
  fill: NodeGridFill;
  shape: NodeGridMark;
};

export type MarkStylePickerProps = FieldA11yProps & {
  value?: MarkStyle;
  /** Default `{ intent: 'neutral', fill: 'solid', shape: 'square' }`. */
  defaultValue?: MarkStyle;
  /** Called with the whole style each time one of its parts is picked. */
  onChange?: (style: MarkStyle) => void;
  /** Whether the panel is open, when controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The colors offered, in this order. Default: all ten, the meaning colors first. */
  intents?: readonly NodeGridIntent[];
  /** The fills offered, in this order. Default: all five. */
  fills?: readonly NodeGridFill[];
  /** The shapes offered, in this order. Default: all three. */
  shapes?: readonly NodeGridMark[];
  /** As every field. Default `md`. */
  size?: FieldSize;
  disabled?: boolean;
  labels?: Partial<MarkStylePickerLabels>;
  className?: string;
  /** Ref to the trigger button. */
  ref?: Ref<HTMLButtonElement>;
};
```

- `MarkStyle` is exported. A picked style spreads into a state as it is:
  `{ id: 'mixed', label: 'Mixed', ...style }` is a `NodeGridState`.
- The value, and the open state, are each a controlled or uncontrolled pair on
  `useControllableState`, as CONTRIBUTING's Component API asks of a component that opens itself.

### Behavior

- **The trigger** is a button drawn with the field recipe at `size`, so it lines up with the other
  fields of a FormRow. It holds the mark as NodeGrid draws it (its 16px cell,
  `forced-color-adjust-none`), the style in words (`labels.value`: "Teal, half, square"), and a
  chevron that turns while open. The words make the field readable without the color. Its name is
  the field's label (`FieldA11yProps`, so FormRow names it), then the words; with no label at all,
  `labels.label` ("Mark style"). `aria-haspopup="dialog"` and `aria-expanded`.
- **The panel** is built on `FloatingPanel` (`placement={{ side: 'bottom', align: 'start' }}`), a
  dialog named by the field's name. It holds three radio groups, each one tab stop with the arrow
  keys inside, as AccentPicker does: **color**, **fill**, **shape**, each with a visible heading
  that names it.
  The color group lists the meaning colors on a first line and the category colors on a second,
  each line under a small heading (`statusColors`, `categoryColors`). The arrows run through both
  lines. Each color is a solid square of its hue, named by the hue ("Green", "Teal").
- **Options draw the result.** A fill option is a mark in the current color and shape; a shape
  option is a mark in the current color and fill. Fill and shape options carry their name under the
  mark. The checked option of each group has the selected frame.
- **Picking** sets the value at once and calls `onChange` with the whole style. The panel stays
  open, so the three parts can be picked in a row. Escape closes it and gives the focus back to the
  trigger; a click outside, or the focus leaving it, closes it too (the shared overlay stack and
  `useOutsideClick`). It opens with the focus on the checked color, without scrolling.
- **Restricted lists.** `intents`, `fills` and `shapes` set the options and their order. A value
  outside them is still shown on the trigger, no option of that group is checked, and the
  component warns once in the console in development builds, as NodeGrid does for an undeclared
  state.
- **Narrow screens.** The panel is about 20rem wide; `FloatingPanel` keeps it in the viewport. The
  options wrap.
- **Right to left.** The panel opens at the start side of the trigger, and the arrow keys follow
  the reading direction. The marks do not mirror.

### Labels

A new group, `markStylePicker`, in `forms/labels.ts`, with its French in `locales/fr/`:

| Key                         | English                                                           | French                                                                 |
| --------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `label`                     | Mark style                                                        | Style de marque                                                        |
| `color`                     | Color                                                             | Couleur                                                                |
| `statusColors`              | Status colors                                                     | Couleurs d'état                                                        |
| `categoryColors`            | Categories                                                        | Catégories                                                             |
| `fill`                      | Fill                                                              | Remplissage                                                            |
| `shape`                     | Shape                                                             | Forme                                                                  |
| `intents`, per intent       | Green, Amber, Red, Blue, Gray, Teal, Violet, Orange, Pink, Indigo | Vert, Ambre, Rouge, Bleu, Gris, Sarcelle, Violet, Orange, Rose, Indigo |
| `fills`, per fill           | Solid, Hatched, Half, Hollow, Dashed                              | Plein, Hachuré, Moitié, Vide, Pointillé                                |
| `shapes`, per shape         | Square, Diamond, Circle                                           | Carré, Losange, Rond                                                   |
| `value(color, fill, shape)` | Teal, half, square                                                | Sarcelle, moitié, carré                                                |

The meaning colors are named by their hue, not their meaning: a host gives Idle the green of
`success`, and "Success" would mislead. The heading of their line says they are the status colors.
`value` is a function, so another language orders and inflects the three words its own way.

### Tests

- Visible stories: `Default` (closed, in a FormRow); `Open` (`defaultOpen`,
  `portalDocsParams.lg()`); `Restricted` (four colors, three fills); `StatesList`, the use it is
  made for: one picker per Slurm state beside a NodeGrid that redraws as the styles change.
- Hidden twins:
  - a click on a color, a fill and a shape calls `onChange` with the whole style each time, and the
    trigger's mark and words follow;
  - the arrow keys move and check within a group, and Tab moves from group to group;
  - Escape closes and gives the focus back to the trigger; a click outside closes;
  - it opens with the focus on the checked color, and the page does not scroll;
  - a FormRow's label names the trigger; with no label, "Mark style";
  - controlled: with `value` held by the host, a click calls `onChange` and the trigger shows the
    host's value; the same for `open`;
  - restricted lists show only their options, in their order;
  - `expectFocusRing` on the trigger and on an option;
  - at the mobile viewport, `expectNoHorizontalOverflow` with the panel open;
  - under `dir="rtl"`, the panel sits at the trigger's start side and ArrowLeft moves forward.
- `make visual-diff STORIES=forms-mark-style-picker`: only the new stories appear.

### Docs

`docs/components/forms.md` gets a section; `monitoring.md`'s "Custom states" links to it.

### Removes in BB UI

Nothing; it is new. BB UI 8.5's Settings section draws one picker per state of each layer.

Commits: `feat(react): add MarkStylePicker`, `docs: count MarkStylePicker in the README`.

## Decisions

The maintainer's choices (2026-12-15), after the mockups:

1. **The steps of the new colors** are set away from the meaning colors (orange-700 and orange-500,
   pink-500, indigo-600 and indigo-400), not the first step that reaches 3:1, which made orange
   pass for `danger` and indigo for `violet`.
2. **NodeGrid only**: the new colors go to NodeGrid and `nodeGridStateClass`, nowhere else.
3. **The dashed outline is in wave 2**, as a fifth fill.
4. **The picker is a button that opens a panel**, one line per state, not the three groups laid
   out flat or a grid of every look: BB UI lists up to seven states on each of five layers.
5. **Two PRs**: NodeGrid (theme colors, colors, fills), then the picker on top of it.

My calls, open to correction: the five category colors as theme variables, checked by the
contrast script, with teal and violet moved there unchanged; the sizes of the dashed marks; the
picker in `forms/` under `Forms/`; its colors named by hue; the open-state pair; the warning on a
value outside restricted lists.

A check by the builder then found nothing left to ask. Its three remarks are written where they
apply: how the half fill gets its color, why the light values need the `vars` entry, and the
panel's placement in `FloatingPanel`'s terms.

## Summary

| #   | PR              | Components                                                   | What BB UI 8.5 gets                              |
| --- | --------------- | ------------------------------------------------------------ | ------------------------------------------------ |
| 1   | NodeGrid        | theme (`--color-category-*`), NodeGrid, `nodeGridStateClass` | Orange, pink, indigo; half and dashed fills      |
| 2   | MarkStylePicker | MarkStylePicker (new)                                        | The field of its Settings section, one per state |
