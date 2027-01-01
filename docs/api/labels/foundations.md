# Foundations: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Foundations group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../foundations.md).

## AppearanceLabels (type)

The names of the options the appearance components offer by default (`COSMOS_THEMES`,
`COSMOS_ACCENTS`…), read by `AppearanceSettings`, `AppearanceMenu` and `Customizer`. A list the
app passes (`themes`, `accents`…) keeps its own labels, except for a choice it left as it is.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `themeLight` | `string` | `'Light'` | Default `Light`. |
| `themeSand` | `string` | `'Sand'` | Default `Sand`. |
| `themeDark` | `string` | `'Dark'` | Default `Dark`. |
| `themeDeepBlue` | `string` | `'Deep Blue'` | Default `Deep Blue`. |
| `themeSystem` | `string` | `'System'` | The opt-in `COSMOS_SYSTEM_THEME`. Default `System`. |
| `accentBlue` | `string` | `'Blue'` | Default `Blue`. |
| `accentIndigo` | `string` | `'Indigo'` | Default `Indigo`. |
| `accentViolet` | `string` | `'Violet'` | Default `Violet`. |
| `accentPurple` | `string` | `'Purple'` | Default `Purple`. |
| `accentRose` | `string` | `'Rose'` | Default `Rose`. |
| `accentTeal` | `string` | `'Teal'` | Default `Teal`. |
| `accentCyan` | `string` | `'Cyan'` | Default `Cyan`. |
| `accentGraphite` | `string` | `'Graphite'` | Default `Graphite`. |
| `accentRed` | `string` | `'Red'` | Default `Red`. |
| `accentOrange` | `string` | `'Orange'` | Default `Orange`. |
| `accentAmber` | `string` | `'Amber'` | Default `Amber`. |
| `accentGreen` | `string` | `'Green'` | Default `Green`. |
| `fontSystem` | `string` | `'System'` | The device's own font (the other fonts are named by their families). Default `System`. |
| `textSizeSmall` | `string` | `'Small'` | Default `Small`. |
| `textSizeDefault` | `string` | `'Default'` | Default `Default`. |
| `textSizeLarge` | `string` | `'Large'` | Default `Large`. |
| `textSizeExtraLarge` | `string` | `'Extra large'` | Default `Extra large`. |
| `densityCompact` | `string` | `'Compact'` | Default `Compact`. |
| `densityDefault` | `string` | `'Default'` | Default `Default`. |
| `densityComfortable` | `string` | `'Comfortable'` | Default `Comfortable`. |
| `radiusNone` | `string` | `'None'` | Default `None`. |
| `radiusSmall` | `string` | `'Small'` | Default `Small`. |
| `radiusDefault` | `string` | `'Default'` | Default `Default`. |
| `radiusLarge` | `string` | `'Large'` | Default `Large`. |
| `motionNormal` | `string` | `'Normal'` | Default `Normal`. |
| `motionReduced` | `string` | `'Reduced'` | Default `Reduced`. |
| `sample` | `string` | `'Aa'` | The sample of each font and text size in `AppearanceSettings`. Default `Aa`. |

## CommentThreadLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Comments'` | Accessible name of the list when the host passes no `label`. Default `Comments`. |
| `emptyTitle` | `string` | `'No comments yet'` | Title of the empty state when the host passes no `emptyTitle`. Default `No comments yet`. |

## HealthStatusLabels (type)

The status in full, keyed by status code, for the name of a cell or a node, a legend, a count:
`OK`, `Warning`, `Critical`, `Unknown`, `Info`. One reading for every health component.

```ts
type HealthStatusLabels = Record<HealthStatus, string>;
```
