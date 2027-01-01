# Tables: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Tables group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../tables.md).

## ActiveFiltersBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Active filters:'` | The line before the chips. Default `Active filters:`. |
| `clearOne` | `(column: string) => string` | `Clear Status filter` | Name of a chip's remove button, given the column it filters. Default `Clear Status filter`. |
| `clearAll` | `string` | `'Clear all'` | The button that clears every filter. Default `Clear all`. |

## ColumnFilterDropdownLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `searchPlaceholder` | `string` | `'Search…'` | Placeholder of the field that narrows the values. Default `Search…`. |
| `noResults` | `string` | `'No results'` | The line shown when no value matches the search. Default `No results`. |
| `clear` | `(count: number) => string` | `Clear (2 selected)` | The button that unchecks every value, given how many are checked. Default `Clear (2 selected)`. |

## ColumnHeaderLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filter` | `(column: string) => string` | `Filter Status` | Name of a column's filter button, given the column's header. Default `Filter Status`. |
| `filterColumn` | `string` | `'Filter column'` | The same when the header is not text. Default `Filter column`. |
| `filterSelected` | `(name: string, count: number) => string` | `Filter Status, 2 selected` | The same once values are checked, given the name above and how many. Default `Filter Status, 2 selected`. |

## DataTableLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `emptyTitle` | `string` | `'No results'` | Title of the empty state when the host passes no `emptyTitle`. Default `No results`. |
| `searchPlaceholder` | `string` | `'Search…'` | Placeholder of the search field. Default `Search…`. |
| `search` | `string` | `'Search rows'` | Name of the search field. Default `Search rows`. |
| `clearSearch` | `string` | `'Clear search'` | Name of the button that empties the search field. Default `Clear search`. |
| `clearFilters` | `string` | `'Clear filters'` | The button of the empty state that clears the search and the filters. Default `Clear filters`. |
| `loading` | `string` | `'Loading…'` | Hidden text of the status that announces a load. Default `Loading…`. |
| `detailsHeader` | `string` | `'Details'` | Hidden header of the column that expands the rows. Default `Details`. |
| `actionHeader` | `string` | `'Action'` | Header of the row actions column. Default `Action`. |
| `showDetails` | `(row: string \| number) => string` | `Show details for node-1` | Name of a row's closed expander, given the row's key. Default `Show details for node-1`. |
| `hideDetails` | `(row: string \| number) => string` | `Hide details for node-1` | Name of a row's open expander. Default `Hide details for node-1`. |
| `selectRow` | `(row: string \| number) => string` | `Select row node-1` | Name of a row's checkbox, given the row's key. Default `Select row node-1`. |
| `selectAll` | `string` | `'Select all rows'` | Name of the checkbox of the header. Default `Select all rows`. |
| `selected` | `(count: number) => string` | `3 selected` | The count of the selection bar. Default `3 selected`. |
| `clearSelection` | `string` | `'Clear'` | The button that clears the selection. Default `Clear`. |
| `pagination` | `(name: string) => string` | `Recent alerts pagination` | Name of the pager, given the table's name. Default `Recent alerts pagination`. |
| `export` | `(selected: number) => string` | `Export` | The export button, given how many rows are selected (0: all). Default `Export`, `Export 3`. |
| `rowsPerPage` | `string` | `'Rows per page'` | The "Rows per page" select. Default `Rows per page`. |
| `filterAll` | `string` | `'All'` | The tab that clears a filter in `filterTabs`. Default `All`. |
| `columns` | `string` | `'Columns'` | The columns button and its menu. Default `Columns`. |
| `bulkActions` | `string` | `'Actions'` | The menu of the bulk actions that fold. Default `Actions`. |
| `views` | `string` | `'Views'` | The views button and its menu, with no active view. Default `Views`. |
| `viewModified` | `(name: string) => string` | `Errors (modified)` | The views button for an active view the table moved away from. Default `Errors (modified)`. |
| `noViews` | `string` | `'No saved views'` | The menu line when there is no view. Default `No saved views`. |
| `saveViewAs` | `string` | `'Save as…'` | Menu item that saves the state as a view. Default `Save as…`. |
| `renameView` | `string` | `'Rename…'` | Menu item that renames the active view. Default `Rename…`. |
| `deleteView` | `string` | `'Delete'` | Menu item and button that delete the active view. Default `Delete`. |
| `saveViewTitle` | `string` | `'Save view as'` | Title of the dialog that saves a view. Default `Save view as`. |
| `renameViewTitle` | `string` | `'Rename view'` | Title of the dialog that renames a view. Default `Rename view`. |
| `rename` | `string` | `'Rename'` | Submit button of the rename dialog. Default `Rename`. |
| `deleteViewTitle` | `(name: string) => string` | `Delete "Errors"?` | Title of the confirmation, given the view's name. Default `Delete "Errors"?`. |
| `deleteViewMessage` | `string` | `'The view is removed. The table keeps what it shows now.'` | Text of the confirmation. Default `The view is removed. The table keeps what it shows now.`. |
| `viewName` | `string` | `'View name'` | Name of the field of a view's name. Default `View name`. |
| `viewNameEmpty` | `string` | `'Enter a name.'` | Error under that field when it is empty. Default `Enter a name.`. |
| `viewNameTaken` | `string` | `'A view with this name already exists.'` | Error under that field when another view has the name. Default `A view with this name already exists.`. |
| `filters` | `string` | `'Filters'` | The filters button and the title of its sheet. Default `Filters`. |
| `clearAll` | `string` | `'Clear all'` | The sheet's button that clears every filter. Default `Clear all`. |
| `showRows` | `(count: number) => string` | `Show 12 rows` | The sheet's button that closes it, given how many rows the filters keep. Default `Show 12 rows`. |
| `sortBy` | `string` | `'Sort by'` | Name of the "Sort by" select. Default `Sort by`. |
| `defaultOrder` | `string` | `'Default order'` | The option that leaves the rows as given. Default `Default order`. |
| `sortAscending` | `(column: string) => string` | `Name, ascending` | Option that sorts a column ascending, given its name. Default `Name, ascending`. |
| `sortDescending` | `(column: string) => string` | `Name, descending` | Option that sorts a column descending. Default `Name, descending`. |
| `saving` | `string` | `'Saving'` | Name of the spinner of a cell being saved. Default `Saving`. |
| `editField` | `(column: string, row: string \| number) => string` | `Rack for node-a02` | Name of an editable cell's field, given the column and the row's key. Default `Rack for node-a02`. |
| `editCell` | `(column: string, row: string \| number) => string` | `Edit Rack for node-a02` | Name of a cell's pencil button. Default `Edit Rack for node-a02`. |
| `editCellHint` | `(column: string) => string` | `, edit Rack` | Hidden text after the value of an editable cell, given the column. Default `, edit Rack`. |
| `editKeys` | `string` | `'Enter saves · Esc cancels'` | Hint under a cell's editor. Default `Enter saves · Esc cancels`. |
| `edit` | `string` | `'Edit'` | The Edit button of a row, and its name with the row's key. Default `Edit`, `Edit node-a02`. |
| `editRow` | `(row: string \| number) => string` | `Edit node-a02` | The name of a row's Edit button, from the row's key. Default `Edit node-a02`. |
| `save` | `string` | `'Save'` | The Save button of an editor. Default `Save`. |
| `cancel` | `string` | `'Cancel'` | The Cancel button of an editor, and of the views dialogs. Default `Cancel`. |
| `notSaved` | `string` | `'Not saved'` | The error shown when a save fails with no message. Default `Not saved`. |

## RowActionsMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `string` | `'Row actions'` | Name of the ⋮ button when the host passes no `aria-label`. Default `Row actions`. |
