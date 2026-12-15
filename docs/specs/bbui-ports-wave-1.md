# Spec: what the BlueBanquise UI needs from Cosmos, wave 1

> Status: approved by the maintainer (2026-12-14)

## Intent

The BlueBanquise UI (BB UI) is built on Cosmos 0.12. Where Cosmos had no component or prop for
something, the app built it or worked around it, and wrote each gap down in its
`docs/cosmos-ports.md`: what the app does today, and the API it would want. A later pass over its
screens added five: a node after a KPI card's label, a borderless mode for the tables and the
health checks that sit in a card, health check rows that fit a two-thirds column, an Escape lost
when pressed as a modal opens, and the capitals of NodeGrid's group names.

This spec turns wave 1 of those gaps into 13 pull requests, one per area, each with its stories,
its tests and its visual diff. It settles the API and the behaviors a builder cannot settle alone;
the code is the builder's. Every gap was checked against `main` (a23e9847). None is closed there,
so none is dropped. Two are half there: `StickyScrollNav` already marks the section being read
(only the vertical layout is missing), and the focus trap already gives the focus back to the
opener (only an opener that is gone loses it).

Breaking changes are allowed in Cosmos: its `CLAUDE.md` waives the two-phase rule. Each area says
what changes for an app that changes nothing. Four changes are breaking and carry a
`BREAKING CHANGE:` footer: the Shell's skip link, HelpOverlay's lower-case letters, the Toggle's
name, and HealthCheckList's rows at a middle width.

## Out of scope

- **Wave 2**: the category colors orange, pink and indigo in the theme and in NodeGrid; a half
  fill for NodeGrid's marks; a `MarkStylePicker` component.
- **What the diagnosis found to be the app's**: ActivityFeed's last connector (the app wraps
  `ActivityFeed.Item` in a component of its own, so the clone that marks the last item misses it);
  the page sizes of the recent actions (DataTable has `pageSizeOptions`); the help of the app's own
  panels; the width of the host page's Probes panel.
- `Popover.Trigger` drawn as a Button, as `Menu.Trigger` will be: the same change, when an app asks.
- The FormRow link in the other Cosmos fields (Combobox, DatePicker, TimePicker, MultiSelect,
  TagInput, Slider, OtpInput, Checkbox, FileInput): an issue of its own. This wave does `Input` and
  `Textarea`, and FormRow's render prop covers any other control.
- A help button in a KpiCard that is a link or a button: it would nest a control in a control. The
  card's link would have to move to its label first, a change of its own.
- An absolute time range (from, to) and a time range shared by a whole page: the app has not
  designed its global time picker yet.
- Persisting a DataTable's page size.

## Landing order

| #   | Area                                   | Depends on                                    |
| --- | -------------------------------------- | --------------------------------------------- |
| 1   | [Overlays](#1-overlays)                | none                                          |
| 2   | [Keyboard shortcuts](#2-keyboard)      | 1: the hook reads the overlay stack           |
| 3   | [Shell and top bar](#3-shell)          | none                                          |
| 4   | [Menu trigger](#4-menu-trigger)        | none                                          |
| 5   | [Forms](#5-forms)                      | none                                          |
| 6   | [Tables](#6-tables)                    | none                                          |
| 7   | [Monitoring](#7-monitoring)            | none                                          |
| 8   | [TooltipHelp](#8-tooltiphelp)          | none                                          |
| 9   | [KPI cards](#9-kpi-cards)              | 8: its stories put an info help after a label |
| 10  | [StaleBadge](#10-stalebadge)           | none                                          |
| 11  | [TimeRangeSelect](#11-timerangeselect) | none                                          |
| 12  | [LineAreaChart](#12-lineareachart)     | none                                          |
| 13  | [LogViewer](#13-logviewer)             | none                                          |

The shared machinery goes first: every overlay's focus and Escape (1), then the hook that reads
them (2). Then what every BB UI screen shows (3, 4), the settings page (5), the tables and the host
page (6, 7), the overview tiles (8, 9, 10, 11) and two single props (12, 13).

The grouping differs from the list in three places. `useShortcut` and HelpOverlay's key caps are
one area: both read the same key syntax, and the key formatting moves into `ui/hotkey.ts`, next to
the matching. HealthCheckList and NodeGrid are one area: both live in `status/`, both are small,
and one visual diff (`monitoring-`) and one docs page cover them. TooltipHelp stays apart from the
KPI cards: it is another group of the Storybook, and BB UI uses its new icon elsewhere.

Every PR follows CONTRIBUTING's checklist. A `fix` comes with a hidden story that fails on `main`
and passes after. A new or changed prop gets its JSDoc and a line on the docs page of its group
(`layout.md`, `forms.md`, `navigation.md`, `tables.md`, `monitoring.md`, `data.md`, `feedback.md`,
`guides/charts.md`); the overlays, the keyboard and Menu.Trigger have no page and keep to their
JSDoc and stories. IconButton, KpiGrid, TimeRangeSelect and StaleBadge each get a Storybook page
of their own, which changes the README counts: `make counts`.

Each PR can be released alone. BB UI moves once, after the wave.

<a id="1-overlays"></a>

## 1. Overlays: focus in and out, Escape from the first frame

Modal, Modal.Alert, ConfirmationModal, Drawer, CommandPalette, `ui/overlayA11y.tsx`, and the
palette's exit animation in the theme.

### API

```ts
type ModalProps = {
  // …every 0.12 prop, unchanged
  /** The element that takes the focus as the dialog opens. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** The element that takes it back as the dialog closes. */
  returnFocus?: RefObject<HTMLElement | null>;
};
```

Drawer takes the same two props: the two share the focus trap, and a prop means the same thing on
every component. ConfirmationModal takes `returnFocus` only: every control in it is its own, so a
host has nothing to name for `initialFocus`. Modal.Alert takes neither, for the same reason.

### Behavior

- **Focus in.** The focus goes to `initialFocus`; else to an element inside that has it already
  (a field with `autoFocus`, which the trap moves to the first control today); else to the first
  control; else to the dialog. Without scrolling.
- **Focus out.** It goes to `returnFocus`; else to the element that had it when the dialog opened.
  When that element is gone or takes no focus (a menu item, a row that went away, the palette's
  input), the focus goes where the overlay that held that element would have sent it, and so on.
  A dialog opened from the palette gives the focus back to what had it before the palette. When the
  chain runs out, the focus stays where the browser leaves it. One record in `overlayA11y.tsx`
  keeps the chain: an overlay that opens notes the element that had the focus and the overlay that
  element sat in.
- **CommandPalette** joins the record: it notes that element as it opens and gives it the focus
  back as it closes. Today the focus falls to `<body>`: Radix sends it to the dialog's trigger, the
  palette has none, and cmdk's `Command.Dialog` hands the content nothing but its class and name, so
  `onCloseAutoFocus` cannot be passed in.
- **The palette's panel leaves at once** (my call). When CommandPalette closes, its panel goes with
  no exit animation; the scrim keeps its fade. The theme drops the `--animate-cosmos-palette-out`
  token and its keyframe. While the panel played its 120 ms exit, its Radix dismissable layer
  prevented the first Escape meant for a dialog that a palette item had just opened. That lost
  Escape is the bug BB UI saw.
- **Escape from the first frame.** `useOverlayLayer` joins the stack in a layout effect, and the
  trap moves the focus in a layout effect too. In a passive effect, a dialog opened by an update
  that is not a user event (a timer, data) is painted before it joins the stack, and an Escape
  pressed in between goes nowhere. Every overlay of the stack gets the fix. Layout effects run a
  child before its parent, as passive ones do, so `pushLayer`'s order holds.
- **Modal.Alert** is described by its `message`: `aria-describedby` on the dialog, through the
  `ariaDescribedBy` Dialog already takes for ConfirmationModal. No message, no attribute.

### For an app that changes nothing

A field with `autoFocus` keeps the focus. A focus that fell to `<body>` goes to the next element
of the chain. Neither is a break: both are what the app asked for.

### Tests

Hidden stories, each written first and seen failing:

- Modal: `InitialFocus` (the ref's field has the focus once open), `AutoFocusKept`,
  `ReturnFocus` (the ref's element has it after Escape), `OpenerGone` (a Menu item opens the modal
  and the menu closes; on close the Menu's trigger has the focus).
- `EscapeAsItOpens`, on a Drawer: it opens from a `setTimeout`, and a `MutationObserver` presses
  Escape the moment the drawer enters the DOM; `onClose` was called. It fails on `main`. The same
  check on a Modal stays as a regression check, but it cannot fail on `main`: Dialog's synchronous
  `setContainer` flushes the passive effects before the observer runs.
- Modal.Alert: `aria-describedby` points at the message; there is none without a message.
- CommandPalette: `ReturnsFocus` (opened from a button, closed with Escape: the button has the
  focus) and `DialogFromPalette` (an item opens a Modal; once the Modal closes, the button that
  opened the palette has the focus).
- Drawer: one hidden story for `initialFocus` and `returnFocus`. ConfirmationModal: one for
  `returnFocus`.
- Unit: the chain's resolver, a pure function over stand-in records (the first usable element
  wins, a gone one passes on, a loop ends).
- `make visual-diff STORIES=overlays-modal,overlays-confirmation-modal,overlays-drawer,overlays-command-palette`:
  nothing moves.

### Removes in BB UI

The focus effects of `ReasonDialog.tsx` and `SavedFilters.tsx`, and the record and restore of
`Palette.tsx`. `restoreFocus` in `src/app/focus.ts` keeps its last resort, the page heading, for a
chain that runs out.

Commits: `fix(react): hear Escape from the moment an overlay opens`,
`fix(react): return the focus past an opener that is gone`,
`feat(react): add initialFocus and returnFocus to the modal dialogs`,
`fix(react): describe Modal.Alert by its message`,
`fix(react): close the palette's panel at once so Escape reaches its dialog` (it also removes the
token and the keyframe from `packages/theme/css/tailwind-tokens.css`).

<a id="2-keyboard"></a>

## 2. Keyboard shortcuts

A new `useShortcut` (`ui/useShortcut.ts`), `ui/hotkey.ts` exported, HelpOverlay's key caps.

### API

```ts
/** Runs `handler` when `keys` is pressed, unless a guard below says the key is someone else's. */
export function useShortcut(
  keys: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  options?: {
    /** Off while `false`: the app's switch for its single-key shortcuts (WCAG 2.1.4). Default `true`. */
    enabled?: boolean;
    /** Runs on the repeats of a held key too. Default `false`: a held `s` does not run twice. */
    repeat?: boolean;
  }
): void;

export { matchesHotkey, isTypingTarget } from './hotkey';
```

`keys` takes the syntax of `HelpOverlay.Shortcut`, so the help and the listener read the same
value: a combination (`'?'`, `'s'`, `'shift+s'`, `'mod+k'`) or a sequence (`['g', 'o']`).
`matchesHotkey` and `isTypingTarget` are exported as they are; their JSDoc is the contract.

### Behavior

- **Guards.** The handler does not run for an event whose default is prevented; for a key without
  Ctrl, Meta or Alt while the focus is in a field (`isTypingTarget`); for a letter or a digit in a
  widget that types ahead (listbox, menu, combobox, grid, tree); for an arrow, Home, End, PageUp,
  PageDown, Space or Enter in a widget that moves with them (those, and tabs, radios, slider,
  switch); for the repeats of a held key unless `repeat`; and while a modal overlay is open above
  the component that registered it. The kind of key picks the guard, so the app does not choose
  between "composite" and "typeahead" as it does today.
- **Modal check.** This area adds what the check reads, which section 1 left out since nothing read
  it there: `OverlayLayer.modal`, `openOverlayLayers()` (the open stack) and
  `useParentOverlayLayer()` (the layer a component sits in, from `OverlayLayerProvider`). A
  Dialog's layer is modal. A Drawer's is modal only with a backdrop (`modal: withBackdrop`):
  without one the page behind stays live, and so do its shortcuts. A shortcut of the page is silent
  under a modal layer, and a shortcut registered inside that modal still runs. The palette needs no
  check: its input is a field.
- **When it runs**, it prevents the default, so `/` does not type itself into the field it
  focuses.
- **Sequences.** A sequence's first key opens a window of 1.5 s for the next, shared by every
  `useShortcut` of the page. While it waits, the next key belongs to the sequence, whatever it is,
  and no single-key shortcut runs on it. A key that completes no sequence ends the wait.

### HelpOverlay key caps

- A lone letter keeps its case: `s` is drawn "s", `g` then `o` is "g" then "o". A letter after a
  modifier stays in capitals (`mod+k` is "⌘ K", `shift+s` is "⇧ S"), as keyboards print it and as
  `hotkeyLabel` writes it. **Breaking**: an app whose help lists lower-case letters now sees them in
  lower case, which is the fix.
- PageDown, PageUp, Home, End and Insert get key caps: "PgDn", "PgUp", "Home", "End", "Ins". Like
  "Esc" and "Tab", they are key names, not labels.
- `formatKey` moves from `HelpOverlay.tsx` to `hotkey.ts`, next to `hotkeyLabel`, and gets a unit
  test.

### Tests

- Unit, `hotkey.test.ts`: `formatKey` (a lone letter's case, capitals after a modifier, the new
  caps); the sequence window as a pure reducer, its times passed in.
- Story `Foundations/useShortcut`, tagged `not-a-component`: counters for `j`, `shift+s` and `g`
  then `o`, next to a field, a Tabs and a button that opens a Modal. Its hidden twin: `j` counts;
  `j` in the field does not; `j` under the Modal does not, and a `j` registered inside it does;
  `g` then `o` runs once, `g` then `x` then `o` does not; a held `j` counts once; `enabled={false}`
  counts nothing; an arrow in the Tabs moves the tab and counts nothing.
- HelpOverlay's hidden twin: `s` draws "s", `shift+s` draws "⇧" and "S", `PageDown` draws "PgDn".
- `make visual-diff STORIES=overlays-help-overlay`: only the lower-case letters move.

### Removes in BB UI

`useShortcut`, `useGuardedKeys`, the `MODAL` query and the `g` window (`goAt`, `consumed`) of
`src/app/shortcuts.ts`, and `src/app/keys.ts`. The app keeps its list of shortcuts, the switch it
passes as `enabled`, and the alert list's roving focus. Its help, which says "PageDown", is right
once Cosmos draws it.

Commits: `feat(react): add useShortcut and export the hotkey helpers`,
`feat(react)!: keep a lone letter's case in HelpOverlay key caps`.

<a id="3-shell"></a>

## 3. Shell and top bar

### Skip link

```ts
type ShellProps = {
  // …every 0.12 prop, unchanged
  /** A "Skip to content" link, the first tab stop of the page, shown while it has the focus. Default `true`. */
  skipLink?: boolean;
};
```

- The first element of the Shell, before the sidebar and the topbar. Off screen until it has the
  focus, then a pill at the top start corner (`inset-s-2 top-2`), above the topbar, with the focus
  indicator. Its text is the new label `shell.skipToContent`.
- Enter or a click moves the focus to `<main>`, which gets an id (`useId`) and `tabIndex={-1}`:
  the next Tab reaches the page's first control. `<main>` is not a control and shows no focus
  indicator; if the repo policy flags it, its allowance entry says why.
- A raw `<a href="#…">`, so a screen reader announces a link, with a click handler that prevents
  the default: a hash router would take the fragment for a route. A comment says why it is not an
  `AppLink`.
- **Breaking**: every Shell gets a new first tab stop. An app with its own skip link, or tests that
  count tab stops, sets `skipLink={false}`.

### IconButton, exported

`IconButton` leaves the package's internals for `ui/index.ts` (a new component in the counts:
`Actions/Icon Button`, `make counts`), with two more options:

```ts
type IconButtonProps = {
  // …its props today: the name required, `intent` neutral or danger
  /** `ghost` (default): no frame, today's look. `outline`: a 1px border of `--color-border`. */
  variant?: 'ghost' | 'outline';
  /** `sm` 28px, `md` 32px (default), `lg` 40px with a 20px icon: the size of a top bar's controls. */
  size?: 'sm' | 'md' | 'lg';
};
```

- `lg` is `h-ctrl-40 w-ctrl-40`, so it follows the density like the other top-bar controls.
- The five 40px frames of the top bar (ThemeToggle and AppearanceMenu at `md`,
  NotificationsPanel.Trigger, SidebarToggle's hamburger, the Topbar's More trigger) move to
  `iconButtonClass({ variant: 'outline', size: 'lg' })`, in a `refactor` commit. They use two sets
  of colors today (`gray-200` and `gray-500`; `--color-border` and `--color-text-secondary`). The
  recipe takes the semantic variables, the visual diff shows which controls move, and every move
  must be that alignment and nothing else.

### Tests

- Shell's hidden twins: the skip link is the first tab stop, hidden until focused and visible
  then; Enter puts the focus on `<main>` and the next Tab lands in the page; `skipLink={false}`
  draws none; in right to left it sits at the top right; at the mobile viewport,
  `expectNoHorizontalOverflow`.
- IconButton: a visible story of both variants and three sizes. Its hidden twin: the `lg` box is
  40px at the default density and 36px in compact, `expectFocusRing`, a click calls `onClick`.
- `make visual-diff STORIES=layout-shell,layout-topbar,layout-sidebar,actions-icon-button,settings-theme-toggle,settings-appearance-menu,overlays-notifications-panel`.

### Removes in BB UI

`SkipLink` and the `#content` wrapper of `src/app/Shell.tsx`, and its `TOPBAR_ICON_BUTTON` classes.

Commits: `feat(react)!: add a skip link to Shell`,
`feat(react): export IconButton with an outline style and a 40px size`,
`refactor(react): draw the top bar's 40px buttons from one recipe`.

<a id="4-menu-trigger"></a>

## 4. Menu.Trigger drawn as a Button

```ts
type MenuTriggerProps = ComponentPropsWithRef<'button'> & {
  /** `unstyled` (default) is today's bare button. A Button variant draws the trigger as that Button. */
  variant?: 'unstyled' | ButtonVariant;
  intent?: ButtonIntent;
  size?: ButtonSize;
  shape?: ButtonShape;
  icon?: ElementType;
  iconPosition?: 'start' | 'end';
  /**
   * A chevron after the text, turned while the menu is open. Default `true` on a drawn trigger with
   * text, `false` on an icon-only shape (`circle`, `square`) and on `unstyled`.
   */
  chevron?: boolean;
};
```

- Button's classes move to an internal `buttonClass()`, as `iconButtonClass` is for IconButton.
  Button and Menu.Trigger both call it: one look, no copy. It stays internal.
- No `asChild`: Cosmos has no slot pattern, and one way to style a trigger is enough.
- The chevron is `aria-hidden`, turns half a turn over `--cosmos-motion-base` while open, and does
  not mirror in right to left. The keyboard (ArrowDown, ArrowUp) and `aria-expanded` are unchanged.
- The ten triggers inside Cosmos, which pass their own classes, stay `unstyled`. Nothing moves.

Tests: a visible story `ButtonTriggers` (a secondary trigger with an icon, a primary one, an
icon-only square). Its hidden twin: each trigger has the height, background and border of a Button
with the same props rendered beside it; the chevron turns while open; ArrowDown opens on the first
item; `expectFocusRing`. `make visual-diff STORIES=overlays-menu`: only the new story appears.

Removes in BB UI: `src/components/menuTrigger.ts`, used by `SavedFilters.tsx` and `PowerMenu.tsx`.

Commit: `feat(react): draw Menu.Trigger as a Button`.

<a id="5-forms"></a>

## 5. Forms: a settings page

SectionCard, StickyScrollNav, FormFooter, FormRow, Input, Textarea, Toggle. One area because BB UI
uses them together on one page, and one story, a settings page, shows them working together.

### SectionCard `id`

`id?: string`, on the `<section>`, so a section list can jump to it. Nothing else changes.

### StickyScrollNav, vertical

```ts
type StickyScrollNavProps = {
  // …every 0.12 prop, unchanged
  /** `horizontal` (default): today's row. `vertical`: a list down the side of the page. */
  orientation?: 'horizontal' | 'vertical';
};
```

- **Vertical**: one item per line, start-aligned, full width, its label wrapping when long. The
  item of the section being read is marked as in the row: `aria-current="location"` and the fill
  that slides (`useIndicator` on the block axis). Sticky at `topOffset` in its column.
- **The list only** (my call): the vertical nav draws its list and nothing around it. The app, or
  the story, puts it in a two-column grid beside the sections; there is no layout wrapper.
- **Narrow screens** (my call): below `lg` it shows the jump select instead of the list, through a
  viewport media query (`lg:` classes), as the row does at `sm` today.
- **Both orientations**: the `<nav>` gets a name, the new label `stickyScrollNav.landmark` ("On
  this page"); it has none today, and a page with a sidebar has two navigation landmarks. After a
  jump the focus moves to the section, without scrolling (it takes `tabIndex={-1}` if it has none,
  as a skip link's target does): the next Tab starts inside it instead of in the nav. A change of
  behavior for the row too, not a break.

### FormFooter

```ts
type FormFooterProps = {
  // …every 0.12 prop, unchanged
  /**
   * A bar stuck to the bottom of its scroll container: a raised surface, border, shadow and
   * padding of its own. `bordered` does not apply. Default `false`.
   */
  sticky?: boolean;
  /** Id of the element that says why the submit button is disabled, for its `aria-describedby`. */
  submitDescribedBy?: string;
};
```

- **Sticky**: `sticky bottom-4`, `--color-bg-elevated`, `rounded-xl`, a 1px border and a shadow.
  The buttons wrap under `extra` on a narrow screen.
- **Focus not obscured** (WCAG 2.4.11): while it is mounted and sticky, the footer sets
  `scroll-padding-bottom` on its scroll container to its own height plus its offset, kept current
  by a `ResizeObserver`, and puts back the previous value as it unmounts. A field that takes the
  focus is then scrolled clear of the bar, with nothing for the app to add. Two sticky footers in
  one container: the last one mounted wins, and the JSDoc says so.
- **The scroll container** (my call) is the footer's nearest scrollable ancestor, or
  `document.documentElement` when the page scrolls on the window. Both cases must work, and each
  has a story.

### FormRow, any control

- `Input` and `Textarea` read the row (`useFieldA11y`), as Select or NumberInput do: the row's
  label names them unless they have their own `aria-label` or `label`, and the row's description
  joins the ids their own `aria-describedby` already lists, after them. PasswordInput follows
  Input.
- `children` may be a function, for any other control:
  `children: ReactNode | ((ids: { labelId: string; descriptionId?: string }) => ReactNode)`.
  No `cloneElement`: a wrapper component between the row and the control swallows the props it
  clones, as ActivityFeed's `__isLast` showed in BB UI.

### Toggle

- **Its name** (my call), as an Input's or a Textarea's, first match wins: an `aria-label` or
  `aria-labelledby` the host passes; then its own `label`'s text (`aria-labelledby` on that text);
  then the label of the FormRow it sits in, which applies only when the Toggle has no label of its
  own. That is the order Toggle has today. FormRow's JSDoc lists Toggle among the controls it names,
  with Input and Textarea added.
- **Its description** (my call) is always in `aria-describedby`, never in the name: its own
  `description`, joined to the row's and to any the host passes. Label and description stay inside
  the `<label>`, so a click on either still flips the switch.
- **Breaking**: a switch named "Sound Two short tones…" is named "Sound". A test that finds it by
  its full text fails.

### Tests

- A visible story `SettingsPage` in `Navigation/Sticky Scroll Nav`: in a two-column grid of the
  story's own, a vertical nav beside four SectionCards with ids, FormRows holding an Input, a
  Textarea, a Toggle with a description and a native `<select>` through the render prop, and a
  sticky FormFooter.
- Hidden twins: the vertical nav marks the section being read as the page scrolls; a jump puts
  the section at the top and the focus on it; the nav is named; below `lg` the select shows and the
  list does not; at the mobile viewport, `expectNoHorizontalOverflow`.
- FormFooter, twice: in a scrolling box, and on a page that scrolls on the window. In each, the bar
  is stuck at the bottom; the scroll container's (the box's, then `<html>`'s)
  `scroll-padding-bottom` equals the bar's height plus its offset, and is gone after unmount; a
  field focused under the bar ends above it. The submit button carries `aria-describedby`.
- FormRow: an Input and a Textarea are named by the row and described by its description; the
  render prop's native control too. Toggle: alone, its name is its label and its description is
  its description; in a FormRow, its own `label` names it, and the row's label only when it has
  none; a host's `aria-label` beats both; a click on the description flips it.
- `make visual-diff STORIES=layout-section-card,navigation-sticky-scroll-nav,forms-form-footer,forms-form-row,forms-toggle`:
  only the new stories appear.

### Removes in BB UI

The `div#id` around each card in `SettingsSection.tsx`; the `VerticalNavigation`, its anchor links
and its scroll code in `SettingsLayout.tsx`; the Discard and Save buttons passed as children, the
sticky classes and the `scroll-mb-24` of the form in `ConfigurationTab.tsx`; the hidden copies of
the descriptions there. The Toggle in `NotificationsSection.tsx` needs nothing: its name is right.

Commits: `feat(react): take an id on SectionCard`, `feat(react): add a vertical StickyScrollNav`,
`feat(react): make FormFooter sticky and describe its submit button`,
`feat(react): let FormRow name and describe any control`,
`fix(react)!: name a Toggle by its label and describe it by its description`.

<a id="6-tables"></a>

## 6. Tables

DataTable and SearchInput.

### `data-*` attributes

- `DataTableProps` and `SearchInputProps` take ``[key: `data-${string}`]: string | number | boolean | undefined``.
- DataTable spreads them on its root. SearchInput spreads them on the `<input>`, with the `id` and
  the `aria-*` it already puts there: the element its `ref` reaches, so a query on the attribute
  returns the field to focus.

### Back to page 1 when the host narrows the rows

- The table goes back to page 1 when the host changes `searchValue`, `filters`, `sort` or
  `pageSize` (my call), as it does when its own controls change them: the four changes the JSDoc of
  `page` already promises. Only the host's changes are missed today, so a filter applied from the
  app's Saved menu can land on page 3 of a shorter list.
- `filters` compares by content, not by identity: a host that builds the object on every render
  does not reset the page. A pure `sameFilters` in `pipeline.ts`. `sort` compares by its `key` and
  `direction`, for the same reason.
- **Both modes** (my call): the table calls `onPageChange(1)` whether `page` is controlled or not.
  A controlled host that passes the page back follows it. A host that keeps its page sees it
  clamped to the last page there is, never an empty one.

### `card={false}`

- `card?: boolean`, default `true`: the name NodeGrid already uses for the same thing. `false`
  drops the border, the corners and the background, for a table in a card of the host's: under the
  card's header, no second frame.
- The cells keep their 16px inset; a host card that runs the table edge to edge sets
  `--cosmos-table-inset`, as SectionCard's `flush` does. SectionCard's `flush` keeps working as it
  is.

### Tests

- Hidden twins: an attribute given to each lands on DataTable's root and SearchInput's input. On
  page 3, the host sets `searchValue`: the table shows page 1 and calls `onPageChange(1)`. With
  `page` controlled it calls `onPageChange(1)` too; a host that passes 1 back shows page 1, and one
  that keeps 3 on a list now two pages long shows page 2, the last. The same for `filters`, `sort`
  and `pageSize`. New `filters` and `sort` objects of the same content keep the page and call
  nothing.
  `card={false}`: border width 0, background transparent, no radius, the toolbar and the pager
  still there.
- Unit: `sameFilters` (same keys and values in another order, a value added, a key removed, an
  empty set).
- `make visual-diff STORIES=tables-datatable,forms-search-input`: only the new stories appear.

### Removes in BB UI

The wrapper `div`s with `data-shortcut-filter` around SearchInput in `LogFilters.tsx` and
`AlertFilters.tsx` and around DataTable in `Hosts.tsx`; the second frame under the panel header of
Partitions, Out of production and Recent actions. The page reset removes nothing: the bug goes.

Commits: `feat(react): pass data attributes through SearchInput and DataTable`,
`fix(react): go back to page 1 when the host narrows a DataTable`,
`feat(react): let DataTable sit in a card of the host's`.

<a id="7-monitoring"></a>

## 7. Monitoring: HealthCheckList and NodeGrid

### HealthCheckList rows at a middle width

- Three layouts, by the list's own width (container queries, as today): stacked below 30rem; two
  lines from 30rem to 48rem; today's one row from 48rem.
- **Two lines**: the first holds the status badge, the name (it takes the room left, and wraps after
  `_`, `-` and `.`), then the latency and the last check at the end; the second, under the name,
  holds the target and then the message, wrapping. A check's output unfolds under them, lined up
  with the name.
- BB UI's Probes panel is a two-thirds column: about 39rem at 1280px and 46rem at 1440px, where each
  check is a stack of five lines today. It gets the two lines.
- **Breaking**: a list between 30rem and 48rem wide lays its rows out on two lines instead of a
  stack.

### HealthCheckList `card={false}`

`card?: boolean`, default `true`, as on NodeGrid and DataTable. `false` drops the list's border,
corners and background in the `list` variant; the group headers keep their tint. In `grid` each
check is already a card, and the prop does nothing there.

### NodeGrid group labels as written

```ts
type NodeGridProps = {
  // …every prop, unchanged
  /** `upper` (default): the group labels in capitals, as today. `asWritten`: as the host wrote them. */
  groupLabelCase?: 'upper' | 'asWritten';
};
```

- The capitals come from `SectionLabel`, which takes the same option, `letterCase`, and drops its
  wide letter spacing with it. One look, one recipe.
- Only the group labels are in capitals by CSS. The status words of the header and of the group
  lines ("40 CRIT") are the `statusBadge` labels, in capitals in their English strings: an app that
  wants them otherwise passes those labels. NodeGrid's legend writes its words as given.

### Tests

- HealthCheckList hidden twins, each list in a box of a fixed width: at 360px the parts stack; at
  560px the latency and the last check sit on the name's line and the message under the name; at
  800px one row, as today. `card={false}`: no border, background or radius, and the toggles still
  take the focus. At the mobile viewport, `expectNoHorizontalOverflow`.
- NodeGrid: `groupLabelCase="asWritten"` shows `fn_compute` with `text-transform: none`; the
  default still draws capitals. SectionLabel: `letterCase` in a hidden twin.
- `make visual-diff STORIES=monitoring-health-check-list,monitoring-node-grid,atoms-section-label`:
  the two-line rows of the stories that sit in a middle-width box, and the new stories.

### Removes in BB UI

Nothing in code. The Probes checks read on two lines and lose their second frame in the host page;
the maps write `fn_compute` as everywhere else.

Commits: `feat(react)!: lay HealthCheckList rows on two lines at a middle width`,
`feat(react): let HealthCheckList sit in a card of the host's`,
`feat(react): let NodeGrid keep the case of its group labels`.

<a id="8-tooltiphelp"></a>

## 8. TooltipHelp `icon`

```ts
type TooltipHelpProps = {
  // …every 0.12 prop, unchanged
  /** `help` (default): a question mark, named `labels.label`. `info`: an "i", named `labels.info`. */
  icon?: 'help' | 'info';
};
```

`info` is for a note that explains rather than helps (BB UI's note on generated history). Same
size, colors, focus and tooltip as `help`. A new label, `tooltipHelp.info`.

Tests: a visible story with both icons; its hidden twin checks the name of each and that the
tooltip opens on focus. `make visual-diff STORIES=feedback-tooltip`: only the new story appears.

Removes in BB UI: nothing; `HistoryNote` passes `icon="info"`.

Commit: `feat(react): add an info icon to TooltipHelp`.

<a id="9-kpi-cards"></a>

## 9. KPI cards: a node after the label, and a grid

### KpiCard `labelTrailing`

```ts
type KpiCardProps = {
  // …every 0.12 prop, unchanged; `label` stays a string
  /** A node right after the label, on its line: a `TooltipHelp`, a `Badge`. */
  labelTrailing?: ReactNode;
};
```

- `label` stays a string: it is the card's text a screen reader reads, and the CSS sets it in
  capitals and hyphenates it. A `ReactNode` label, as BB UI first proposed, would put a button
  inside that text. `labelTrailing` is the name `Input` and `Textarea` already give the same slot.
- It sits right after the label's text, outside the capitals (a badge keeps its own case), before
  the icon chip at the end of the line. It wraps with the label in a narrow card.
- On a card with `href` or `onClick` the whole card is one link or button: `labelTrailing` must
  hold nothing that takes the focus. In development, KpiCard warns once when it does.

### KpiGrid

A new component (`data/KpiGrid.tsx`, `Data/Kpi Grid`, `make counts`): a row of KPI cards that
never leaves a hole.

```ts
type KpiGridProps = ComponentPropsWithRef<'div'> & { children: ReactNode };
```

- **Count** (my call): only what `Children.toArray` keeps counts, so a falsy child (a card left out
  by a condition, BB UI's GPU tile) is dropped and changes the layout. A child component that
  returns `null` still counts and takes a cell: the JSDoc says so, and says to leave such a card out
  with a condition instead.
- **Columns that fit**: by the grid's own width (a container query, as the app's main column is not
  the screen): a card needs 14rem, so two from 30rem, three from 45rem, four from 60rem, five from
  75rem, six from 90rem. Six is the most a row holds (my call).
- **Rows**: as few as fit, the cards spread over them as evenly as possible, the fuller rows first;
  each card of a row takes an equal share of it. Past six cards the same rule holds (my call):
  seven make a row of four and a row of three, and the cards of the shorter last row stretch, so no
  hole is left.

  | Cards | 2 fit         | 3 fit     | 4 fit | 5 fit | 6 fit |
  | ----- | ------------- | --------- | ----- | ----- | ----- |
  | 3     | 2 + 1         | 3         | 3     | 3     | 3     |
  | 4     | 2 + 2         | 2 + 2     | 4     | 4     | 4     |
  | 5     | 2 + 2 + 1     | 3 + 2     | 3 + 2 | 5     | 5     |
  | 6     | 2 + 2 + 2     | 3 + 3     | 3 + 3 | 3 + 3 | 6     |
  | 7     | 2 + 2 + 2 + 1 | 3 + 2 + 2 | 4 + 3 | 4 + 3 | 4 + 3 |

  One column below 30rem. Two cards share one row from 30rem.

- **Cells**: each counted child sits in a cell of its own, which the card fills to the row's
  height. The model is a pure function (`kpiGridRows(count, columns)`). It gives each cell its span
  at each step, and the grid its number of columns, as CSS variables set inline; the container
  query classes read the variables. The class names stay fixed, so the rule holds for any count
  with no class table per count.

### Tests

- Unit, `kpiGridModel.test.ts`: the table above, one card, and twelve cards (balanced rows, never
  more than six to a row).
- KpiCard: a visible story `LabelTrailing` (a TooltipHelp `info` and a Badge after the label). Its
  hidden twin: the trailing node follows the label on its line and keeps its case; the help opens
  its tooltip on focus; in right to left it sits on the label's left.
- KpiGrid: a visible story of four and five cards. Hidden twins, each grid in a box of a fixed
  width: five cards at 50rem make rows of three and two, and every row is full; four at 40rem make two by
  two; seven at 100rem make rows of four and three, every row full; a card removed by a condition
  changes the rows; at the mobile viewport one column and `expectNoHorizontalOverflow`.
- `make visual-diff STORIES=data-kpi-card,data-kpi-grid`: only the new stories appear.

### Removes in BB UI

`KpiRow.tsx` and its custom `kpi` breakpoint in `index.css`; the note band of `KpiVisual`, as the
help of each tile moves after its title; `SimulatedBadge` moves from the value to the label.
`ExpressionNote` stays: it writes the help.

Commits: `feat(react): add a node after KpiCard's label`, `feat(react): add KpiGrid`.

<a id="10-stalebadge"></a>

## 10. StaleBadge, exported

```ts
type StaleBadgeProps = {
  /** When the last data came in. `null`: the source never answered. */
  since: DateTimeValue | null;
  /**
   * After how long the data is stale, in ms (BB UI passes three refresh periods). Set: the badge
   * says "fresh" until `since + staleAfter`, "stale" after. Unset: "stale", as today, the host
   * having decided.
   */
  staleAfter?: number;
  now?: Date | number;
  /** IANA zone of the full time in the tooltip. */
  timeZone?: string;
  /** Shows the full time of the data in a tooltip, as `RelativeTime`'s `tooltip`. Default `false`. */
  tooltip?: boolean;
  labels?: Partial<StaleBadgeLabels>;
  className?: string;
};
```

- Exported from `status/index.ts`, with a story page of its own (`Status/Stale Badge`,
  `make counts`). The name stays: it is the one the labels already carry, and stale is the state
  it is for.
- **Three states**: fresh (neutral, new label `fresh(since)`, "Updated 12 seconds ago"), stale
  (amber, the `stale` label unchanged), never answered (neutral, new label `never`, "No data yet").
  Never answered wins over a `staleAfter`: no "stale since 1970". The words carry the state; the
  color only repeats it. The badge says whether the data still comes in, never how the system is.
- **Never answered** shows only when the host passes `since: null`, explicitly (my call). No other
  value (a 0, an empty string) means it.
- **Time**: with `staleAfter` and no `now`, one timer turns the badge stale at `since + staleAfter`;
  no polling. With `now`, no timer.
- **The components that draw it today** keep their output. MonitorRow, HealthSummary and
  HealthMatrix draw the badge only when their `stale` prop is set (`stale !== undefined`), and pass
  it as `since`, with no `staleAfter`. That prop is a `DateTimeValue` (`Date | number | string`),
  which holds no `null`: none of them can pass one, and each still says "stale". SectionCard does
  not draw the badge at all: its `stale` is a boolean, and its words are its own `staleLabel`.

Tests: unit, a pure `freshnessOf(since, staleAfter, now)` (fresh, stale, never; the boundary);
a visible story of the three states; hidden twins: the text and color of each, the badge turning
stale once `staleAfter` (300 ms in the story) has passed, waited for with `waitFor`, and the full
time in the tooltip. `make visual-diff STORIES=status-stale-badge,status-status-badge,monitoring-monitor-row,monitoring-health-summary,monitoring-health-matrix`:
the existing stories do not move.

Removes in BB UI: the `HealthDot`, its `Tooltip` and its focusable wrapper in `SourceTiles.tsx`,
with `freshness` and `freshnessName` in `src/components/freshness.ts`. The app keeps the text of a
pack's refresh period and version, which is its own.

Commit: `feat(react): export StaleBadge with fresh and never-answered states`.

<a id="11-timerangeselect"></a>

## 11. TimeRangeSelect

A new component (`forms/TimeRangeSelect.tsx`, `Forms/Time Range Select`, `make counts`): a select of
relative ranges, and an optional Pause button.

```ts
type TimeRangeOption = {
  /** What `value` holds, and what a URL can carry: `'15m'`. */
  value: string;
  /** Its length, in ms. */
  ms: number;
  /** The text of the option. Default `labels.last(count, unit)`, from `ms`: "Last 15 minutes". */
  label?: string;
};

type TimeRangeSelectProps = {
  /** Default `TIME_RANGES`: 5 and 15 and 30 minutes, 1 and 6 and 24 hours, 7 days. */
  ranges?: readonly TimeRangeOption[];
  value?: string;
  /** Default: the first range. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Whether the data is paused, when controlled. */
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** As every field. Default `md`. */
  size?: FieldSize;
  labels?: Partial<TimeRangeSelectLabels>;
  className?: string;
};
```

- `TIME_RANGES` is exported, so a host finds the `ms` of a value it got from a URL.
- **The Pause button** shows when `paused`, `defaultPaused` or `onPausedChange` is given, as
  DataTable shows its search field when one of its search props is. It reads "Pause" with a pause
  icon, "Resume" with a play icon once paused; its name changes, so it takes no `aria-pressed`.
  The range can change while paused.
- **Labels**: `range` (the select's name, "Time range"), `pause`, `resume`, and
  `last(count, unit)` with `unit` one of `second`, `minute`, `hour`, `day`, so plurals and word
  order stay with the language ("Last hour", "Last 6 hours"). A pure `rangeParts(ms)` picks the
  largest unit that divides `ms`.
- The range and the pause are each a controlled or uncontrolled pair, on `useControllableState`.
  The select and the button wrap on a narrow screen.

Tests: unit, `rangeParts` and the default labels in English and French. A visible story with and
without Pause. Hidden twins: picking a range calls `onChange('6h')`; the button calls
`onPausedChange(true)` then `(false)` and changes its name and icon; no button without the pause
props; `LabelsProvider` translates the options; at the mobile viewport,
`expectNoHorizontalOverflow`. `make visual-diff STORIES=forms-time-range-select`.

Removes in BB UI: `src/components/TimeRangeControls.tsx` and its `RANGES` labels. The URL and
session sync (`useRangeUrlSync`) stays in the app.

Commit: `feat(react): add TimeRangeSelect`.

<a id="12-lineareachart"></a>

## 12. LineAreaChart `min` and `max`

```ts
type LineAreaChartProps = {
  // …every 0.12 prop, unchanged
  /** Bottom of the y axis. Default 0, as today. */
  min?: number;
  /** Top of the y axis. Default: from the data, as today. */
  max?: number;
};
```

- The y axis takes `domain={[min ?? 0, max ?? 'auto']}`, Recharts' own default when both are
  unset, so a chart without them draws as today.
- A value outside `min` and `max` stretches the axis to show it (`allowDataOverflow` stays off), as
  Sparkline's `min` and `max` do: no point is drawn off the chart. The JSDoc says so.
- Stacked series: the same domain, on the sum.
- No new words: no labels. The rules of `packages/charts/CLAUDE.md` hold as they are.

Tests: a visible story `Domain` (a power chart from 0 to its capacity). Its hidden twin reads the
axis ticks from the Recharts DOM (`storybook-recharts.tsx`): the first tick is `min`, the last is
`max`; a value above `max` moves the last tick past it. The existing stories, the HTML-in-labels,
theme and empty ones included, pass unchanged. `make visual-diff STORIES=charts-line-area`: only
the new story appears.

Removes in BB UI: nothing; `PowerChart.tsx` gets a fixed axis.

Commit: `feat(charts): set the ends of LineAreaChart's y axis`.

<a id="13-logviewer"></a>

## 13. LogViewer `onLineClick`

```ts
type LogViewerProps = {
  // …every 0.12 prop, unchanged
  /** Makes each line a button: a click, Enter or Space calls this with the line. */
  onLineClick?: (line: LogLine) => void;
};
```

- The line's parts (time, level, source, message) are drawn in a `<div role="button" tabIndex={0}>`
  that fills the row after the expand toggle. A native `<button>` would make the line's text
  impossible to select in Chromium, and the reader must still be able to copy it. Enter on keydown
  and Space on keyup call it, as on a native button; Space does not scroll the log. The toggle
  stays its sibling: a control never nests in another. The line is named by its text, as the row
  reads today: no new label.
- A click that ends a text selection inside the line does not call it: the reader was copying.
- The row takes a pointer cursor and the hover tint of its tone; the focus indicator is inset.
- One tab stop per drawn line, about forty in a window, as DataTable's clickable rows have one per
  row. The log keeps its own tab stop.
- **Windowing**: the line whose button or toggle has the focus stays drawn while it scrolls out of
  view, as DataTable's virtualized rows do. Today a focused toggle is unmounted when its row leaves
  the window, and the focus falls to `<body>`.
- `onOpenLine` stays: the expanded line's "Open details" keeps working beside it.

Tests: a visible story `ClickToOpen` (a drawer opens on the line clicked). Hidden twins: a click
calls `onLineClick` with the line; Enter and Space too; a mouse drag that selects text does not; the
toggle expands without calling it; a focused line scrolled out of view keeps the focus; axe passes
with no `nested-interactive`; in right to left the toggle stays first. `make visual-diff STORIES=monitoring-log-viewer`:
only the new story appears.

Removes in BB UI: the expand step before "Open details" in `src/pages/Logs.tsx`.

Commit: `feat(react): open a LogViewer line with a click`.

## New labels

Each key gets its English in its group's `labels.ts`, its French in `locales/fr/frenchLabels.ts`,
and is registered in `labels/cosmosLabels.ts` and `labels/englishLabels.ts`.

| Key                         | English                                 | French                                                            |
| --------------------------- | --------------------------------------- | ----------------------------------------------------------------- |
| `shell.skipToContent`       | Skip to content                         | Aller au contenu                                                  |
| `stickyScrollNav.landmark`  | On this page                            | Sur cette page                                                    |
| `tooltipHelp.info`          | More information                        | Plus d'informations                                               |
| `staleBadge.fresh(since)`   | Updated 12 seconds ago                  | Mis à jour il y a 12 secondes                                     |
| `staleBadge.never`          | No data yet                             | Pas encore de données                                             |
| `timeRangeSelect.range`     | Time range                              | Période                                                           |
| `timeRangeSelect.pause`     | Pause                                   | Mettre en pause                                                   |
| `timeRangeSelect.resume`    | Resume                                  | Reprendre                                                         |
| `timeRangeSelect.last(n,u)` | Last 15 minutes, Last hour, Last 7 days | Les 15 dernières minutes, La dernière heure, Les 7 derniers jours |

## Decisions

The draft left seven choices open, each with a default. I kept every default (2026-12-14):

1. **The skip link is on by default.** WCAG 2.4.1 wants a way past the navigation on every page,
   and the app that needs it most is the one that does not know to ask. The cost is a new first
   tab stop in every Shell; `skipLink={false}` turns it off.
2. **HealthCheckList's two-line step is automatic**, by the list's width. No `layout` prop.
3. **`useShortcut` takes sequences** in this wave, so BB UI drops its `g` code.
4. **KpiCard gets `labelTrailing`**, not a `ReactNode` label: the name Input already uses, and the
   label stays the card's text.
5. **IconButton is exported**, and the top bar's five 40px buttons move to its outline style and
   its semantic colors.
6. **StaleBadge keeps its name** though it now says "fresh" too.
7. **A StickyScrollNav jump moves the focus** to the section, in both orientations.

A check by the builder then raised six questions. The answers are written where they apply, each
marked "(my call)": FormFooter's scroll container, the vertical StickyScrollNav's layout and
breakpoint, `onPageChange(1)` with a controlled `page`, KpiGrid past six cards and the children it
counts, the order of a Toggle's name, and when StaleBadge says "never".

## Summary

| #   | PR area            | Components                                                                 | BB UI workaround it removes                                                                                    |
| --- | ------------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1   | Overlays           | Modal, Modal.Alert, ConfirmationModal, Drawer, CommandPalette              | The focus effects of `ReasonDialog.tsx` and `SavedFilters.tsx`, the record and restore of `Palette.tsx`        |
| 2   | Keyboard shortcuts | `useShortcut`, `matchesHotkey`, `isTypingTarget`, HelpOverlay              | `useShortcut`, `useGuardedKeys` and the `g` window of `shortcuts.ts`, and `keys.ts`                            |
| 3   | Shell and top bar  | Shell, IconButton (exported), the top bar's 40px buttons                   | `SkipLink`, the `#content` wrapper and `TOPBAR_ICON_BUTTON` in `Shell.tsx`                                     |
| 4   | Menu trigger       | Menu.Trigger, Button                                                       | `menuTrigger.ts`                                                                                               |
| 5   | Forms              | SectionCard, StickyScrollNav, FormFooter, FormRow, Input, Textarea, Toggle | The `div#id` wrappers, the home-built section list, the footer's children and classes, the hidden descriptions |
| 6   | Tables             | DataTable, SearchInput                                                     | The three `data-shortcut-filter` wrappers; the double frame in the panels                                      |
| 7   | Monitoring         | HealthCheckList, NodeGrid, SectionLabel                                    | Nothing in code: the Probes rows and frame, the capitals on the maps                                           |
| 8   | TooltipHelp        | TooltipHelp                                                                | Nothing: `HistoryNote` passes `icon="info"`                                                                    |
| 9   | KPI cards          | KpiCard, KpiGrid (new)                                                     | `KpiRow.tsx` and its breakpoint, the note band of `KpiVisual`                                                  |
| 10  | StaleBadge         | StaleBadge (exported)                                                      | The dot, tooltip and wrapper of `SourceTiles.tsx`, `freshness` and `freshnessName`                             |
| 11  | TimeRangeSelect    | TimeRangeSelect (new)                                                      | `TimeRangeControls.tsx`                                                                                        |
| 12  | LineAreaChart      | LineAreaChart                                                              | Nothing: the power chart gets a fixed axis                                                                     |
| 13  | LogViewer          | LogViewer                                                                  | The expand step before "Open details" in `Logs.tsx`                                                            |
