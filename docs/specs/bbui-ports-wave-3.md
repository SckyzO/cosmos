# Spec: what the BlueBanquise UI needs from Cosmos, wave 3

> Status: approved (2026-12-18)

## Intent

BB UI's Settings and Profile rework (BB UI #103, #106, #107) is built on Cosmos 0.16.0. It left
four workarounds in BB UI, each written down in its `docs/cosmos-ports.md`, and one component it
still needs:

- **`IconPicker`**, new: an admin picks an icon for each custom link of the sidebar.
- **`StatefulSaveButton`** takes no `type` and no `aria-describedby`. BB UI sets the description
  through the button's ref in a layout effect, and saves on Enter from the form's `onKeyDown`.
- **`NumberInput`** commits and cleans up its text only on blur, and has no whole-number mode.
  Typing "12" then Enter saves before the field has taken the value, so BB UI blurs the field with
  `flushSync` and gives the focus back. A decimal typed in a whole-number field stays on screen,
  so BB UI redraws the field with a `key` change.
- **`PageContainer`** cannot sit inside another: both paddings add up. BB UI's Settings and
  Profile sit in the shell's container and pass `className="max-lg:p-0!"` to their own.

Every change is opt-in or fixes a case that was wrong. None is breaking: an app that changes
nothing renders as before, except a nested `PageContainer`, which loses the padding it doubled.

## Out of scope

- The list of icons. `IconPicker` knows nothing of lucide's full set: the app hands it the short
  list and, if it wants, a function that loads the rest. BB UI owns its list and its lazy chunk.
- Rendering a stored icon name outside the picker (a sidebar item). That is the app's map.
- A decimal precision option on `NumberInput` (`decimals={2}`). Only whole numbers are asked for.

## Landing order

Four PRs, each from `main`, independent of the others, in any order. One release after the four.

| #   | PR                                          | Kind                   |
| --- | ------------------------------------------- | ---------------------- |
| 1   | [StatefulSaveButton](#1-statefulsavebutton) | `feat(react)`, 2 props |
| 2   | [NumberInput](#2-numberinput)               | `feat(react)`          |
| 3   | [PageContainer](#3-pagecontainer)           | `fix(react)`           |
| 4   | [IconPicker](#4-iconpicker)                 | `feat(react)`, new     |

Every PR follows CONTRIBUTING's checklist: `make check-quick`, the visual diff of what it touches,
`make counts` for the new component, story-only changes in their own `docs(react)` commit.

<a id="1-statefulsavebutton"></a>

## 1. StatefulSaveButton: `type` and `aria-describedby`

- `type?: 'button' | 'submit'`, default `'button'` as today. With `'submit'`, Enter in a field of
  the form submits it, through the button, as a native form does. In `saving` and `saved` the
  button still ignores the activation: a submit then does nothing.
- `'aria-describedby'?: string`, handed to the `<button>`. The reason a save is blocked (a field
  in error, two states that look the same) is written next to the button and named here.
- Stories: a hidden test story for each: Enter in a field of a form submits once with
  `type="submit"`, and not in `saving`; the button's description is the text it points at.

<a id="2-numberinput"></a>

## 2. NumberInput: commit on Enter, and `integer`

- **Enter commits.** Enter in the field does what leaving it does: an out-of-range number is
  clamped, an empty field gets its value back, the text is rewritten as the value, and `onChange`
  is called when the value changed. Enter is not prevented: in a form, the submit that follows
  sees the committed value.
- **`integer?: boolean`**, default `false`. A whole-number field:
  - only a whole number reaches `onChange` while typing ("1.5" does not);
  - on commit (blur or Enter) a decimal is rounded to the nearest whole number, then clamped, and
    the text shows the result;
  - `inputMode="numeric"` on the input, so a phone shows digits;
  - the step stays the host's: `step` should be whole, and the docs say so.
- The rule of the commit is a pure function next to `useNumberDraft` (`numberDraft.ts`), with unit
  tests: clamp, empty, rounding, rounding then clamping, a value unchanged.
- Stories: a hidden test story for Enter (in range, out of range, empty) and one for `integer`
  (typing "2.5" calls nothing, blur shows "3" and reports 3); a visible `Integer` story.

<a id="3-pagecontainer"></a>

## 3. PageContainer: a nested container takes no padding

- `PageContainer` tells its children it is there (a context in `layout/`). A `PageContainer`
  inside another keeps its width and its centering and drops its padding: the outer one already
  gives the page its padding, at every width.
- No prop. A page that rendered two nested containers loses the doubled padding, which was never
  intended: it is a `fix(react)`, and the changelog says what moves.
- Stories: a hidden test story checks that a nested container has no padding and keeps its
  `max-width`; the docs say a page inside an app shell that already has one gets no padding.

<a id="4-iconpicker"></a>

## 4. IconPicker

A field that picks one icon from a list the app gives. Title `Forms/Icon Picker`, file
`forms/IconPicker.tsx`.

### Props

```ts
type IconMap = Record<string, ComponentType<{ className?: string }>>;

type IconPickerProps = {
  value?: string; // the icon's name, as keyed in the maps
  defaultValue?: string;
  onChange?: (name: string) => void;
  open?: boolean; // the panel
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  icons: IconMap; // the short list, 20 to 50 icons, in the order shown
  loadMore?: () => Promise<IconMap>; // the rest, loaded on demand
  labels?: Partial<IconPickerLabels>;
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>; // the trigger
} & FieldA11yProps; // id, aria-label, aria-labelledby, aria-describedby on the trigger
```

`value` / `defaultValue` / `onChange` are the controlled pair of the Component API, built on
`useControllableState`. The picker opens and closes itself, so the Component API gives it the
open pair too: `open` / `defaultOpen` / `onOpenChange`.

### Behavior

- **Trigger.** An icon button that shows the picked icon. As MarkStylePicker's, its name is the
  field's name (a FormRow's label, the app's `aria-label` or `aria-labelledby`, else
  `labels.label`), then the picked icon in words (`labels.value(name)`): "Icon house". The panel
  is a dialog named by the field's name alone. It opens a panel next to it, on the shared
  `FloatingPanel` (portal, outside click, Escape on the overlay stack, focus back on the trigger
  when it closes).
- **Unknown value.** A value in neither the short list nor the loaded rest shows a neutral
  placeholder icon. When `loadMore` is given, the picker loads the rest once, on mount, so a value
  picked from it last time shows its icon.
- **Panel.** A search field on top, focused when the panel opens, then the grid of icons, each a
  button named by its icon's name, the picked one marked (`aria-selected` or `aria-pressed`, by
  the role the grid takes).
- **Search.** Filters by name, case ignored, a space matching a hyphen ("arrow down" finds
  `arrow-down`), on the short list and, once loaded, on the rest. No match reads
  `labels.noResults`. The grid draws at most 240 icons; past that it says how many match and asks
  to type more (`labels.moreMatches(count)`), so the full lucide set (1,600+) never draws at once.
- **Loading the rest.** With `loadMore`, an `labels.allIcons` button closes the grid. It loads,
  shows `labels.loading` while it waits, then adds the loaded icons after the short list (no
  duplicate names) and keeps the search. A rejection shows `labels.loadError` with a retry. One
  load at most per picker; the app's function is expected to cache its own import.
- **Keyboard.** The grid is one tab stop. The arrow keys move by one cell and by one row, Home and
  End go to the first and last cell, Enter or Space picks, calls `onChange`, closes the panel and
  gives the focus back to the trigger. Down from the search field enters the grid. Escape closes.
  Arrows follow the reading direction (right to left flips left and right).
- **Labels.** `label`, `value: (name) => string`, `search`, `noResults`, `moreMatches: (count) => string`,
  `allIcons`, `loading`, `loadError`, `retry`, in `forms/labels.ts`, registered in the two label
  files, with their French in `locales/fr/`.

### Stories

A visible `Default` (a short list of 30), `WithAllIcons` (a `loadMore` that resolves lucide's
`icons` export, mapped to kebab-case names), `Disabled`; hidden test stories for the keyboard,
the search (match, no match, hyphen), the load (loading, error then retry), the unknown value, the
controlled pair, a phone width (no sideways scroll) and right to left arrows.

## What BB UI does after the release

BB UI's part E bumps to the release, adds the icons of its custom links, and removes the four
workarounds above, each with the test that covers it. The nested `PageContainer` moves Settings
and Profile up by the doubled padding from `lg` up: BB UI checks it against its mockup before it
merges.
