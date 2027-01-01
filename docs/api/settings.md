# Settings: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Settings group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## AccentPicker

Grid of `<ColorSwatch>` buttons. Use to let the user
pick the primary brand colour.

The accent color of the app. The id goes on `<html>` as `data-accent`, where the theme reads it.

```tsx
import { useState } from 'react';
import { AccentPicker, COSMOS_ACCENTS } from '@sckyzo/cosmos-react';

export function AccentSetting() {
  const [accent, setAccent] = useState('blue');
  return (
    <AccentPicker
      colors={COSMOS_ACCENTS}
      value={accent}
      onChange={(id) => {
        setAccent(id);
        document.documentElement.dataset.accent = id;
      }}
    />
  );
}
```

[Settings/Accent Picker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-accent-picker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `colors` | `AccentColor[]` | **required** | Available accent colours. |
| `value` | `string` | – | Selected colour id, when controlled. |
| `defaultValue` | `string` | – | First selected colour id, when uncontrolled. None when omitted. |
| `onChange` | `(id: string) => void` | – | Called with the `id` of the color picked, by a click or an arrow key. |
| `cols` | `number` | `5` | Number of columns on small screens (default 5). |
| `smCols` | `number` | – | Number of columns from the `sm:` breakpoint (640px) up (default: the value of `cols`). |
| `className` | `string` | – | Classes added to the root element. |

Types: [`AccentColor`](#accentcolor-type).

### AccentColor (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable identifier (used as React key + value). |
| `label` | `string` | **required** | Visible label. |
| `hex` | `string` | **required** | Color hex. |

## AppearanceMenu

Icon button for a top bar that opens `<AppearanceSettings>`
in a panel flush with its end edge. Controlled like AppearanceSettings:
apply the choice in the callbacks (for example with `applyAppearance`). The
panel stays open while the user tries combinations; Escape, a click
outside or the button close it.

The theme, the accent and the density, behind a button of the top bar. `applyAppearance` puts them on `<html>`; keep the choice where the app keeps its settings.

```tsx
import { useState } from 'react';
import {
  AppearanceMenu,
  applyAppearance,
  type CosmosAccent,
  type CosmosDensity,
  type CosmosTheme,
} from '@sckyzo/cosmos-react';

type Look = { theme: CosmosTheme; accent: CosmosAccent; density: CosmosDensity };

export function Appearance() {
  const [look, setLook] = useState<Look>({ theme: 'light', accent: 'blue', density: 'default' });
  const change = (next: Partial<Look>) => {
    const changed = { ...look, ...next };
    setLook(changed);
    applyAppearance(changed);
  };
  return (
    <AppearanceMenu
      {...look}
      onThemeChange={(theme) => change({ theme })}
      onAccentChange={(accent) => change({ accent })}
      onDensityChange={(density) => change({ density })}
    />
  );
}
```

[Settings/Appearance Menu in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-appearance-menu--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `T` | **required** | Selected theme (`'system'` when `themes` offers it: then type the state as `CosmosThemeChoice`). |
| `accent` | `'blue'`, `'indigo'`, `'violet'`, `'purple'`, `'rose'`, `'teal'`, `'cyan'`, `'graphite'`, `'red'`, `'orange'`, `'amber'`, `'green'` | **required** | Selected accent. |
| `density` | `'compact'`, `'default'`, `'comfortable'` | `'default'`\* | Selected density. Default `'default'`. |
| `onDensityChange` | `(density: CosmosDensity) => void` | – | Shows the density group. |
| `onThemeChange` | `(theme: T) => void` | **required** | Called with the theme picked. The page only changes once the app applies it (`applyAppearance`). |
| `onAccentChange` | `(accent: CosmosAccent) => void` | **required** | Called with the accent picked. The page only changes once the app applies it (`applyAppearance`). |
| `themes` | `(CosmosThemeMeta \| CosmosSystemThemeMeta)[]` | – | Themes to offer. Default: all of `COSMOS_THEMES`. Add `COSMOS_SYSTEM_THEME` to offer "System", then resolve it with `applyAppearance`. |
| `systemSwitch` | `boolean` | `false`\* | Shows System as a switch at the end of the Theme heading's row, as the Customizer's `sliders` variant does, instead of a card; needs `COSMOS_SYSTEM_THEME` in `themes`. On, it sets `'system'`, and the theme cards are dimmed and read only, the one the system resolves to marked; off, it sets that theme, so the page does not change. Only the theme follows the switch: the other groups stay as they are. Default `false`: System is a card. |
| `systemThemes` | `CosmosSystemThemes` | `{ light: 'light', dark: 'dark' }`\* | The themes `'system'` resolves to, as given to `applyAppearance`, so the switch marks and sets the right card. Default `{ light: 'light', dark: 'dark' }`. |
| `accents` | `CosmosAccentMeta[]` | – | Accents to offer. Default: all of `COSMOS_ACCENTS`. |
| `themeColumns` | `number` | `4`\* | Columns of the theme grid from `sm` up (below it the grid is 2 wide). Default: 4, or one per theme card when there are more, so the 5 with the System one share a row and a short list keeps cards of the usual width. Use 2 in narrow containers. |
| `font` | `'outfit'`, `'inter'`, `'plex'`, `'montserrat'`, `'open-sans'`, `'system'` | `'outfit'`\* | Selected font. Default `'outfit'`. |
| `onFontChange` | `(font: CosmosFont) => void` | – | Shows the font group. |
| `textSize` | `'sm'`, `'md'`, `'lg'`, `'xl'` | `'md'`\* | Selected text size. Default `'md'`. |
| `onTextSizeChange` | `(textSize: CosmosTextSize) => void` | – | Shows the text size group. |
| `motion` | `'full'`, `'reduced'` | `'full'`\* | Selected motion setting. Default `'full'`. |
| `onMotionChange` | `(motion: CosmosMotion) => void` | – | Shows the animations group: normal or reduced. |
| `fonts` | `CosmosFontMeta[]` | – | Fonts to offer. Default: all of `COSMOS_FONTS`. Offer only the fonts whose CSS the app imports (`@sckyzo/cosmos-theme/fonts/<id>`). |
| `textSizes` | `CosmosTextSizeMeta[]` | – | Text sizes to offer. Default: all of `COSMOS_TEXT_SIZES`. |
| `densities` | `CosmosDensityMeta[]` | – | Densities to offer. Default: all of `COSMOS_DENSITIES`. |
| `motions` | `CosmosMotionMeta[]` | – | Motion settings to offer. Default: all of `COSMOS_MOTIONS`. |
| `labels` | `Partial<AppearanceMenuLabels>` | – | The texts it writes (its name, the reset button), over `LabelsProvider`'s `appearanceMenu` and the English defaults. |
| `size` | `'sm'`, `'md'` | `'md'` | Trigger size, as `ThemeToggle`. `md` (default) = 40px, `sm` = 32px. |
| `onReset` | `() => void` | – | Adds a "Reset" button under the groups, always in view. Called with no argument: put the settings the menu shows back to the app's defaults. The panel stays open. |
| `className` | `string` | – | Class for the trigger button. |

Types: [`CosmosDensity`](#cosmosdensity-type), [`CosmosAccent`](#cosmosaccent-type), [`CosmosThemeMeta`](#cosmosthememeta-type), [`CosmosSystemThemeMeta`](#cosmossystemthememeta-type), [`CosmosSystemThemes`](#cosmossystemthemes-type), [`CosmosAccentMeta`](#cosmosaccentmeta-type), [`CosmosFont`](#cosmosfont-type), [`CosmosTextSize`](#cosmostextsize-type), [`CosmosMotion`](#cosmosmotion-type), [`CosmosFontMeta`](#cosmosfontmeta-type), [`CosmosTextSizeMeta`](#cosmostextsizemeta-type), [`CosmosDensityMeta`](#cosmosdensitymeta-type), [`CosmosMotionMeta`](#cosmosmotionmeta-type), [`AppearanceMenuLabels`](#appearancemenulabels-type).

### CosmosDensity (type)

A Cosmos density: the `data-density` attribute on `<html>`, none for `default`.

```ts
type CosmosDensity = 'compact' | 'default' | 'comfortable';
```

### CosmosAccent (type)

A Cosmos accent: the `data-accent` attribute on `<html>`, none for `blue`.

```ts
type CosmosAccent = 'blue' | 'indigo' | 'violet' | 'purple' | 'rose' | 'teal' | 'cyan' | 'graphite' | 'red' | 'orange' | 'amber' | 'green';
```

### CosmosThemeMeta (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable identifier. |
| `label` | `string` | **required** | Display name (e.g. "Pure Light"). |
| `desc` | `string` | – | Short description (e.g. "white surfaces"). |
| `preview` | `PalettePreview` | **required** | Three colours used to render a mini mockup. |
| `dark` | `boolean` | **required** | Whether it is a dark theme, one that turns the `dark:` classes on. |

### CosmosSystemThemeMeta (type)

The `system` entry for `<PalettePicker>`: see `COSMOS_SYSTEM_THEME`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable identifier. |
| `label` | `string` | **required** | Display name (e.g. "Pure Light"). |
| `desc` | `string` | – | Short description (e.g. "white surfaces"). |
| `preview` | `PalettePreview` | **required** | Three colours used to render a mini mockup. |

### CosmosSystemThemes (type)

The themes `system` resolves to.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `light` | `'light'`, `'sand'`, `'dark'`, `'deep-blue'` | **required** | The theme while the device asks for a light one. |
| `dark` | `'light'`, `'sand'`, `'dark'`, `'deep-blue'` | **required** | The theme while the device asks for a dark one. |

### CosmosAccentMeta (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable identifier (used as React key + value). |
| `label` | `string` | **required** | Visible label. |
| `hex` | `string` | **required** | Color hex. |

### CosmosFont (type)

A Cosmos font: the `data-font` attribute on `<html>`, none for `outfit`.

```ts
type CosmosFont = 'outfit' | 'inter' | 'plex' | 'montserrat' | 'open-sans' | 'system';
```

### CosmosTextSize (type)

A Cosmos text size: the `data-text-size` attribute on `<html>`, none for `md`.

```ts
type CosmosTextSize = 'sm' | 'md' | 'lg' | 'xl';
```

### CosmosMotion (type)

A Cosmos motion setting: the `data-motion` attribute on `<html>`, none for `full`. `reduced`
sets every animation and transition duration of the theme to 0, on top of the device's
`prefers-reduced-motion`, which `full` still follows.

```ts
type CosmosMotion = 'full' | 'reduced';
```

### CosmosFontMeta (type)

A font as the pickers offer it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `'outfit'`, `'inter'`, `'plex'`, `'montserrat'`, `'open-sans'`, `'system'` | **required** | The font it sets: `font` in `CosmosAppearance`. |
| `label` | `string` | **required** | The name shown. The `appearance` labels of `LabelsProvider` translate the Cosmos one. |
| `family` | `string` | **required** | The CSS font stack the theme sets for this font. |

### CosmosTextSizeMeta (type)

A text size as the pickers offer it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `'sm'`, `'md'`, `'lg'`, `'xl'` | **required** | The text size it sets: `textSize` in `CosmosAppearance`. |
| `label` | `string` | **required** | The name shown. The `appearance` labels of `LabelsProvider` translate the Cosmos one. |
| `scale` | `number` | **required** | The factor the theme applies to every text size. |

### CosmosDensityMeta (type)

A density as the pickers offer it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `'compact'`, `'default'`, `'comfortable'` | **required** | The density it sets: `density` in `CosmosAppearance`. |
| `label` | `string` | **required** | The name shown. The `appearance` labels of `LabelsProvider` translate the Cosmos one. |

### CosmosMotionMeta (type)

A motion setting as the pickers offer it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `'full'`, `'reduced'` | **required** | The setting it sets: `motion` in `CosmosAppearance`. |
| `label` | `string` | **required** | The name shown. The `appearance` labels of `LabelsProvider` translate the Cosmos one. |

### AppearanceMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Appearance'` | The trigger's name and tooltip, and the panel's name. Default `Appearance`. |
| `reset` | `string` | `'Reset'` | The button under the groups, shown with `onReset`. Default `Reset`. |

## AppearanceSettings

Theme and accent pickers for the Cosmos themes, built
on `<PalettePicker>` and `<AccentPicker>`, plus font, text size, density and
animations pickers when their `on…Change` handlers are set. Controlled: pass the result to
`applyAppearance` (or your own theme switcher) to update the page.

The same choices as `AppearanceMenu`, in a page of settings.

```tsx
import { useState } from 'react';
import {
  AppearanceSettings,
  applyAppearance,
  SectionCard,
  type CosmosAccent,
  type CosmosTheme,
} from '@sckyzo/cosmos-react';

export function AppearancePage() {
  const [look, setLook] = useState<{ theme: CosmosTheme; accent: CosmosAccent }>({
    theme: 'light',
    accent: 'blue',
  });
  const change = (next: Partial<typeof look>) => {
    const changed = { ...look, ...next };
    setLook(changed);
    applyAppearance(changed);
  };
  return (
    <SectionCard title="Appearance">
      <AppearanceSettings
        {...look}
        onThemeChange={(theme) => change({ theme })}
        onAccentChange={(accent) => change({ accent })}
      />
    </SectionCard>
  );
}
```

[Settings/Appearance Settings in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-appearance-settings--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `T` | **required** | Selected theme (`'system'` when `themes` offers it: then type the state as `CosmosThemeChoice`). |
| `accent` | `'blue'`, `'indigo'`, `'violet'`, `'purple'`, `'rose'`, `'teal'`, `'cyan'`, `'graphite'`, `'red'`, `'orange'`, `'amber'`, `'green'` | **required** | Selected accent. |
| `onThemeChange` | `(theme: T) => void` | **required** | Called with the theme picked. The page only changes once the app applies it (`applyAppearance`). |
| `onAccentChange` | `(accent: CosmosAccent) => void` | **required** | Called with the accent picked. The page only changes once the app applies it (`applyAppearance`). |
| `themes` | `(CosmosThemeMeta \| CosmosSystemThemeMeta)[]` | – | Themes to offer. Default: all of `COSMOS_THEMES`. Add `COSMOS_SYSTEM_THEME` to offer "System", then resolve it with `applyAppearance`. |
| `systemSwitch` | `boolean` | `false` | Shows System as a switch at the end of the Theme heading's row, as the Customizer's `sliders` variant does, instead of a card; needs `COSMOS_SYSTEM_THEME` in `themes`. On, it sets `'system'`, and the theme cards are dimmed and read only, the one the system resolves to marked; off, it sets that theme, so the page does not change. Only the theme follows the switch: the other groups stay as they are. Default `false`: System is a card. |
| `systemThemes` | `CosmosSystemThemes` | `{ light: 'light', dark: 'dark' }`\* | The themes `'system'` resolves to, as given to `applyAppearance`, so the switch marks and sets the right card. Default `{ light: 'light', dark: 'dark' }`. |
| `accents` | `CosmosAccentMeta[]` | – | Accents to offer. Default: all of `COSMOS_ACCENTS`. |
| `themeColumns` | `number` | `4`\* | Columns of the theme grid from `sm` up (below it the grid is 2 wide). Default: 4, or one per theme card when there are more, so the 5 with the System one share a row and a short list keeps cards of the usual width. Use 2 in narrow containers. |
| `font` | `'outfit'`, `'inter'`, `'plex'`, `'montserrat'`, `'open-sans'`, `'system'` | `'outfit'` | Selected font. Default `'outfit'`. |
| `onFontChange` | `(font: CosmosFont) => void` | – | Shows the font group. |
| `textSize` | `'sm'`, `'md'`, `'lg'`, `'xl'` | `'md'` | Selected text size. Default `'md'`. |
| `onTextSizeChange` | `(textSize: CosmosTextSize) => void` | – | Shows the text size group. |
| `density` | `'compact'`, `'default'`, `'comfortable'` | `'default'` | Selected density. Default `'default'`. |
| `onDensityChange` | `(density: CosmosDensity) => void` | – | Shows the density group. |
| `motion` | `'full'`, `'reduced'` | `'full'` | Selected motion setting. Default `'full'`. |
| `onMotionChange` | `(motion: CosmosMotion) => void` | – | Shows the animations group: normal or reduced. |
| `fonts` | `CosmosFontMeta[]` | – | Fonts to offer. Default: all of `COSMOS_FONTS`. Offer only the fonts whose CSS the app imports (`@sckyzo/cosmos-theme/fonts/<id>`). |
| `textSizes` | `CosmosTextSizeMeta[]` | – | Text sizes to offer. Default: all of `COSMOS_TEXT_SIZES`. |
| `densities` | `CosmosDensityMeta[]` | – | Densities to offer. Default: all of `COSMOS_DENSITIES`. |
| `motions` | `CosmosMotionMeta[]` | – | Motion settings to offer. Default: all of `COSMOS_MOTIONS`. |
| `stickyHeadings` | `boolean` | `false` | Pin each group's heading to the top of the scrolling ancestor while its group is in view. For a panel that scrolls (`AppearanceMenu` sets it): the headings paint the `Popover` surface (`bg-white`, `dark:bg-gray-900`) and bleed 1rem on each side, so the container needs a 1rem padding. Default `false`. |
| `labels` | `Partial<AppearanceSettingsLabels>` | – | The headings of the groups, over `LabelsProvider`'s `appearanceSettings` and the English defaults. The names of the default options (themes, accents, sizes…) are the provider's `appearance`. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`AppearanceSettingsLabels`](#appearancesettingslabels-type), [`CosmosAccent`](#cosmosaccent-type), [`CosmosThemeMeta`](#cosmosthememeta-type), [`CosmosSystemThemeMeta`](#cosmossystemthememeta-type), [`CosmosSystemThemes`](#cosmossystemthemes-type), [`CosmosAccentMeta`](#cosmosaccentmeta-type), [`CosmosFont`](#cosmosfont-type), [`CosmosTextSize`](#cosmostextsize-type), [`CosmosDensity`](#cosmosdensity-type), [`CosmosMotion`](#cosmosmotion-type), [`CosmosFontMeta`](#cosmosfontmeta-type), [`CosmosTextSizeMeta`](#cosmostextsizemeta-type), [`CosmosDensityMeta`](#cosmosdensitymeta-type), [`CosmosMotionMeta`](#cosmosmotionmeta-type).

### AppearanceSettingsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `string` | `'Theme'` | Heading of the theme group. Default `Theme`. |
| `accent` | `string` | `'Accent color'` | Heading of the accent group. Default `Accent color`. |
| `font` | `string` | `'Font'` | Heading of the font group. Default `Font`. |
| `textSize` | `string` | `'Text size'` | Heading of the text size group. Default `Text size`. |
| `density` | `string` | `'Density'` | Heading of the density group. Default `Density`. |
| `motion` | `string` | `'Animations'` | Heading of the animations group. Default `Animations`. |
| `system` | `string` | `'System'` | The System switch on the Theme row, with `systemSwitch`. Default `System`. |

## ColorSwatch

Single colour pick button. A filled rectangle with the
colour, an optional checkmark when active, and a small caption below.

A few colors to pick from, as buttons that say which one is picked.

```tsx
import { useState } from 'react';
import { ColorSwatch } from '@sckyzo/cosmos-react';

const COLORS = [
  { hex: '#2563eb', label: 'Blue' },
  { hex: '#0d9488', label: 'Teal' },
  { hex: '#e11d48', label: 'Rose' },
];

export function LabelColor() {
  const [color, setColor] = useState('#2563eb');
  return (
    <div role="group" aria-label="Color of the label" className="flex gap-2">
      {COLORS.map(({ hex, label }) => (
        <ColorSwatch
          key={hex}
          hex={hex}
          label={label}
          active={color === hex}
          onClick={() => setColor(hex)}
        />
      ))}
    </div>
  );
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `hex` | `string` | **required** | Color hex (e.g. `#465fff`). |
| `label` | `string` | **required** | Visible label below the swatch. |
| `active` | `boolean` | `false` | Whether this swatch is currently selected. |
| `onClick` | `() => void` | – | Called when the swatch is picked, by a click or an arrow key of the picker. |
| `tabIndex` | `number` | – | Roving tab stop, set by the picker's radio group. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button role="radio">`. |

## Customizer

A panel on the end side where a user shapes the app: theme, accent, font, text
size, density, corner radius, animations, direction, and the shell's layout, sidebar mode and
container, with optional presets, a Reset and a "Copy config" that puts the value on the
clipboard as JSON. Built on `Drawer`, `PalettePicker`, `AccentPicker` and `OptionPicker`.

It only holds the choice, and applies nothing: it is controlled (`value`, `onChange`) and the
host does the rest, on every change:

- `applyAppearance(value)` sets the theme, accent, font, text size, density, radius
  (`data-radius`), motion (`data-motion`) and direction (`dir`) on `<html>`;
- `value.container` is `Shell`'s `container`;
- `value.sidebar` drives `Shell` and `Sidebar`: `collapsed` is `Shell`'s `sidebarCollapsed`,
  `hover` is collapsed plus `expandOnHover="overlay"`, `compact` is `Sidebar`'s
  `variant="compact"`, `expanded` is none of those;
- `value.layout` `horizontal` puts a `Navbar` in `Shell`'s `topbar` in place of the `Sidebar`.

Keep the Customizer outside what `layout` swaps, so the panel keeps its focus as the shell
re-renders. Saving the value (local storage, a user profile) is the host's too.

Every setting of the theme in a drawer, for an admin or a demo.

```tsx
import { useState } from 'react';
import { Palette } from 'lucide-react';
import { applyAppearance, Button, Customizer, type CustomizerValue } from '@sckyzo/cosmos-react';

const DEFAULT: CustomizerValue = { theme: 'light', accent: 'blue' };

export function ThemeCustomizer() {
  const [open, setOpen] = useState(false);
  const [look, setLook] = useState(DEFAULT);
  return (
    <>
      <Button icon={Palette} onClick={() => setOpen(true)}>
        Customize
      </Button>
      <Customizer
        open={open}
        onClose={() => setOpen(false)}
        value={look}
        defaultValue={DEFAULT}
        onChange={(next) => {
          setLook(next);
          applyAppearance(next);
        }}
      />
    </>
  );
}
```

[Settings/Customizer in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-customizer--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | **required** | Whether the panel is open. The host owns it, as for a `Drawer`. |
| `onClose` | `() => void` | **required** | Called by the close button, the backdrop and Escape. |
| `value` | `CustomizerValue` | **required** | The current choices. |
| `onChange` | `(next: CustomizerValue) => void` | **required** | Called with the whole new value as soon as an option is picked (on click, never on hover), a preset is applied, or Reset is pressed. The Customizer applies nothing itself: see above. |
| `defaultValue` | `CustomizerValue` | `CUSTOMIZER_DEFAULT_VALUE` | What Reset restores. Default `CUSTOMIZER_DEFAULT_VALUE`. |
| `presets` | `CustomizerPreset[]` | `[]` | Starting points. The Presets section shows only when this is not empty; Cosmos ships none. The preset whose fields all equal the current value shows as selected. |
| `sections` | `CustomizerSection[]` | `CUSTOMIZER_SECTIONS` | The sections to show. A host hides one by leaving it out (a fixed layout: no `layout`, `sidebar` or `container`). They always appear in the panel's order, whatever the order here. Default `CUSTOMIZER_SECTIONS`. |
| `themes` | `(CosmosThemeMeta \| CosmosSystemThemeMeta)[]` | – | Themes to offer. Default: all of `COSMOS_THEMES`. Add `COSMOS_SYSTEM_THEME` for "System". |
| `accents` | `CosmosAccentMeta[]` | – | Accents to offer. Default: all of `COSMOS_ACCENTS`. |
| `fonts` | `CosmosFontMeta[]` | – | Fonts to offer. Default: all of `COSMOS_FONTS`; offer only those whose CSS the app imports. |
| `textSizes` | `CosmosTextSizeMeta[]` | – | Text sizes to offer. Default: all of `COSMOS_TEXT_SIZES`. |
| `densities` | `CosmosDensityMeta[]` | – | Densities to offer. Default: all of `COSMOS_DENSITIES`. |
| `radii` | `CosmosRadiusMeta[]` | – | Corner radii to offer. Default: all of `COSMOS_RADII`. |
| `motions` | `CosmosMotionMeta[]` | – | Motion settings to offer. Default: all of `COSMOS_MOTIONS`. |
| `labels` | `Partial<CustomizerLabels>` | – | The texts it writes (the headings of the sections by section, the buttons, the names of the shell options), over `LabelsProvider`'s `customizer` and the English defaults. The names of the default themes, accents, sizes… are the provider's `appearance`. |
| `title` | `string` | `labels.title`\* | Title of the panel. Default `labels.title`, `'Customize'`. |
| `subtitle` | `string` | `labels.subtitle`\* | Line under the title. Default `labels.subtitle`, `'Changes apply at once.'`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'lg'` | Width of the panel. Default `lg`. |
| `backdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'`\* | The scrim behind the panel: `dim` (default) is the colour alone, `blur` blurs the page by 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`. |
| `help` | `boolean` | `false` | Shows a `?` after each section heading; its tooltip says what the section changes (the `<section>Help` labels). Default `false`. |
| `variant` | `'segments'`, `'sliders'` | `'segments'` | How the ordinal settings are picked. `segments` (default): a SegmentedControl per setting. `sliders`: text size, density and corner radius are sliders with a stop per value (the heading's row shows the current one, the track marks the one Reset returns to), and the System theme, when `themes` holds it, is a switch on the Theme row instead of a card. |

Types: [`CustomizerValue`](#customizervalue-type), [`CustomizerPreset`](#customizerpreset-type), [`CustomizerSection`](#customizersection-type), [`CosmosRadiusMeta`](#cosmosradiusmeta-type), [`CustomizerLabels`](#customizerlabels-type), [`CosmosThemeMeta`](#cosmosthememeta-type), [`CosmosSystemThemeMeta`](#cosmossystemthememeta-type), [`CosmosAccentMeta`](#cosmosaccentmeta-type), [`CosmosFontMeta`](#cosmosfontmeta-type), [`CosmosTextSizeMeta`](#cosmostextsizemeta-type), [`CosmosDensityMeta`](#cosmosdensitymeta-type), [`CosmosMotionMeta`](#cosmosmotionmeta-type).

### CustomizerValue (type)

What the Customizer holds: the page's appearance (what `applyAppearance` takes) plus the three
choices about the shell. Every field is optional but the theme and the accent; a missing one
shows as its Cosmos default.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `'light'`, `'sand'`, `'dark'`, `'deep-blue'`, `'system'` | **required** | `system` follows `prefers-color-scheme`: see `systemThemes`. |
| `systemThemes` | `CosmosSystemThemes` | `{ light: 'light', dark: 'dark' }` | The themes `system` resolves to. Default `{ light: 'light', dark: 'dark' }`. |
| `accent` | `'blue'`, `'indigo'`, `'violet'`, `'purple'`, `'rose'`, `'teal'`, `'cyan'`, `'graphite'`, `'red'`, `'orange'`, `'amber'`, `'green'` | **required** | The accent color: the `data-accent` attribute on `<html>`, none for `blue`. |
| `font` | `'outfit'`, `'inter'`, `'plex'`, `'montserrat'`, `'open-sans'`, `'system'` | – | The font: the `data-font` attribute on `<html>`, none for `outfit`. |
| `textSize` | `'sm'`, `'md'`, `'lg'`, `'xl'` | – | The size of every text: the `data-text-size` attribute on `<html>`, none for `md`. |
| `density` | `'compact'`, `'default'`, `'comfortable'` | – | The height of controls and rows: the `data-density` attribute on `<html>`, none for `default`. |
| `radius` | `'none'`, `'sm'`, `'default'`, `'lg'` | – | How round the corners are: the `data-radius` attribute on `<html>`, none for `default`. |
| `motion` | `'full'`, `'reduced'` | – | Whether animations play: the `data-motion` attribute on `<html>`, none for `full`. |
| `direction` | `'ltr'`, `'rtl'` | – | The reading direction: the `dir` attribute on `<html>`, none for `ltr`. |
| `layout` | `'vertical'`, `'horizontal'` | – | Where the navigation is. `applyAppearance` does not read it: the app draws its shell from it. |
| `sidebar` | `'expanded'`, `'collapsed'`, `'hover'`, `'compact'` | – | The sidebar's mode, which the app hands to `Shell` and `Sidebar`; `applyAppearance` does not read it. |
| `container` | `'fluid'`, `'boxed'` | – | The width of the page, for the `container` of `Shell`: `fluid` fills the window, `boxed` stops at a maximum. `applyAppearance` does not read it. |

### CustomizerPreset (type)

A named value the host offers as a one-click starting point.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the presets. |
| `label` | `string` | **required** | The name of its card. |
| `value` | `Partial<CustomizerValue>` | **required** | The fields it sets; the others keep the current value. |

### CustomizerSection (type)

A section of the panel, in the order the panel lists them.

```ts
type CustomizerSection = 'presets' | 'theme' | 'accent' | 'font' | 'textSize' | 'density' | 'radius' | 'motion' | 'direction' | 'layout' | 'sidebar' | 'container';
```

### CosmosRadiusMeta (type)

A corner radius as the pickers offer it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `'none'`, `'sm'`, `'default'`, `'lg'` | **required** | The radius it sets: `radius` in `CosmosAppearance`. |
| `label` | `string` | **required** | The name shown. The `appearance` labels of `LabelsProvider` translate the Cosmos one. |

### CustomizerLabels (type)

The headings of the sections of the panel, by section, then the rest of its texts.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Customize'` | Title of the panel when the host gives no `title`. Default `Customize`. |
| `subtitle` | `string` | `'Changes apply at once.'` | The line under it when the host gives no `subtitle`. Default `Changes apply at once.` |
| `reset` | `string` | `'Reset'` | The button that puts the default value back. Default `Reset`. |
| `copyConfig` | `string` | `'Copy config'` | The button that copies the value as JSON. Default `Copy config`. |
| `copied` | `string` | `'Copied'` | Said once the value is copied. Default `Copied`. |
| `copyFailed` | `string` | `'Could not copy'` | Said, and shown on the button, when the copy fails. Default `Could not copy`. |
| `layoutVertical` | `string` | `'Vertical'` | Default `Vertical`. |
| `layoutHorizontal` | `string` | `'Horizontal'` | Default `Horizontal`. |
| `sidebarExpanded` | `string` | `'Expanded'` | Default `Expanded`. |
| `sidebarCollapsed` | `string` | `'Collapsed'` | Default `Collapsed`. |
| `sidebarHover` | `string` | `'On hover'` | Default `On hover`. |
| `sidebarCompact` | `string` | `'Compact'` | Default `Compact`. |
| `containerFluid` | `string` | `'Fluid'` | Default `Fluid`. |
| `containerBoxed` | `string` | `'Boxed'` | Default `Boxed`. |
| `directionLtr` | `string` | `'Left to right'` | Default `Left to right`. |
| `directionRtl` | `string` | `'Right to left'` | Default `Right to left`. |
| `system` | `string` | `'System'` | The System switch on the Theme row of the `sliders` variant. Default `System`. |
| `presetsHelp` | `string` | `'Starting points that set several choices at once.'` | What the Presets section does, in the tooltip of its `?` (`help`). |
| `themeHelp` | `string` | `'The colors of the whole interface. System follows the light or dark mode of your device.'` | What the Theme section changes, in the tooltip of its `?` (`help`). |
| `accentHelp` | `string` | `'The color of buttons, links, the current page and selections.'` | What the Accent color section changes, in the tooltip of its `?` (`help`). |
| `fontHelp` | `string` | `'The typeface of the whole interface.'` | What the Font section changes, in the tooltip of its `?` (`help`). |
| `textSizeHelp` | `string` | `'Scales every text of the interface, menus and tables included.'` | What the Text size section changes, in the tooltip of its `?` (`help`). |
| `densityHelp` | `string` | `'The space inside rows, fields and buttons. Compact fits more on the screen.'` | What the Density section changes, in the tooltip of its `?` (`help`). |
| `radiusHelp` | `string` | `'How round the corners of cards, buttons and fields are.'` | What the Corner radius section changes, in the tooltip of its `?` (`help`). |
| `motionHelp` | `string` | `'Animations and transitions. Reduced keeps only what helps you follow a change.'` | What the Animations section changes, in the tooltip of its `?` (`help`). |
| `directionHelp` | `string` | `'The reading direction: left to right, or right to left for Arabic or Hebrew.'` | What the Direction section changes, in the tooltip of its `?` (`help`). |
| `layoutHelp` | `string` | `'Where the navigation sits: a sidebar down the side, or a bar across the top.'` | What the Layout section changes, in the tooltip of its `?` (`help`). |
| `sidebarHelp` | `string` | `'How the sidebar shows: open, folded to its icons, opening on hover, or icons over labels.'` | What the Sidebar section changes, in the tooltip of its `?` (`help`). |
| `containerHelp` | `string` | `'Whether pages use the whole width of the window or a centered column of a fixed width.'` | What the Container section changes, in the tooltip of its `?` (`help`). |
| `theme` | `string` | `'Theme'` | |
| `layout` | `string` | `'Layout'` | |
| `sidebar` | `string` | `'Sidebar'` | |
| `container` | `string` | `'Container'` | |
| `accent` | `string` | `'Accent color'` | |
| `direction` | `string` | `'Direction'` | |
| `radius` | `string` | `'Corner radius'` | |
| `presets` | `string` | `'Presets'` | |
| `density` | `string` | `'Density'` | |
| `font` | `string` | `'Font'` | |
| `textSize` | `string` | `'Text size'` | |
| `motion` | `string` | `'Animations'` | |

## LanguageMenu

A top bar button that shows the code of the language on show (FR, DE, PT-BR) next
to a globe, and opens the list of `languages`, each named in its own language ("Deutsch",
"Español", "العربية") and marked with its `lang`, so a screen reader says it in that language. A
code is named by the browser (`languageName`); give `{ value, label }` to write another name.

It is controlled like `ThemeToggle`: picking a language calls `onChange` and changes nothing
else. The app then shows the page in it: the dictionaries it hands `LabelsProvider` and
`ChartLabelsProvider`, and the `lang` and `dir` of `<html>`. The trigger's name is "Language,
Français": the code it shows stays out of it, since a screen reader would spell it.

The language of the app. `LabelsProvider` gives its texts to every component under it; the French ones load when they are needed.

```tsx
import { useState } from 'react';
import { LabelsProvider, LanguageMenu, Pagination, type CosmosLabels } from '@sckyzo/cosmos-react';

export function LanguageSetting() {
  const [language, setLanguage] = useState('en');
  const [labels, setLabels] = useState<Partial<CosmosLabels>>({});
  const change = async (next: string) => {
    setLabels(next === 'fr' ? (await import('@sckyzo/cosmos-react/locales/fr')).frenchLabels : {});
    setLanguage(next);
  };
  return (
    <LabelsProvider labels={labels}>
      <LanguageMenu value={language} languages={['en', 'fr']} onChange={change} />
      <Pagination totalPages={12} />
    </LabelsProvider>
  );
}
```

[Settings/Language Menu in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-language-menu--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | The code of the language on show, one of `languages`. |
| `languages` | `readonly LanguageMenuOption[]` | **required** | The languages offered, in the order of the list. |
| `onChange` | `(value: string) => void` | **required** | Called with the code of the language picked, unless it is the one on show. |
| `size` | `'sm'`, `'md'` | `'md'` | Trigger height, as `ThemeToggle`. `md` (default) = 40px, `sm` = 32px. |
| `align` | `'start'`, `'end'` | `'end'` | Edge of the trigger the menu lines up with. Default `end`, for the end of a top bar. |
| `labels` | `Partial<LanguageMenuLabels>` | – | The texts it writes, over `LabelsProvider`'s `languageMenu` and the English defaults. |
| `className` | `string` | – | Class for the trigger button. |

Types: [`LanguageMenuOption`](#languagemenuoption-type), [`LanguageMenuLabels`](#languagemenulabels-type).

### LanguageMenuOption (type)

A language the menu offers: its BCP 47 code (`'fr'`, `'pt-BR'`), named by `languageName`, or the
code and the name to write in its place.

```ts
type LanguageMenuOption = string | { value: string; label: string };
```

### LanguageMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Language'` | The trigger's tooltip, the start of its name, the menu's name and the heading of its list. Default `Language`. |

## OptionCard

Generic selectable card with a preview slot, label, and
optional description. Use to build pickers for icon styles, view modes,
layout variants, etc.

One option on its own, on or off. For a choice between several, use `OptionPicker`.

```tsx
import { useState } from 'react';
import { OptionCard } from '@sckyzo/cosmos-react';

export function BetaSetting() {
  const [beta, setBeta] = useState(false);
  return (
    <OptionCard
      id="beta"
      label="Beta features"
      desc="New pages before everyone else."
      active={beta}
      onClick={() => setBeta(!beta)}
    />
  );
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable identifier (used as React key + value). |
| `label` | `string` | **required** | Visible label. |
| `desc` | `string` | – | Optional small description below the label, read as the description of the radio. |
| `preview` | `ReactNode` | – | Visual content rendered above the text — typically an icon, mockup, or preview. It sits in a space 40px high and at least 40px wide, which grows with it up to the width of the card. Give an image or an SVG a width of its own, not a percentage. |
| `action` | `ReactNode` | – | Content under the card, outside its radio: a line of state and a button that acts on the option ("Edited: 3 states", "Reset all"). It is not part of the radio's name, a click on it does not pick the option, and it is a Tab stop of its own after the radio. With an action the card is a frame holding the radio and the action; without, the card is the radio itself (in an element that draws no box, `display: contents`, which keeps the radio when an action comes). |
| `active` | `boolean` | `false` | Whether the card is the picked one: an accent border, a tint and a check badge. |
| `onClick` | `() => void` | – | Called when the card is picked, by a click or an arrow key of the picker. A click on its `action` does not call it. |
| `tabIndex` | `number` | – | Roving tab stop, set by the picker's radio group. |
| `className` | `string` | – | Classes added to the card: the radio itself, or the frame that holds the radio and the `action`. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button role="radio">`. |

## OptionPicker

Responsive grid of `<OptionCard>` previews. Use for
generic single-select pickers (icon styles, view modes, density, etc.).

A choice between a few looks, each a card with a small preview.

```tsx
import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { OptionPicker } from '@sckyzo/cosmos-react';

export function ViewSetting() {
  const [view, setView] = useState('grid');
  return (
    <OptionPicker
      cols={2}
      value={view}
      onChange={setView}
      options={[
        {
          id: 'grid',
          label: 'Grid',
          desc: 'One card a host.',
          preview: <LayoutGrid className="h-8 w-8" aria-hidden />,
        },
        {
          id: 'list',
          label: 'List',
          desc: 'One line a host.',
          preview: <List className="h-8 w-8" aria-hidden />,
        },
      ]}
    />
  );
}
```

[Settings/Option Picker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-option-picker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `options` | `OptionItem[]` | **required** | The cards, in the order shown. |
| `value` | `string` | – | Selected option id, when controlled. |
| `defaultValue` | `string` | – | First selected option id, when uncontrolled. None when omitted. |
| `onChange` | `(id: string) => void` | – | Called with the `id` of the card picked, by a click or an arrow key. |
| `cols` | `number` | `5` | Number of grid columns. Default 5. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`OptionItem`](#optionitem-type).

### OptionItem (type)

```ts
type OptionItem = Pick<OptionCardProps, 'id' | 'label' | 'desc' | 'preview' | 'action'>;
```

## PaletteCard

Preview card showing a tiny mockup (sidebar strip + card)
of a palette plus its label. Use inside `<PalettePicker>` to let the
user pick a light/dark theme palette.

One theme as a card. `PalettePicker` lays several out and keeps the choice.

```tsx
import { PaletteCard } from '@sckyzo/cosmos-react';

export const CurrentTheme = ({ onChange }: { onChange?: () => void }) => (
  <PaletteCard
    meta={{
      id: 'night',
      label: 'Night',
      desc: 'Black and gray',
      preview: { bg: '#0a0a0a', surface: '#171717', border: '#262626', text: '#fafafa' },
    }}
    active
    onClick={onChange}
  />
);
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `meta` | `PaletteMeta` | **required** | The palette it shows: its colors, its name and its description. |
| `active` | `boolean` | `false` | Whether the card is the picked one: an accent border and a check badge. |
| `disabled` | `boolean` | `false` | Dims the card and takes it out of the tab order: it can't be picked. Default `false`. |
| `onClick` | `() => void` | – | Called when the card is picked, by a click or an arrow key of the picker. |
| `tabIndex` | `number` | – | Roving tab stop, set by the picker's radio group. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button role="radio">`. |

Types: [`PaletteMeta`](#palettemeta-type), [`PalettePreview`](#palettepreview-type).

### PaletteMeta (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable identifier. |
| `label` | `string` | **required** | Display name (e.g. "Pure Light"). |
| `desc` | `string` | – | Short description (e.g. "white surfaces"). |
| `preview` | `PalettePreview` | **required** | Three colours used to render a mini mockup. |

### PalettePreview (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `bg` | `string` | **required** | Page background. |
| `surface` | `string` | **required** | Card / panel background (sits above `bg`). |
| `border` | `string` | **required** | Borders and faint dividers. |
| `text` | `string` | – | Label color on `surface`. Default: a gray that reads on it, dark on a light surface and light on a dark one (taken as light when `surface` isn't a hex color). Set it for a mid-tone surface or to match the palette's own text. |

## PalettePicker

Responsive grid of `<PaletteCard>` previews, one per theme.
Feed it `COSMOS_THEMES`, the four themes of `@sckyzo/cosmos-theme` (with
`COSMOS_SYSTEM_THEME` first for a "System" choice); any `PaletteMeta[]`
works too.

Themes of your own to pick from, each drawn in small from four colors.

```tsx
import { useState } from 'react';
import { PalettePicker, type PaletteMeta } from '@sckyzo/cosmos-react';

const PALETTES: PaletteMeta[] = [
  {
    id: 'day',
    label: 'Day',
    desc: 'White and gray',
    preview: { bg: '#f9fafb', surface: '#ffffff', border: '#e5e7eb', text: '#111827' },
  },
  {
    id: 'night',
    label: 'Night',
    desc: 'Black and gray',
    preview: { bg: '#0a0a0a', surface: '#171717', border: '#262626', text: '#fafafa' },
  },
];

export function ThemeSetting() {
  const [palette, setPalette] = useState('day');
  return <PalettePicker palettes={PALETTES} value={palette} onChange={setPalette} cols={2} />;
}
```

[Settings/Palette Picker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-palette-picker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `palettes` | `PaletteMeta[]` | **required** | The cards, in the order shown: `COSMOS_THEMES`, or palettes of your own. |
| `value` | `string` | – | Selected palette id, when controlled. |
| `defaultValue` | `string` | – | First selected palette id, when uncontrolled. None when omitted. |
| `onChange` | `(id: string) => void` | – | Called with the `id` of the palette picked, by a click or an arrow key. |
| `disabled` | `boolean` | `false` | Dims every card and leaves the group read only: the selected card stays marked. Default `false`. |
| `cols` | `number` | `4` | Number of columns from the `sm:` breakpoint (640px) up. Default 4; below it the grid has 2 (1 if `cols` is 1). |
| `className` | `string` | – | Classes added to the root element. |

Types: [`PaletteMeta`](#palettemeta-type).

## ThemeToggle

An icon button that cycles through `themes`: light and dark by default, or any
of the four Cosmos themes and `system`. The icon shows the current theme, and the name says
what the click does ("Switch to dark theme"), so the button carries no `aria-pressed`. The
icons turn a quarter and fade from one theme to the next, over `--cosmos-motion-base`, and
swap at once under the reduced motion setting.

It is controlled: a click calls `onChange` with the next theme and changes nothing else, so
apply the theme there (for example with `applyAppearance`). For a choice by name, with a
preview of each theme, use `AppearanceSettings`.

A button that goes from light to dark. `applyAppearance` puts the theme on `<html>`.

```tsx
import { useState } from 'react';
import { applyAppearance, ThemeToggle } from '@sckyzo/cosmos-react';

export function ThemeButton() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  return (
    <ThemeToggle
      theme={theme}
      themes={['light', 'dark']}
      onChange={(next) => {
        setTheme(next);
        applyAppearance({ theme: next, accent: 'blue' });
      }}
    />
  );
}
```

[Settings/Theme Toggle in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/settings-theme-toggle--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `T` | **required** | The current theme. `system` is a choice like the others: type the state as `CosmosThemeChoice`. |
| `onChange` | `(next: T) => void` | **required** | Called with the next theme in `themes`: the first one after the last. |
| `themes` | `readonly T[]` | `['light', 'dark']` | The themes a click cycles through, in order. Default `['light', 'dark']`. Any of the four Cosmos themes, and `system` to follow `prefers-color-scheme` (`applyAppearance` resolves it). A `theme` that is not in the list moves to its first one. |
| `size` | `'sm'`, `'md'` | `'md'` | Visual size. `md` (default) = 40px, `sm` = 32px. |
| `labels` | `Partial<ThemeToggleLabels>` | – | The name of the button, which is also its tooltip, for the click that switches to a theme: `labels={{ dark: 'Passer au thème sombre' }}`, over `LabelsProvider`'s `themeToggle` and the English defaults: "Switch to light theme", "Switch to deep blue theme", "Switch to system theme"… |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`, except `onClick`.

Types: [`ThemeToggleLabels`](#themetogglelabels-type).

### ThemeToggleLabels (type)

What the click switches to, by the theme it goes to. Default `Switch to dark theme`…

```ts
type ThemeToggleLabels = Record<CosmosThemeChoice, string>;
```
