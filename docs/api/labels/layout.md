# Layout: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Layout group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../layout.md).

## SectionCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No data'` | The title of the empty state when the host gives no `emptyMessage`. Default `No data`. |
| `stale` | `string` | `'Stale'` | The label by the title of a `stale` card when the host gives no `staleLabel`. Default `Stale`. |
| `loading` | `(title: string) => string` | `Loading Sales…` | What a screen reader hears while the card loads, from its title (empty when it has none). Default `Loading Sales…`. |
| `toggle` | `(title: string) => string` | `Toggle Sales` | Name of the toggle of a `collapsible` card, from its title. Default `Toggle Sales`. |

## ShellLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigationMenu` | `string` | `'Navigation menu'` | Name of the drawer the sidebar becomes below `lg`. Default `Navigation menu`. |
| `skipToContent` | `string` | `'Skip to content'` | Text of the skip link, the first tab stop of the page. Default `Skip to content`. |

## SidebarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Main navigation'` | Name of the navigation landmark. Default `Main navigation`. |
| `expand` | `string` | `'Expand sidebar'` | Tooltip of the edge strip while the sidebar is collapsed. Default `Expand sidebar`. |
| `collapse` | `string` | `'Collapse sidebar'` | Tooltip of the edge strip while the sidebar is expanded. Default `Collapse sidebar`. |
| `closeNavigation` | `string` | `'Close navigation'` | Name of the close button `Sidebar.Brand` gets in the drawer. Default `Close navigation`. |
| `subMenu` | `(label: string) => string` | `Reports sub-menu` | Name of the button that unfolds a sub-menu that has a page of its own, from its label. Default `Reports sub-menu`. |

## SidebarToggleLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `string` | `'Open navigation'` | Name of the toggle that opens the drawer below `lg`. Default `Open navigation`. |
| `close` | `string` | `'Close navigation'` | Name of the toggle that closes the drawer. Default `Close navigation`. |
| `expand` | `string` | `'Expand sidebar'` | Name of the toggle while the sidebar is collapsed. Default `Expand sidebar`. |
| `collapse` | `string` | `'Collapse sidebar'` | Name of the toggle while the sidebar is expanded. Default `Collapse sidebar`. |
| `closeText` | `string` | `'Close'` | The text of the `panel` variant in the drawer. Default `Close`. |
| `collapseText` | `string` | `'Collapse'` | The text of the `panel` variant while the sidebar is expanded. Default `Collapse`. |

## SiteFooterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `legalLinks` | `string` | `'Legal'` | Name of the `nav` of the legal links of `SiteFooter.Bottom`. Default `Legal`. |

## TopbarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `moreActions` | `string` | `'More actions'` | Name of the button and of the menu that hold `moreActions` below `sm`. Default `More actions`. |
