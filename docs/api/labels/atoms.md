# Atoms: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Atoms group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../atoms.md).

## AvatarGroupLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `overflow` | `(hidden: number) => string` | `1 more person` | Name of the "+N" that stands for the people left out. Default `1 more person`, `3 more people`. |

## BackToTopFabLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Back to top'` | Name of the button. Default `Back to top`. |

## ClipboardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `copy` | `string` | `'Copy'` | Name and text of the button. Default `Copy`. |
| `copied` | `string` | `'Copied!'` | Name and text of the button once the value is copied. Default `Copied!` |
| `failed` | `string` | `'Copy failed'` | Name and text of the button when the browser refused the copy, also announced to a screen reader. Default `Copy failed`. |

## SecretValueLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `show` | `(label: string) => string` | `Show API key` | Name of the button that shows the secret, from its `label`. Default `Show API key`. |
| `hide` | `(label: string) => string` | `Hide API key` | Name of the button that masks it again. Default `Hide API key`. |
| `copy` | `(label: string) => string` | `Copy API key` | Name of the copy button. Default `Copy API key`. |
| `copied` | `string` | `'Copied!'` | Name of the copy button once the secret is copied. Default `Copied!` |

## SpinnerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `string` | `'Loading'` | Name of the spinner. Default `Loading`. |

## TagLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `remove` | `(name: string) => string` | `Remove Paris` | Name of the remove button, from the text of the tag (empty when it has none). Default `Remove Paris`, `Remove`. |
