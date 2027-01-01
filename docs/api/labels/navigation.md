# Navigation: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Navigation group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../navigation.md).

## BreadcrumbLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Breadcrumb'` | Name of the navigation landmark when the host passes no `aria-label`. Default `Breadcrumb`. |
| `home` | `string` | `'Home'` | Name of the Home icon `homeIcon` puts on the first crumb. Default `Home`. |
| `showHidden` | `(count: number) => string` | `Show 2 more pages` | Name of the "…" button that holds the folded crumbs. Default `Show 2 more pages`. |
| `hiddenMenu` | `string` | `'Hidden pages'` | Name of the menu of folded crumbs. Default `Hidden pages`. |

## NavbarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `more` | `string` | `'More'` | The menu that takes the items that do not fit. Default `More`. |
| `toggleMenu` | `string` | `'Toggle menu'` | Name of `Navbar.MobileMenuButton`. Default `Toggle menu`. |

## PaginationLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Pagination'` | Name of the landmark when the host passes no `aria-label`. Default `Pagination`. |
| `showingAll` | `(total: ReactNode) => ReactNode` | – | The info with `showAll`, "Showing all 95 results". The number arrives as a node, set apart (medium weight): put it in your own words and it keeps that emphasis. |
| `showing` | `(from: ReactNode, to: ReactNode, total: ReactNode) => ReactNode` | – | The info, "Showing 1 to 10 of 95". The three numbers arrive as nodes, set apart. |
| `showPaginated` | `string` | `'Show paginated'` | The button that goes back to the pages. Default `Show paginated`. |
| `showAll` | `string` | `'Show all'` | The button that puts every result on one page. Default `Show all`. |
| `first` | `string` | `'First page'` | Name of the button to the first page. Default `First page`. |
| `previous` | `string` | `'Previous page'` | Name of the previous button. Default `Previous page`. |
| `next` | `string` | `'Next page'` | Name of the next button. Default `Next page`. |
| `last` | `string` | `'Last page'` | Name of the button to the last page. Default `Last page`. |
| `previousText` | `string` | `'Previous'` | The word beside the chevron with `prevNextLabel="text"`. Default `Previous`. |
| `nextText` | `string` | `'Next'` | The word beside the chevron with `prevNextLabel="text"`. Default `Next`. |
| `page` | `(page: number) => string` | `Page 3` | Name of the button of a page. Default `Page 3`. |
| `pageOf` | `(page: ReactNode, total: ReactNode) => ReactNode` | – | The position of the `compact` variant, "Page 2 of 9". The numbers arrive as nodes, set apart. |
| `pageOfShort` | `(page: ReactNode, total: ReactNode) => ReactNode` | – | The position below `sm`, "Page 2 / 9". The numbers arrive as nodes, set apart. |

## RecordPagerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `noun` | `string` | `'record'` | What the list holds, in the singular, when the host gives no `noun`. Default `record`. |
| `previous` | `(noun: string) => string` | `Previous record` | Name of the previous button, from the `noun`. Default `Previous record`. |
| `next` | `(noun: string) => string` | `Next record` | Name of the next button, from the `noun`. Default `Next record`. |
| `back` | `string` | `'Back to list'` | The "Back to list" link. Default `Back to list`. |
| `count` | `(position: ReactNode, total: ReactNode) => ReactNode` | – | The position, "12 of 340" by default. Receives the 1-indexed position and the total as nodes, already set apart (medium weight, primary color) as in the English default: put them in your own words, `(position, total) => <>{position} sur {total}</>`, and they keep that emphasis in any language. |
| `landmark` | `(noun: string) => string` | `Record navigation` | Name of the landmark when the host passes no `aria-label`, from the `noun`. Default `Record navigation`. |

## StepperLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `progress` | `string` | `'Progress'` | Name of the list of steps. Default `Progress`. |
| `step` | `(step: number) => string` | `Step 2` | The "Step 2" above a step of the `bars` variant, from its 1-based number. Default `Step 2`. |

## StickyScrollNavLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `jump` | `string` | `'Jump to section'` | Name of the jump menu shown below `sm` (below `lg` when vertical). Default `Jump to section`. |
| `landmark` | `string` | `'On this page'` | Name of the navigation landmark. Default `On this page`. |

## TabsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dirty` | `string` | `'Unsaved changes'` | Read out after the name of a tab marked `dirty`. Default `Unsaved changes`. |
| `navigation` | `string` | `'Sections'` | Name of a list of links (`Tabs.Trigger` with `href`), when it has no `aria-label`. Default `Sections`. |

## VerticalNavigationLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Sidebar'` | Name of the navigation landmark when the host passes no `aria-label`. Default `Sidebar`. |
