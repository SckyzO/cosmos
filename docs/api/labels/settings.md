# Settings: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Settings group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../settings.md).

## AppearanceMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Appearance'` | The trigger's name and tooltip, and the panel's name. Default `Appearance`. |
| `reset` | `string` | `'Reset'` | The button under the groups, shown with `onReset`. Default `Reset`. |

## AppearanceSettingsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `string` | `'Theme'` | Heading of the theme group. Default `Theme`. |
| `accent` | `string` | `'Accent color'` | Heading of the accent group. Default `Accent color`. |
| `font` | `string` | `'Font'` | Heading of the font group. Default `Font`. |
| `textSize` | `string` | `'Text size'` | Heading of the text size group. Default `Text size`. |
| `density` | `string` | `'Density'` | Heading of the density group. Default `Density`. |
| `motion` | `string` | `'Animations'` | Heading of the animations group. Default `Animations`. |
| `system` | `string` | `'System'` | The System switch on the Theme row, with `systemSwitch`. Default `System`. |

## CustomizerLabels (type)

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

## LanguageMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Language'` | The trigger's tooltip, the start of its name, the menu's name and the heading of its list. Default `Language`. |

## ThemeToggleLabels (type)

What the click switches to, by the theme it goes to. Default `Switch to dark theme`…

```ts
type ThemeToggleLabels = Record<CosmosThemeChoice, string>;
```
