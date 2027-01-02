# Appearance

Eight settings restyle every component at once. Each one is a class or an attribute on the
`<html>` element, so a component never carries a per-theme class. Storybook has a toolbar menu for
each; the
[Foundations/Appearance](https://sckyzo.github.io/cosmos/?path=/docs/foundations-appearance--docs)
page shows them side by side.

| Setting           | On `<html>`      | Values                                                                                              | None means    |
| ----------------- | ---------------- | --------------------------------------------------------------------------------------------------- | ------------- |
| Theme             | one class        | `sand`, `dark`, `deep-blue`                                                                         | `light`       |
| Accent            | `data-accent`    | `indigo`, `violet`, `purple`, `rose`, `teal`, `cyan`, `graphite`, `red`, `orange`, `amber`, `green` | `blue`        |
| Font              | `data-font`      | `inter`, `plex`, `montserrat`, `open-sans`, `system`                                                | Outfit        |
| Text size         | `data-text-size` | `sm`, `lg`, `xl`                                                                                    | the default   |
| Density           | `data-density`   | `compact`, `comfortable`                                                                            | the default   |
| Corner radius     | `data-radius`    | `none`, `sm`, `lg`                                                                                  | the default   |
| Animations        | `data-motion`    | `reduced`                                                                                           | full motion   |
| Reading direction | `dir`            | `rtl`                                                                                               | left to right |

```html
<html
  class="sand"
  data-accent="teal"
  data-font="inter"
  data-text-size="lg"
  data-density="compact"
  data-radius="lg"
  data-motion="reduced"
  dir="rtl"
></html>
```

The font, text size, density, radius and motion attributes also work on an element below
`<html>`, for one part of a page.

## Themes

A theme is one class, and only one at a time.

| Theme       | Class        | Look                                         |
| ----------- | ------------ | -------------------------------------------- |
| `light`     | _(none)_     | Cool gray, the default                       |
| `sand`      | `.sand`      | Warm beige light theme                       |
| `dark`      | `.dark`      | Neutral black/gray, softened (no pure black) |
| `deep-blue` | `.deep-blue` | Navy dark theme                              |

`.dark` and `.deep-blue` both enable Tailwind's `dark:` variant.

## Accents

`data-accent` swaps the whole `--color-brand-*` scale, and with it `--color-accent` and the focus
ring. Leave it off for `blue`. The others are `indigo`, `violet`, `purple`, `rose`, `teal`,
`cyan`, `graphite`, `red`, `orange`, `amber` and `green`.

`red`, `orange`, `amber` and `green` look like the status colors (error, warning, success): a red
primary button reads as a destructive action. Offer them last in any picker, after the others.

Every theme and accent pair meets WCAG AA for body text, accent-colored links and white text on
the accent (4.5:1), and 3:1 for the focus ring. In the repository,
`pnpm --filter @sckyzo/cosmos-theme test` checks those pairs in the CSS files
(`scripts/check-contrast.mjs`), and the CI runs axe on every story, with its color contrast rule in
light, sand and deep blue.

### A brand color of your own

Give the `--color-brand-*` scale your color, after the theme's imports and outside any `@layer`. It
takes the place of blue, the accent drawn when `data-accent` is not set:

```css
@import 'tailwindcss';
@import '@sckyzo/cosmos-theme/tailwind';
@import '@sckyzo/cosmos-theme/vars';

:root {
  --color-brand-25: #f2fbf9;
  --color-brand-50: #e6f7f3;
  --color-brand-100: #c9ece4;
  --color-brand-200: #9bdccd;
  --color-brand-300: #62c4b0;
  --color-brand-400: #33a792; /* links and active labels on a dark theme */
  --color-brand-500: #118272; /* filled buttons, under white text, and the focus ring */
  --color-brand-600: #0b6557; /* links and active labels on a light theme */
  --color-brand-700: #0a5147;
  --color-brand-800: #0a4139;
  --color-brand-900: #0a362f;
  --color-brand-950: #041f1b;
}
```

The contrast of your scale is yours to check: 4.5:1 for white on `500`, for `600` on the light
surfaces and for `400` on the dark ones, and 3:1 for the focus ring, `500` on every surface. Leave
the accents out of the pickers: picking one would replace it.

## Fonts

`data-font` swaps `--font-sans`. Leave it off for Outfit. The others are `inter`, `plex` (IBM Plex
Sans), `montserrat`, `open-sans`, and `system`, the platform's UI font. Each one loads from its
own subpath, so import only the fonts you offer; `system` loads nothing. The mono font stays
JetBrains Mono.

```css
@import '@sckyzo/cosmos-theme/fonts'; /* Outfit + JetBrains Mono */
@import '@sckyzo/cosmos-theme/fonts/inter';
```

Then set it on `<html>`, or from the app, here with a choice between the fonts imported:

```tsx
import { useState } from 'react';
import { Select, type CosmosFont } from '@sckyzo/cosmos-react';

export function FontSetting() {
  const [font, setFont] = useState<CosmosFont>('inter');
  const change = (next: CosmosFont) => {
    setFont(next);
    document.documentElement.dataset.font = next; // <html data-font="inter">
  };
  return (
    <Select
      label="Font"
      value={font}
      onChange={(event) => change(event.target.value as CosmosFont)}
      options={[
        { value: 'inter', label: 'Inter' },
        { value: 'system', label: 'System font' },
      ]}
    />
  );
}
```

## Text size

`data-text-size` scales every `text-*` size to 93.75% (`sm`), 112.5% (`lg`) or 125% (`xl`). Leave
it off for 100%. Only the text grows: spacing keeps its `rem` values, so layouts keep their
density. Sizes written in pixels, such as `text-[13px]`, don't scale; use `text-2xs` (11px) and
`text-3xs` (10px) for small labels.

## Density

`data-density` tightens or loosens the vertical rhythm of every control and row at once:
`compact`, none for the default, or `comfortable`. Only the heights and the vertical padding of
rows move; panel padding, gaps and horizontal padding stay. It applies on touch screens too: the
user's choice wins.

| Token                          | Default    | `compact` | `comfortable` | Used by                     |
| ------------------------------ | ---------- | --------- | ------------- | --------------------------- |
| `h-ctrl-28` … `h-ctrl-64`      | 28–64px    | 4px less  | 4px more      | buttons, fields, segments   |
| `py-row-4` … `py-row-24`       | 4–24px     | 2px less  | 2px more      | list rows, menu items, tabs |
| `py-cell-head`, `py-cell-body` | 12px, 14px | 8px, 10px | 16px, 20px    | table cells                 |

The token is named by its default size: `h-ctrl-36` is `h-9` at the default density. The smallest control, 28px,
stays at 24px in `compact`, the WCAG 2.5.8 floor, and `py-row-5` stops at 4px for the same
reason. They are `--spacing-ctrl-*`, `--spacing-row-*` and `--spacing-cell-*` theme variables, so
any utility of the spacing scale takes them (`h-ctrl-36`, `min-h-ctrl-36`, `size-ctrl-32`,
`py-row-8`). Use them for a control or a row of your own and it follows the page.

`data-density="default"` on an element opts a part of a compact or comfortable page out (a
`DataTable` with its own `density` does this).

## Radius

`data-radius` rescales every corner at once: `none`, `sm`, none for the default, or `lg`. It
rebuilds Tailwind's own `--radius-*` variables, the ones `rounded-sm` to `rounded-4xl` read, so a
component needs nothing more than those utilities.

| Step      | `--radius-*`                    | `rounded-lg` (8px by default) |
| --------- | ------------------------------- | ----------------------------- |
| `none`    | 2px, every one                  | 2px                           |
| `sm`      | half of Tailwind's              | 4px                           |
| (default) | Tailwind's, nothing moves       | 8px                           |
| `lg`      | one and a half times Tailwind's | 12px                          |

`rounded-full` and `rounded-none` are literals and never change: avatars, status dots, switches,
badges and pill buttons stay round at every step. A corner that must follow the page goes through
the scale. A bare `rounded` is a fixed `0.25rem` in Tailwind 4, so write `rounded-sm` (the same
value, through the variable); an arbitrary `rounded-[10px]` is fixed too, and
`rounded-[calc(var(--radius-lg)*1.25)]` is not. `data-radius="default"` on an element opts a part
of the page out of its parent's radius.

## Animations

Cosmos animates a little, and only to show where something comes from or goes: a panel that opens
fades and grows out of its trigger, a window fades over a scrim, the drawer slides. Every duration
is a token (`--cosmos-motion-fast` 120ms, `--cosmos-motion-exit` 80ms, `--cosmos-motion-exit-lg`
120ms, `--cosmos-motion-base` 200ms, `--cosmos-motion-slow` 300ms, see
[Tokens and focus](tokens.md#motion)), and the animations are CSS only.

`data-motion="reduced"` sets every one of those durations to 0, for a reader who wants it in this
app. It sits on top of the device's `prefers-reduced-motion`, which does the same, so a visitor
who asked their system for less motion gets it with no attribute. With both off, motion is on by
default. A panel that closes unmounts at once when nothing is left to play, so nothing waits for
an animation that does not run.

Some small ones answer an action or a state, and follow the same tokens. A pressed `Button` sits 1px
lower and comes back over 80ms (`variant="link"`, a disabled and a loading button stay still).
A card that can be clicked, a `Card` with `interactive`, a `KpiCard` with `href` or `onClick`, the
cards of `OptionPicker` and `PalettePicker`, rises 2px with a soft shadow under the pointer, and
2px on keyboard focus, over 200ms. The copy icon of `Clipboard` (and of the copy button of
`CodeBlock`) cross-fades into a check over 120ms and back after its 1.5 seconds, and the icons of
`ThemeToggle` turn a quarter as one theme gives way to the next. Content takes the place of a
skeleton with a fade over 200ms (`KpiCard`, `BarList`, `KanbanBoard` and `SectionCard`, on their
`loading` prop), unless it was there from the first render: nothing fades when a page loads.

The decorative loops, which never end (the ping of `HealthDot` and of the `NotificationsPanel`
count, the pulse of `Skeleton`, of the auto refresh dot, of `StatefulSaveButton` when it has
unsaved changes and of the `Lightbox` while a picture loads), stop under either. Spinners keep
turning: they say "in progress", which reduced motion does not take away.

## Reading direction

Set the native `dir` attribute on `<html>` or on any ancestor. Tailwind's `rtl:` variant is redefined to
follow the nearest `dir` attribute, so a `dir="ltr"` island inside a right-to-left page is not
flipped. It does not follow `dir="auto"`, nor a `dir="rtl"` nested inside such an island.
[Right to left](right-to-left.md) lists what mirrors and what does not.

## Setting them from your app

`@sckyzo/cosmos-react` exports `applyAppearance`, which sets the class and the attributes on
`<html>` (or on the element you pass as its second argument), and removes each one for its default
value (`full` for `motion`). A `font`, `textSize`, `density`, `radius`, `motion` or `direction` you
leave out keeps its attribute as it is. It does nothing during server rendering.

```tsx
import { applyAppearance } from '@sckyzo/cosmos-react';

applyAppearance({ theme: 'sand', accent: 'teal', density: 'compact', direction: 'rtl' });
applyAppearance({ theme: 'sand', accent: 'teal', motion: 'reduced' }); // data-motion="reduced"
```

For `direction`, `'rtl'` sets `dir="rtl"` and `'ltr'` removes `dir`, like the other defaults.

### Remember the choice

Saving the theme is up to your app. [`SavedAppearance`](../api/settings.md#appearancesettings) keeps it
in `localStorage`. React draws after the first paint, so a saved dark theme would flash white: set
it before, with a script in the `<head>` of `index.html`, ahead of the styles.

```html
<script>
  try {
    const { theme, accent } = JSON.parse(localStorage.getItem('appearance') ?? '{}');
    if (theme && theme !== 'light') document.documentElement.classList.add(theme);
    if (accent && accent !== 'blue') document.documentElement.dataset.accent = accent;
  } catch {
    // Storage blocked: the default theme.
  }
</script>
```

A server-rendered app writes the attributes in its root layout instead, as the
[Next.js recipe](../getting-started.md#recipe-nextjs-app-router) does.

### Pickers

- **`AppearanceSettings`** renders the theme and accent pickers, plus the font, text size, density
  and animations ones (normal or reduced) when their `on…Change` handlers are set. It holds
  nothing: you keep the state and apply it. It has no radius or direction picker; `Customizer` has
  both. The theme cards sit in one row from `sm` up, whether the list has 4 themes or 5 with
  `COSMOS_SYSTEM_THEME` (two columns below `sm`), and a shorter list keeps four columns, so its
  cards keep their width; `themeColumns` sets another count.
- **`AppearanceMenu`** takes the same props and puts the pickers in a panel behind an icon button,
  for example in `Topbar`'s `endActions`. Set `onReset` to add a Reset button under the groups.
- **`Customizer`** is a panel on the end side (a `Drawer`) with every choice above, plus the
  shell's layout, sidebar mode and container ([below](#customizer)).
- **`ThemeToggle`** is one icon button for the theme alone, for a topbar. It cycles through the
  `themes` you list, light and dark by default, and its icon shows the current one (a sun, a
  sunset for sand, a moon, a moon with a star for deep blue, a monitor for `system`). The icons
  turn a quarter and fade from one theme to the next, and the turn mirrors in right to left. It is
  controlled: `onChange` gets the next theme, and you apply it.

```tsx
import { useEffect, useState } from 'react';
import { applyAppearance, ThemeToggle, type CosmosThemeChoice } from '@sckyzo/cosmos-react';

export function ThemeButton() {
  const [theme, setTheme] = useState<CosmosThemeChoice>('light');
  useEffect(() => applyAppearance({ theme, accent: 'blue' }), [theme]);
  return <ThemeToggle theme={theme} themes={['light', 'dark', 'deep-blue']} onChange={setTheme} />;
}
```

`labels` renames the button for the theme a click goes to ("Switch to dark theme" by default), for
an app in another language.

```tsx
import { useEffect, useState } from 'react';
import { AppearanceSettings, applyAppearance, type CosmosAppearance } from '@sckyzo/cosmos-react';

function Appearance() {
  const [appearance, setAppearance] = useState<CosmosAppearance>({
    theme: 'light',
    accent: 'blue',
    font: 'outfit',
    textSize: 'md',
    density: 'default',
  });
  useEffect(() => applyAppearance(appearance), [appearance]);
  const update = (patch: Partial<CosmosAppearance>) => setAppearance((a) => ({ ...a, ...patch }));
  return (
    <AppearanceSettings
      {...appearance}
      onThemeChange={(theme) => update({ theme })}
      onAccentChange={(accent) => update({ accent })}
      onFontChange={(font) => update({ font })}
      onTextSizeChange={(textSize) => update({ textSize })}
      onDensityChange={(density) => update({ density })}
    />
  );
}
```

Pass `fonts` to offer only the fonts whose CSS the app imports
(`@sckyzo/cosmos-theme/fonts/<name>`). `themes`, `accents`, `textSizes`, `densities` and `motions`
narrow the other groups the same way.

### A System theme

To offer a **System** choice that follows the device's `prefers-color-scheme`, add
`COSMOS_SYSTEM_THEME` to the themes and apply again when the device switches (it resolves to
`light` or `dark`; set `systemThemes` for another pair). Nothing changes for an app that doesn't
opt in (`ThemeToggle` offers the same choice when its `themes` list `'system'`):

```tsx
import { useEffect, useState } from 'react';
import {
  AppearanceSettings,
  applyAppearance,
  COSMOS_SYSTEM_THEME,
  COSMOS_THEMES,
  watchSystemTheme,
  type CosmosAppearance,
} from '@sckyzo/cosmos-react';

export function SystemAppearance() {
  const [appearance, setAppearance] = useState<CosmosAppearance>({
    theme: 'system',
    accent: 'blue',
  });
  useEffect(() => {
    applyAppearance(appearance);
    return appearance.theme === 'system'
      ? watchSystemTheme(() => applyAppearance(appearance))
      : undefined;
  }, [appearance]);
  return (
    <AppearanceSettings
      {...appearance}
      themes={[COSMOS_SYSTEM_THEME, ...COSMOS_THEMES]}
      systemSwitch // leave it out to show System as a card next to the others
      onThemeChange={(theme) => setAppearance({ ...appearance, theme })}
      onAccentChange={(accent) => setAppearance({ ...appearance, accent })}
    />
  );
}
```

System is a card next to the others by default. With `systemSwitch`, `AppearanceSettings` shows it
as a switch at the end of the Theme heading's row instead, as the Customizer's `sliders` variant
does. While it is on, the theme cards are dimmed and read only, the one the device resolves to
marked; turning it off sets that theme, so the page does not change. Only the theme follows the
switch: the accent, font, text size, density and animations groups stay usable. Pass the
`systemThemes` you give `applyAppearance` so the switch marks and sets the right card.

### Customizer

`Customizer` is a panel on the end side (a `Drawer`) that puts the choices above in one place,
plus the shell's layout, sidebar mode and container, with optional presets, a Reset and a
"Copy config" that copies the value as JSON. It is controlled (`value`, and `onChange` with the
whole new value on each click) and applies nothing itself: the host applies the value on every
change:

```tsx
import { useEffect, useState } from 'react';
import {
  applyAppearance,
  Button,
  Customizer,
  CUSTOMIZER_DEFAULT_VALUE,
  Navbar,
  Shell,
  Sidebar,
  Topbar,
  type CustomizerValue,
} from '@sckyzo/cosmos-react';
import { Server } from 'lucide-react';

const navbar = (
  <Navbar>
    <Navbar.Items>
      <Navbar.Item href="/hosts">Hosts</Navbar.Item>
    </Navbar.Items>
  </Navbar>
);

export function App() {
  const [value, setValue] = useState<CustomizerValue>(CUSTOMIZER_DEFAULT_VALUE);
  const [open, setOpen] = useState(false);
  useEffect(() => applyAppearance(value), [value]);
  const { layout, sidebar, container } = { ...CUSTOMIZER_DEFAULT_VALUE, ...value };
  return (
    <>
      <Shell
        container={container}
        sidebarCollapsed={sidebar === 'collapsed' || sidebar === 'hover'}
        topbar={layout === 'horizontal' ? navbar : <Topbar />}
        sidebar={
          layout === 'horizontal' ? undefined : (
            <Sidebar
              variant={sidebar === 'compact' ? 'compact' : 'default'}
              expandOnHover={sidebar === 'hover' ? 'overlay' : false}
            >
              <Sidebar.Item href="/hosts" icon={Server} label="Hosts" />
            </Sidebar>
          )
        }
      >
        <Button onClick={() => setOpen(true)}>Customize</Button>
      </Shell>
      <Customizer open={open} onClose={() => setOpen(false)} value={value} onChange={setValue} />
    </>
  );
}
```

| Value                                                                             | What the host does                                                               |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `theme`, `accent`, `font`, `textSize`, `density`, `radius`, `motion`, `direction` | `applyAppearance(value)`                                                         |
| `container`                                                                       | `Shell`'s `container`                                                            |
| `sidebar: 'collapsed'`                                                            | `Shell`'s `sidebarCollapsed`                                                     |
| `sidebar: 'hover'`                                                                | collapsed, plus `Sidebar`'s `expandOnHover="overlay"`                            |
| `sidebar: 'compact'`                                                              | `Sidebar`'s `variant="compact"` (and `collapseControl="sidebar"` on the `Shell`) |
| `layout: 'horizontal'`                                                            | a `Navbar` in `Shell`'s `topbar` in place of the `Sidebar`                       |

Keep the `Customizer` outside what `layout` swaps, so the panel keeps its focus as the shell
re-renders. Cosmos ships no presets: pass `presets` (`{ id, label, value }`, the value being
a part of the whole) to show the section. `sections` lists the sections to show (a host with a
fixed layout leaves out `layout`, `sidebar` and `container`), `defaultValue` is what Reset
restores, and `themes`, `accents`, `fonts`, `textSizes`, `densities`, `radii` and `motions` narrow
the choices as they do on `AppearanceSettings`. `backdrop` picks the scrim behind the panel
(`dim`, `blur` or `blur-dark`, see [Scrims](tokens.md#scrims)).

`help` puts a `?` after each section heading, whose tooltip says in one sentence what the section
changes (the `<section>Help` keys of the `customizer` labels: pass `labels` for your own words). A
section the host hides shows no help.

`variant` picks how the ordinal settings are chosen. `segments`, the default, gives each one a row
of segments. `sliders` makes the text size, the density and the corner radius a `Slider` with a stop
per value: the heading's row shows the current stop, and the track marks the stop Reset returns to
(`defaultValue`'s, then `CUSTOMIZER_DEFAULT_VALUE`'s). Animations and direction stay segmented in
both. Under `sliders`, when `themes` holds `COSMOS_SYSTEM_THEME`, System is a switch on the Theme
row instead of a card: on, it sets `theme: 'system'`; off, it sets the theme the system resolves to
at that moment, so the page does not change. While it is on, the card of the theme the system
resolves to (`systemThemes`, light and dark by default) shows as selected and follows the device;
picking a card, that one included, turns the switch off.

```tsx
import { COSMOS_SYSTEM_THEME, COSMOS_THEMES, Customizer } from '@sckyzo/cosmos-react';

<Customizer
  open={open}
  onClose={() => setOpen(false)}
  value={value}
  onChange={setValue}
  themes={[COSMOS_SYSTEM_THEME, ...COSMOS_THEMES]}
  variant="sliders"
  help
/>;
```

| `segments` (default)                                                                                           | `sliders`                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![The Customizer with a row of segments for text size, density and radius](../images/customizer-segments.webp) | ![The Customizer with a slider per setting, the default marked under each track, and the System switch on the Theme row](../images/customizer-sliders.webp) |

The
[Settings/Customizer](https://sckyzo.github.io/cosmos/?path=/docs/settings-customizer--docs)
stories wire all of it, with local storage.

## Using the theme without Tailwind

The CSS variables work in any stack, for a site that does not use Tailwind (a Docusaurus site, for
instance). Import the fonts and the variables, and read the variables yourself:

```css
@import '@sckyzo/cosmos-theme/fonts';
@import '@sckyzo/cosmos-theme/vars';
/* Then reference vars: var(--color-brand-500), var(--color-bg-base), etc. */
```

The themes, accents, fonts, text sizes, densities, radii and the motion setting are all in
`/vars`, so the attributes above work the same way. What only Tailwind can read is in `/tailwind`: the `@theme` block, the
`dark:` and `rtl:` variants and the focus utilities of [Tokens and focus](tokens.md).
