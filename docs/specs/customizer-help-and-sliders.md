# Spec — Customizer: a help per section, and a sliders variant

> Status: draft, for the maintainer's review (2026-12-12).

## Intent

Two requests from an app built on Cosmos (bluebanquise-ui):

1. A user who opens the Customizer cannot tell what "Density", "Container" or "Motion" change.
   Each section heading gets a `?` whose tooltip says it in one sentence.
2. The appearance drawer of the Wiki.js theme (`cosmos-wikijs-theme`, spec
   `2026-11-25-appearance-drawer-design.md` there) reads better than the Customizer's rows of
   segments: a slider with a stop per value for the ordinal settings, the current value on the
   heading's row, the default marked under the track, and a System switch on the Theme row. The
   Customizer can draw that, as an option.

Both are opt-in. A Customizer rendered with today's props looks and behaves exactly as in 0.9.0.

## API

### `Customizer`

```ts
type CustomizerProps = {
  // …every 0.9.0 prop, unchanged
  /**
   * Shows a `?` after each section heading; its tooltip says what the section changes (the
   * `<section>Help` labels). Default `false`.
   */
  help?: boolean;
  /**
   * How the ordinal settings are picked. `segments` (default): a SegmentedControl per setting, as
   * in 0.9.0. `sliders`: text size, density and corner radius are sliders with a stop per value
   * (the heading's row shows the current one, the track marks the one Reset returns to), and the
   * System theme, when `themes` holds it, is a switch on the Theme row instead of a card.
   */
  variant?: 'segments' | 'sliders';
};
```

- `variant` only describes structure, as CONTRIBUTING's Component API asks.
- Motion and direction stay segmented in both variants (two values, no order). Presets, theme
  cards, accent, font, layout, sidebar and container do not change.
- Under `sliders`, the System switch: on sets `theme: 'system'`; off sets the theme the system
  resolves to right now, so the page does not change. While it is on, the card of the theme the
  system resolves to (`systemThemes`, light and dark by default) is marked, and follows the device
  as it changes. Picking a card, the marked one included, turns the switch off. With no
  `COSMOS_SYSTEM_THEME` in `themes`, there is no switch.
- The stop Reset returns to is `defaultValue`'s, then `CUSTOMIZER_DEFAULT_VALUE`'s.

### `Slider`, two optional props (also useful outside the Customizer)

```ts
type SliderProps = {
  // …every 0.9.0 prop, unchanged
  /** A help text, shown by a `?` after the label (`TooltipHelp`), as on `FormRow`. */
  tooltip?: string;
  /**
   * A value to point out under the track, such as the default a reset returns to: its tick and its
   * label (`formatValue`) take the value's color, between the two end labels.
   */
  reference?: number;
};
```

The Customizer's slider is a `Slider` with `min={0}`, `max={stops - 1}`, `step={1}`, `marks`,
`formatValue` naming each stop, `label` the section heading, `tooltip` its help when `help` is on,
and `reference` the default stop. Radix already snaps the pointer and handles the arrow, Home, End
and Page keys; `aria-valuetext` reads the stop's name.

## Labels

Twelve new keys of `CustomizerLabels`, English in `settings/labels.ts`, French in
`locales/fr/frenchLabels.ts`; plus `system` (the switch's name: "System", "Système").

| Key             | English                                                                                   |
| --------------- | ----------------------------------------------------------------------------------------- |
| `presetsHelp`   | Starting points that set several choices at once.                                         |
| `themeHelp`     | The colors of the whole interface. System follows the light or dark mode of your device.  |
| `accentHelp`    | The color of buttons, links, the current page and selections.                             |
| `fontHelp`      | The typeface of the whole interface.                                                      |
| `textSizeHelp`  | Scales every text of the interface, menus and tables included.                            |
| `densityHelp`   | The space inside rows, fields and buttons. Compact fits more on the screen.               |
| `radiusHelp`    | How round the corners of cards, buttons and fields are.                                   |
| `motionHelp`    | Animations and transitions. Reduced keeps only what helps you follow a change.            |
| `directionHelp` | The reading direction: left to right, or right to left for Arabic or Hebrew.              |
| `layoutHelp`    | Where the navigation sits: a sidebar down the side, or a bar across the top.              |
| `sidebarHelp`   | How the sidebar shows: open, folded to its icons, opening on hover, or icons over labels. |
| `containerHelp` | Whether pages use the whole width of the window or a centered column of a fixed width.    |

An app that hides a section never shows its help; an app that wants its own words passes `labels`.

## Tests

- Unit (Node): the pure parts, if any end up outside the components (the stop of a value, the
  System switch's resolution), next to `appearance.test.ts`.
- Stories, visible: `Customizer` `WithHelp` and `Sliders`; `Slider` `WithTooltip` and
  `WithReference`. Hidden `DemoChecks` twins:
  - each shown section has one help button, named by `TooltipHelp`'s label, whose tooltip holds
    the section's text; a hidden section has none; `help` off renders none;
  - under `sliders`: the arrow keys move one stop and `onChange` gets the stop's id; the heading
    row shows the stop's name; the reference label is the default's; Reset moves the handle back;
    the System switch sets `system` and off restores the resolved theme; a card turns it off;
  - under `segments` with `help` off: the 0.9.0 DOM, so the existing checks keep passing as they are.
- axe in the default pass, contrast in light, sand and deep-blue, the right-to-left pass (the
  slider runs from the end side, the reference label follows).
- `make visual-diff STORIES=settings-customizer,forms-slider`: the existing stories do not move.

## Docs

- `docs/guides/appearance.md`, Customizer: `help`, `variant`, a picture of each variant.
- `docs/components/forms.md`, Slider: `tooltip`, `reference`.

## Delivery

One PR, two commits: `feat(react): give Slider a help tooltip and a reference mark`, then
`feat(react): add a help per section and a sliders variant to Customizer`. release-please makes it
0.10.0 for the three packages. Then bluebanquise-ui moves to 0.10.0 and turns on `help` and
`variant="sliders"`.

## Not in this change

- The Copy config button stays (the Wiki.js drawer has Reset only; an app that wants that hides
  nothing today and can ask for it later).
- No per-account storage, no new appearance setting, no change to `AppearanceMenu` or
  `AppearanceSettings`.
