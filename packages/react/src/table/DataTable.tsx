import { clsx } from 'clsx';
import { Download, Search, X } from 'lucide-react';
import {
  Fragment,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useLabels } from '../labels/labelsContext';
import { ColumnHeader } from './ColumnHeader';
import { DataTableColumnsMenu } from './DataTableColumnsMenu';
import { DataTableViews } from './DataTableViews';
import { DataTableBulkActions } from './DataTableBulkActions';
import { DataTableFiltersButton, DataTableFiltersSheet } from './DataTableMobileFilters';
import { DataTableMobileCards, DataTableMobileSort } from './DataTableMobileCards';
import { ActiveFiltersBar, type ActiveFilter } from './ActiveFiltersBar';
import { DataTableFilterTabsStrip, type DataTableFilterTabsConfig } from './DataTableFilterTabs';
import { PageSizeSelect } from './PageSizeSelect';
import { Pagination } from '../navigation/Pagination';
import { showPaginationFooter } from './paginationFooter';
import { Checkbox } from '../forms/Checkbox';
import { Button } from '../ui/Button';
import { Sk } from '../feedback/Skeleton';
import { DIMMED, LoadingVeil, UNDIMMED } from './LoadingVeil';
import { useAfterSkeleton } from '../feedback/useAfterSkeleton';
import { AppLink } from '../ui/AppLink';
import { EmptyState } from '../feedback/EmptyState';
import { ErrorState } from '../feedback/ErrorState';
import {
  BODY_CELL_PADDING,
  HEADER_CELL,
  HEADER_CELL_PADDING,
  SKELETON_WIDTHS,
  VIRTUAL_CELL_HEIGHT,
  VIRTUAL_CELL_PADDING,
  VIRTUAL_ROW_HEIGHT,
} from './density';
import { resolveColumnVisibility, type ColumnVisibility } from './columnVisibility';
import { tableMinWidth } from './columnWidths';
import {
  columnFilterValues,
  filterRows,
  filtersToRecord,
  sameFilters,
  sameSort,
  searchRows,
  sortRows,
} from './pipeline';
import { newViewId, recordToFilters, type ViewState } from './savedViews';
import { useControllableState } from '../hooks/useControllableState';
import type { DataAttributes } from '../ui/dataAttributes';
import type { Intent } from '../ui/intent';
import { rowIntentClass } from './rowIntent';
import { toCsv } from './csv';
import { downloadCsv } from './download';
import { TOOLBAR_BUTTON } from './toolbarButton';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useOverflows } from '../hooks/useOverflows';
import { useScrollFade } from '../hooks/useScrollFade';
import { useVirtualWindow, windowParts } from '../hooks/useVirtualWindow';
import { detailRowId, toggleKey } from './expandedRows';
import { CellEditorBox, CellTrigger, RowEditActions, RowEditError } from './InlineEdit';
import { useInlineEdit } from './useInlineEdit';
import { rowInitials, triggerId } from './editing';
import { isRowClick, RAISE_CONTROLS, ROW_LINK } from './rowInteraction';
import { pinEdges, pinnedCell, pinOffsets, pinStyle } from './pinned';
import { usePinnedWidths } from './usePinnedWidths';
import { CARDS_VEIL_ROOM, useCardsVeilRoom } from './useCardsVeilRoom';
import { HEADER_CLEARANCE, useHeaderClearance } from './useHeaderClearance';
import {
  PAGE_BODY,
  PAGE_CARDS,
  PAGE_HEAD,
  PAGE_ROLES,
  PAGE_TABLE,
  cellWidth,
  usePageHeader,
  useSidewaysSync,
} from './usePageHeader';
import { useScrollToTopOnChange } from './useScrollToTopOnChange';
import { TableMessage } from './TableMessage';
import { DataTableSelectionBar } from './DataTableSelectionBar';
import { DATA_TABLE_LABELS, type DataTableLabels } from './labels';
import { DetailRow } from './ExpandedDetail';
import { RowChevron } from './RowChevron';
import { useScrollEdges } from '../hooks/useScrollEdges';
import type {
  ColumnDef,
  ColumnPin,
  DataTableBulkAction,
  DataTableDensity,
  DataTableExportQuery,
  DataTablePagination,
  DataTableSort,
  DataTableView,
} from './types';

export type DataTableProps<T> = DataAttributes & {
  /**
   * The rows, any objects of yours: the columns say what to draw from them. With `manual`, the
   * current page only.
   */
  rows: T[];
  /** The columns, in the order they are drawn. */
  columns: ColumnDef<T>[];
  /**
   * The key of a row, unique and stable: the selection, the open rows and the React keys use it.
   * Never the index, which changes with the sort.
   */
  rowKey: (row: T) => string | number;
  /**
   * Called when a row is clicked, or when Enter or Space is pressed on it: the row then takes the
   * keyboard focus and a pointer cursor. A click on a control inside the row (the checkbox, the
   * action column, a link or button in a cell) does not call it. With `rowHref`, a click on the
   * row's link calls it too, once the browser follows the link.
   */
  onRowClick?: (row: T) => void;
  /**
   * Makes each row a link to the returned URL (a row that returns `undefined` stays a plain row).
   * The first column holds the link, drawn over the whole row: a click anywhere on it, a middle
   * click, "Open in a new tab" and Enter on the focused link all work as on a link. Keep the first
   * column's content free of buttons and links (they cannot nest in a link), and give the
   * others' as many as you want: they stay clickable above the row.
   */
  rowHref?: (row: T) => string | undefined;
  /**
   * Draws a 4px band in the returned intent's colour on the start side of the row (in its first
   * cell), and of its card on a phone; a row that returns `undefined` has none. The colour only
   * repeats what the row already says: name the reason in a cell ("yours", a severity), since a
   * colour alone is not read aloud and not seen by everyone.
   */
  rowIntent?: (row: T) => Intent | undefined;
  /** Optional end-edge action column (typically a `RowActionButton` or a `RowActionsMenu`). */
  renderRowAction?: (row: T) => React.ReactNode;
  /**
   * Rows per page, when controlled. Without `pageSizeOptions` it is the fixed size. Default 25.
   */
  pageSize?: number;
  /**
   * Whether the table pages its rows and draws the footer with the page info, "Show all" and the
   * step buttons. `true` always draws it (the default). `'auto'` draws it only when there is more
   * than one page, or when `pageSizeOptions` gives it a "Rows per page" select, and brings it back
   * if the rows grow past a page. `false` does not page: every row is drawn, as "Show all" does,
   * and there is no footer, whatever `pageSize` says; `virtualize` applies as it does with "Show
   * all". With `manual` the rows are the host's page, so the footer is what changes: `'auto'` goes
   * by the host's `rowCount`, and `false` leaves the host no way to ask for another page from the
   * table. With `mobileLayout="cards"` below `sm` the cards follow the same value.
   */
  pagination?: DataTablePagination;
  /**
   * The table is waiting for rows. With none on screen yet, it keeps the header and shows
   * `loadingRows` placeholder rows in place of the body, so the columns and the page do not jump
   * when the rows arrive. With rows on screen (the next page, a new sort), they stay, dimmed and
   * inert so nothing in them can be clicked meanwhile, under a centred spinner. The table is
   * `aria-busy` either way. The same in both modes.
   */
  loading?: boolean;
  /** How many placeholder rows `loading` draws. Default 5. */
  loadingRows?: number;
  /**
   * The rows could not be loaded: this message takes the place of the rows, under the header. While
   * `loading` is set, the rows on screen stay instead. Default `null`.
   */
  error?: string | null;
  /** Adds a "Try again" button to the `error`, which calls it. */
  onRetry?: () => void;
  /** Title of the empty state. Default `labels.emptyTitle`, `'No results'`. */
  emptyTitle?: string;
  /** A line under the title of the empty state. */
  emptyDescription?: string;
  /**
   * A call to action under the empty state ("Create the first order"). It shows when the table
   * has no data to start with. When a search or filters hide every row it gives way to a
   * "Clear filters" button that clears both, since a call to create would not answer an empty
   * result. With `manual`, where the host holds the rows, an active search or filter counts as
   * the cause.
   */
  emptyAction?: ReactNode;
  /**
   * Row height. Without it (and without `defaultDensity`) the table follows the page's
   * `data-density`. Set, it is a local override of the page: `default` keeps the standard rows,
   * `compact` pads the header and body cells less, `comfortable` more, for rows that carry two
   * lines (a name over an email, an avatar) or need more room. Cell content stays vertically
   * centred. A `density` passed without `onDensityChange` is a controlled value that never
   * moves: applying a saved view then reports its density and keeps this one. A table that
   * follows the page saves `default` in a view.
   */
  density?: DataTableDensity;
  /** Initial row height, when uncontrolled. Default: the page's `data-density`. */
  defaultDensity?: DataTableDensity;
  /** Called with the density to move to, in both modes (a saved view sets it). */
  onDensityChange?: (density: DataTableDensity) => void;

  // ── Expandable rows ────────────────────────────────────────────────────────
  /**
   * Makes the rows expandable: a first column holds a chevron button per row (`aria-expanded`,
   * `aria-controls` the detail row while it is open, named "Show details for <row key>"), and the
   * content this returns is drawn in a row below it that spans every column. Opening a row never
   * selects it nor counts as a click on it. Not combined with `virtualize`: the rows of a
   * virtualized table have one fixed height, so nothing expands there (the prop is ignored).
   * With `mobileLayout="cards"` below `sm` the chevron sits on the card's title line and the
   * content opens inside the card, under its fields.
   */
  renderExpandedRow?: (row: T) => ReactNode;
  /**
   * The keys (`rowKey`) of the open rows, when controlled. A controlled table shows a toggle once
   * the host passes the new set back through `onExpandedRowsChange`.
   */
  expandedRows?: Set<string | number>;
  /** The keys of the rows open at first, when uncontrolled. Default: none. */
  defaultExpandedRows?: Set<string | number>;
  /** Called with the set of open row keys after a row is toggled, in both modes. */
  onExpandedRowsChange?: (expanded: Set<string | number>) => void;

  // ── Inline editing ─────────────────────────────────────────────────────────
  /**
   * How an editable cell (a column with `edit`) opens its editor. Only one cell, or one row, edits
   * at a time. Not combined with `virtualize` (its fixed-height cells would clip an editor and its
   * error) nor with the cards of `mobileLayout="cards"`: the prop is ignored there.
   * - `'cell'` (default): the cell's content is a button that fills it; a click, Enter or F2 on it
   *   opens the editor in place, focused. Enter or blur saves, Escape cancels and puts the focus
   *   back on the cell's button.
   * - `'button'`: a pencil button in each editable cell, shown on the hovered or focused row and
   *   always on a screen with no hover, opens the editor, which has Save and Cancel buttons too.
   *   Keys and blur as in `'cell'`.
   * - `'row'`: an Edit button in the row's action column turns every editable cell of the row into
   *   its field, with Cancel and Save in their place. Save (or Enter in a field) calls
   *   `onRowEdit` once with the cells that changed; Escape or Cancel drops the changes.
   */
  editTrigger?: 'cell' | 'button' | 'row';
  /**
   * Saves one cell, with `editTrigger` `'cell'` or `'button'`: the row, the column `key` and the
   * draft string (parse it yourself). Not called when the draft did not change. Without it those
   * cells are not editable. Return a promise to show the save: the cell is `aria-busy` with a
   * spinner until it settles, then the editor closes. If it rejects (or throws), the editor opens
   * again with the value the user typed, and the error's message shows under the cell, tied to the
   * field by `aria-describedby`. The table never changes `rows`: update them from here.
   */
  onCellEdit?: (row: T, columnKey: string, value: string) => void | PromiseLike<unknown>;
  /**
   * Saves a row, with `editTrigger="row"`: the row and its changes, column `key` → draft string,
   * for the cells that changed only (not called when none did). Without it the Edit button is not
   * shown. Return a promise to show the save: the row's Save button spins and the fields are
   * disabled until it settles. If it rejects (or throws) the fields stay open with what was typed,
   * and the error's message shows in a row under the row.
   */
  onRowEdit?: (row: T, changes: Record<string, string>) => void | PromiseLike<unknown>;

  // ── Selection ──────────────────────────────────────────────────────────────
  /** Show a checkbox column and enable row selection. */
  selectable?: boolean;
  /** Controlled selection set (row keys). */
  selection?: Set<string | number>;
  /** The keys of the rows selected at first, when uncontrolled. Default: none. */
  defaultSelection?: Set<string | number>;
  /** Called with the whole set of selected row keys after a change, in both modes. */
  onSelectionChange?: (selection: Set<string | number>) => void;
  /**
   * Nodes shown in the selection bar while rows are selected, after `bulkActionItems`. Receives
   * the selected rows. They stay as given at every width: use `bulkActionItems` for actions that
   * fold into a menu when the bar runs out of room.
   *
   * The selection keeps the rows that the search or a filter hides, and `selectedRows` holds them.
   * `hiddenCount` is how many of them are hidden now, to say so before acting on rows out of sight.
   * With `manual` the table hides no row, so it is 0.
   */
  bulkActions?: (selectedRows: T[], hiddenCount: number) => ReactNode;
  /**
   * The bulk actions as data, for a bar that adapts: the first is a button and, when the bar is
   * narrower than 1152px, the others fold into an "Actions" menu; with `mobileLayout="cards"` on a
   * phone each is an icon button named by its `label`. While rows are selected the bar holds the
   * count, "Clear" and these actions on the start side, and the search and the toolbar on the end
   * side; the toolbar buttons go icon-only and the search narrows below 1360px, and under 640px the
   * bar wraps to two lines. Shown before the nodes of `bulkActions`, which keeps working.
   */
  bulkActionItems?: DataTableBulkAction<T>[];

  // ── Global search ──────────────────────────────────────────────────────────
  /** Controlled search value. When provided, the search input is shown. */
  searchValue?: string;
  /**
   * Initial search, when uncontrolled. The search input shows as soon as this, `searchValue` or
   * `onSearchChange` is set: `defaultSearchValue=""` is enough.
   */
  defaultSearchValue?: string;
  /**
   * Called with the text of the search as it is typed, in both modes. It shows the search input.
   */
  onSearchChange?: (value: string) => void;

  /**
   * Names the table ("Recent alerts"). While the rows scroll, the scrolling area is a region
   * with the same name. Without a name (and without `aria-labelledby`) it is still focusable
   * while it scrolls, but it is not a region: a region with no name is no landmark.
   */
  'aria-label'?: string;
  /** Id of the element that names the table, in place of `aria-label`. */
  'aria-labelledby'?: string;

  /**
   * The texts the table writes (the search field, the selection bar, the export, columns and views
   * menus, the row expanders and checkboxes, the pager's name, inline editing, the cards on a
   * phone…), over `LabelsProvider`'s `dataTable` and the English defaults.
   */
  labels?: Partial<DataTableLabels>;
  /**
   * Classes added to the table's frame. A height (`max-h-96`) makes the rows scroll under the
   * header.
   */
  className?: string;
  /**
   * Whether the table draws its own frame: the border, the rounded corners and the panel
   * background. `false` drops them, for a table that sits in a card of the host's, under the card's
   * header. The cells keep their inset. The card is expected to bring a `--color-bg-panel`
   * background and corners that clip (`overflow-hidden` with a radius), since the header, pinned
   * and selected cells paint opaque colors. Default `true`.
   */
  card?: boolean;

  // ── Column filters ─────────────────────────────────────────────────────────
  /**
   * Controlled column filters: column `key` → the selected values. Pass this or `defaultFilters`;
   * a filter picked in a column header, a status tab or the active filters bar goes through
   * `onFiltersChange`, and a controlled table shows it once the host passes it back.
   */
  filters?: Record<string, Set<string>>;
  /**
   * Initial column filters, when uncontrolled: column `key` → the selected values. Default: none.
   */
  defaultFilters?: Record<string, Set<string>>;
  /** Called with the filters of every column after a change, in both modes. */
  onFiltersChange?: (filters: Record<string, Set<string>>) => void;
  /**
   * Underlined tabs at the top of the card ("All", then one per option) that set the filter of
   * one column; "All" clears it. The tabs and the active filters bar stay in sync. The counts
   * come from the host (they may come from a server), the table never computes them.
   */
  filterTabs?: DataTableFilterTabsConfig;

  // ── Server mode ────────────────────────────────────────────────────────────
  /**
   * Turns the in-memory search, column filters, sort and pagination off: `rows` is the current
   * page as the host fetched it, drawn in its order, and nothing is filtered, reordered or sliced
   * here. The controls still report every change (`onSearchChange`, `onFiltersChange`,
   * `onSortChange`, `onPageChange`, `onPageSizeChange`), and the host fetches the next page.
   * Pass `rowCount` for the pager, and `filterOptions` on a filterable column (its values cannot
   * be read from one page). The built-in CSV export (`exportable`) holds only the loaded rows
   * here: pass `onExport` to export on the server. Selection works on the loaded rows; "Show
   * all" is not offered. Default `false`.
   */
  manual?: boolean;
  /**
   * With `manual`, the total number of rows across every page, for the pager and its "Showing X
   * to Y of Z". Without it the pager counts `rows.length`. Ignored without `manual`.
   */
  rowCount?: number;

  // ── Long lists ─────────────────────────────────────────────────────────────
  /**
   * Draws only the rows in view and a few around them, for thousands of rows on one page (a large
   * `pageSize`, or "Show all"): the rest are two spacers, so the scroll bar still stands for the
   * whole list. The header stays sticky, `aria-rowcount` and each row's `aria-rowindex` tell
   * assistive technology where the window is, and the row that holds the keyboard focus stays
   * drawn while it is scrolled out of view, so focus and selection survive scrolling.
   *
   * Every row has one fixed height, set by the density (41px `compact`, 49px, or 61px `comfortable`, at the
   * default text size, and growing with the text size setting): content taller than that is
   * clipped, so keep each cell to the one line of text (or a control) it has in a standard row.
   * The rows scroll in the table's own area:
   * give it a height (`className="max-h-96"`), or the window has no end. Table layout only: with
   * `mobileLayout="cards"` below `sm` the cards keep the pagination. Not for expandable rows nor
   * inline editing: both are off with it. On paper only the drawn rows print. Default `false`.
   */
  virtualize?: boolean;

  /**
   * Takes the rows back to the first one when the page, the page size, "Show all", the sort, the
   * search or a filter changes, whoever changes it, in a table that scrolls in its own height
   * (`className="max-h-96"`). Its place sideways stays. New `rows` alone, as a refresh brings, move
   * nothing. With `stickyHeader="page"` the page goes back to the top of the table, when that has
   * left the view. Default `false`: the table stays where it was scrolled to.
   */
  scrollToTopOnChange?: boolean;

  // ── Sticky header ─────────────────────────────────────────────────────────
  /**
   * What the header stays in view of. `'box'` (the default): the table's own box, when it has a
   * height (`className="max-h-96"`) and its rows scroll in it. `'page'`: the page, or the nearest
   * ancestor that scrolls (the content of a `Shell`), for a table as high as its rows. While the
   * table is on screen the header then stays at the top, under the selection bar when rows are
   * selected, and both leave with the last row. With `mobileLayout="cards"` below `sm` there is no
   * header, and the bar stays alone. A table wider than its box still scrolls sideways, and the
   * header follows, at times one frame late.
   *
   * With `'page'` a height has no effect, so that no row is cut. For a box on a large screen and
   * the page on a small one, change the value with the width. A `Card` and a
   * `SectionCard` around the table let the header stick. Any other ancestor with
   * `overflow: hidden`, `auto` or `scroll` between the table and what scrolls stops it: give it
   * `overflow: clip`. Ignored with `virtualize`, whose rows need the box.
   */
  stickyHeader?: 'box' | 'page';
  /**
   * With `stickyHeader="page"`, how far from the top the header and the selection bar stay: the
   * height of an app bar that covers the top of the page, in px or as a CSS length (`'4rem'`).
   * Default 0, which is right inside a `Shell`: its top bar is outside of what scrolls.
   */
  stickyOffset?: number | string;

  // ── Sort and page ──────────────────────────────────────────────────────────
  /**
   * The sort, when controlled: `{ key, direction }` of a column, or `null` for the order of
   * `rows`. A click on a sortable header, the "Sort by" select of the cards and a saved view go
   * through `onSortChange`, and a controlled table shows the new sort once the host passes it
   * back. Works with or without `manual`.
   */
  sort?: DataTableSort;
  /** The sort when uncontrolled. Default `null`. */
  defaultSort?: DataTableSort;
  /** Called with the sort to move to, in both modes. The table then goes back to the first page. */
  onSortChange?: (sort: DataTableSort) => void;
  /**
   * The current page, 1-indexed like `Pagination`, when controlled. Works with or without
   * `manual`. A change of the search, the filters, the sort or the page size goes back to page 1,
   * whoever makes it: the table's own controls, or the host through `searchValue`, `filters`,
   * `sort` or `pageSize`. `filters` and `sort` compare by content, so new objects of the same
   * content change nothing. The table reports the move through `onPageChange(1)`, in both modes
   * (not when it is on page 1 already, not on the first render, and not when the host moved
   * `page` in the same update). A host that keeps its own `page` sees it held to the last page
   * there is, never an empty one. With `manual`, fetch from one `{ search, page }` state in one
   * place: a search change then comes with `onPageChange(1)`, and two fetches are one too many.
   */
  page?: number;
  /** The page when uncontrolled, 1-indexed. Default `1`. */
  defaultPage?: number;
  /** Called with the page to go to, in both modes. */
  onPageChange?: (page: number) => void;

  // ── Rows per page ──────────────────────────────────────────────────────────
  /** Rows per page when uncontrolled. Default 25. */
  defaultPageSize?: number;
  /** Called with the size to move to, in both modes; the table goes back to the first page. */
  onPageSizeChange?: (size: number) => void;
  /**
   * The sizes a "Rows per page" select offers in the footer, before "Show all" and the pager. The
   * select is shown only when this is set. A `pageSize` passed without `onPageSizeChange` is a
   * controlled value that never moves: the select then reports the pick and keeps the size.
   */
  pageSizeOptions?: number[];
  /**
   * Whether "Show all" is on, when controlled: every row on one page. No effect with `manual`,
   * where the host holds the rows and "Show all" is not offered. `pagination={false}` draws every
   * row whatever it says.
   */
  showAll?: boolean;
  /** Whether "Show all" is on at first, when uncontrolled. Default `false`. */
  defaultShowAll?: boolean;
  /**
   * Called with the state to move to, from the "Show all" / "Show paginated" button and from a
   * saved view that changes it. Never with `manual`.
   */
  onShowAllChange?: (showAll: boolean) => void;

  // ── Column visibility ──────────────────────────────────────────────────────
  /**
   * Shows a "Columns" button at the end of the toolbar, with a checkbox per column. The toolbar
   * then shows even without a search field. Default `false`.
   */
  columnsMenu?: boolean;
  /**
   * Controlled visibility: column key → shown. A key that is missing follows the column's
   * `defaultHidden`, and a `hideable: false` column is shown whatever it says.
   */
  columnVisibility?: ColumnVisibility;
  /**
   * Initial visibility, when uncontrolled: column `key` → shown. A key that is missing follows the
   * column's `defaultHidden`.
   */
  defaultColumnVisibility?: ColumnVisibility;
  /** Called with the visibility of every column when one is toggled from the menu. */
  onColumnVisibilityChange?: (visibility: ColumnVisibility) => void;

  // ── Export ─────────────────────────────────────────────────────────────────
  /**
   * Shows an "Export" button in the toolbar, before the "Columns" one; the toolbar then shows even
   * without a search field. It downloads a CSV of every page of the rows that the search, the
   * filters and the sort keep, in the visible columns and their order (the selection and action
   * columns are not data). While rows are selected it follows the selection: the button says
   * "Export 3" and downloads those rows alone, in the table's sort order. With `manual` it holds the loaded rows only, one page: pass `onExport`
   * to export on the server. A column's header is its `label` when that is a string or a number,
   * else its `mobileLabel` when that is a string, else its `key`; its cells come from `exportValue`
   * (see `ColumnDef`, and `toCsv` for the format). The file is UTF-8 with a byte order mark, so
   * that spreadsheets read accents. Default `false`.
   */
  exportable?: boolean;
  /** Name of the downloaded file. Default `'export.csv'`. */
  exportFileName?: string;
  /**
   * Makes the Export button call this with what the table shows (search, filters, sort, visible
   * column keys, and the selected keys while rows are selected) and build no file: for a host that
   * exports on the server.
   */
  onExport?: (query: DataTableExportQuery) => void;

  // ── Saved views ────────────────────────────────────────────────────────────
  /**
   * The saved views, when controlled. Passing this or `defaultViews` shows a "Views" button in the
   * toolbar (which then shows even without a search field): its menu applies a view, saves the
   * current state as a new one, renames the active view or deletes it. A view holds the search,
   * filters, sort, visible columns, page size and density as plain JSON; the host keeps it
   * (`onViewsChange`). Applying a view sets each part through the table's own setters, so a
   * controlled part reports its `on*Change` (a part the host does not let move, such as a `pageSize`
   * with no `onPageSizeChange`, stays where it is), and goes back to the first page.
   */
  views?: DataTableView[];
  /** The saved views at first, when uncontrolled. Default: none. */
  defaultViews?: DataTableView[];
  /** Called with the whole list after a view is saved, renamed or deleted. */
  onViewsChange?: (views: DataTableView[]) => void;
  /** The `id` of the active view, or `null` for none; when controlled. */
  activeView?: string | null;
  /** The `id` of the view active at first, when uncontrolled. Default: none. */
  defaultActiveView?: string | null;
  /** Called with the `id` of the view that became active, or `null` (the active view was deleted). */
  onActiveViewChange?: (id: string | null) => void;

  // ── Narrow screens ─────────────────────────────────────────────────────────
  /**
   * What the rows become below `sm` (640px). `scroll` (the default) keeps the table, scrolling
   * sideways. `cards` swaps it for a list of blocks: the selection checkbox, the `mobile: 'title'`
   * column and the row action on the first line, then one label/value pair per remaining column
   * (`mobileLabel`, else the column header; `mobile: 'hidden'` leaves a column out). The toolbar
   * gets a second line with a "Filters" button (when a column is filterable), a "Sort by" select
   * for the sortable columns and the columns button. "Filters" shows how many values are filtered
   * and opens a bottom sheet with each filterable column's filter, "Clear all" and "Show n rows";
   * it sets the same `filters` as the column headers do, controlled or not. From `sm` up the table
   * is the same either way.
   */
  mobileLayout?: 'scroll' | 'cards';
  /**
   * With `selectable` and `mobileLayout="cards"`, puts a checkbox named by `labels.selectAll` above
   * the cards, for the one of the table's header that a phone does not show. It has the same three
   * states and selects the same rows: those the search and the filters keep, on every page. Default
   * `false`.
   */
  cardsSelectAll?: boolean;
};

// The selection and action columns keep these widths whatever the data columns add up to.
const SELECT_COLUMN_WIDTH = '44px';
const EXPAND_COLUMN_WIDTH = '44px';
const ACTION_COLUMN_WIDTH = '96px';
// Room for Cancel and Save, in a row being edited.
const EDIT_ACTION_COLUMN_WIDTH = '176px';

// In the bar of a selection the toolbar's buttons lose their text, and keep their names, below
// this width of the bar (the search narrows at the same point). `data-toolbar-label` marks the
// text and the chevrons; the padding is the square a button has on a phone.
const COMPACT_TOOLBAR =
  '@max-[1359px]:[&_[data-toolbar-label]]:hidden @max-[1359px]:[&_button]:px-2.5';

const ALIGN_CELL = {
  start: 'text-start',
  end: 'text-end',
  center: 'text-center',
} as const;

/**
 * DataTable — opinionated data table with sticky header, per-column sort and
 * filter, active filter chips bar, pagination, integrated loading / error /
 * empty states, optional row selection with bulk actions, and an optional
 * global search bar. Give the container a height (`className="max-h-96"`) to
 * scroll the rows under the header: while they scroll, the scrolling area takes
 * the keyboard focus, so the arrow keys scroll it even when no cell holds a
 * control. Or let the page scroll, and keep the header in view with
 * `stickyHeader="page"`.
 */
export const DataTable = <T,>({
  rows,
  columns: allColumns,
  rowKey,
  onRowClick,
  rowHref,
  rowIntent,
  renderRowAction,
  pageSize: pageSizeProp,
  manual = false,
  pagination = true,
  rowCount,
  virtualize = false,
  scrollToTopOnChange = false,
  stickyHeader = 'box',
  stickyOffset = 0,
  loading = false,
  loadingRows = 5,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  density: densityProp,
  defaultDensity,
  onDensityChange,
  editTrigger = 'cell',
  onCellEdit,
  onRowEdit,
  renderExpandedRow,
  expandedRows: expandedRowsProp,
  defaultExpandedRows,
  onExpandedRowsChange,
  selectable = false,
  selection: selectionProp,
  defaultSelection,
  onSelectionChange,
  bulkActions,
  bulkActionItems,
  searchValue: searchValueProp,
  defaultSearchValue,
  onSearchChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  labels: ownLabels,
  className,
  filters: filtersProp,
  defaultFilters,
  onFiltersChange,
  filterTabs,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  defaultPageSize = 25,
  showAll: showAllProp,
  defaultShowAll = false,
  onShowAllChange,
  onPageSizeChange,
  pageSizeOptions,
  columnsMenu = false,
  exportable = false,
  exportFileName = 'export.csv',
  onExport,
  views: viewsProp,
  defaultViews,
  onViewsChange,
  activeView: activeViewProp,
  defaultActiveView = null,
  onActiveViewChange,
  columnVisibility: columnVisibilityProp,
  defaultColumnVisibility,
  onColumnVisibilityChange,
  mobileLayout = 'scroll',
  cardsSelectAll = false,
  card = true,
  ...dataAttributes
}: DataTableProps<T>) => {
  const labels = useLabels('dataTable', DATA_TABLE_LABELS, ownLabels);
  const emptyHeading = emptyTitle ?? labels.emptyTitle;
  const mobileCards = mobileLayout === 'cards';
  const [density, setDensity] = useControllableState<
    DataTableDensity,
    [],
    DataTableDensity | undefined
  >({
    value: densityProp,
    defaultValue: defaultDensity,
    onChange: onDensityChange,
    name: 'DataTable.density',
  });
  const [columnVisibility, setColumnVisibility] = useControllableState<ColumnVisibility>({
    value: columnVisibilityProp,
    defaultValue: () => defaultColumnVisibility ?? {},
    onChange: onColumnVisibilityChange,
    name: 'DataTable.columnVisibility',
  });
  // `columns` below is what is drawn, searched and sorted; `allColumns` still names the filters.
  const { visible: columns, shown } = useMemo(
    () => resolveColumnVisibility(allColumns, columnVisibility),
    [allColumns, columnVisibility]
  );
  const viewsEnabled = viewsProp !== undefined || defaultViews !== undefined;
  const hasToolbarControls = columnsMenu || exportable || viewsEnabled;
  const columnsMenuNode = columnsMenu ? (
    <DataTableColumnsMenu
      columns={allColumns}
      shown={shown}
      onToggle={(key, visible) => setColumnVisibility({ ...shown, [key]: visible })}
      labels={labels}
    />
  ) : null;

  const scrollerRef = useRef<HTMLDivElement>(null);
  const pageHeader = stickyHeader === 'page' && !virtualize;
  const roles: Partial<typeof PAGE_ROLES> = pageHeader ? PAGE_ROLES : {};
  const rootRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLTableSectionElement>(null);
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  // What tells how the table scrolls sideways. With the page's header that is the header: it is
  // where the body is, and its row stays the same one when the rows change.
  const sidewaysRef = pageHeader ? headRef : scrollerRef;
  // ... unless something runs out of a cell of the body.
  const alsoRef = pageHeader ? bodyRef : undefined;
  useSidewaysSync(pageHeader, headRef, bodyRef);
  const scrolls = useOverflows(sidewaysRef, alsoRef);
  // An edge fades where the table goes on, as the Tabs' do; not the start one under a pinned column.
  const scrollEdges = useScrollEdges(sidewaysRef, alsoRef);
  // Pinned columns. A cell's index counts the toggle and selection columns before the data
  // columns and the action column after them; those follow the data columns' pins.
  const dataPins = columns.map((col) => col.pin);
  const hasStartPin = dataPins.includes('start');
  const hasEndPin = dataPins.includes('end');
  // The link of a row covers its own column, which is a box of its own once that is pinned.
  const linkColumnPinned = dataPins[0] !== undefined;
  // An edge fades where the table goes on, as the Tabs' do; not under a pinned column.
  const fade = useScrollFade(sidewaysRef, { start: !hasStartPin, end: !hasEndPin, also: alsoRef });
  // A region needs a name to be a landmark, and the table's own content is no name for it.
  const region = scrolls && !pageHeader && Boolean(ariaLabel || ariaLabelledBy);
  const [sort, setSortState] = useControllableState<DataTableSort>({
    value: sortProp,
    defaultValue: defaultSort,
    onChange: onSortChange,
    name: 'DataTable.sort',
  });
  const sortKey = sort?.key ?? null;
  const sortDir = sort?.direction ?? 'asc';
  const [filters, setFilters] = useControllableState<Record<string, Set<string>>>({
    value: filtersProp,
    defaultValue: () => defaultFilters ?? {},
    onChange: onFiltersChange,
    name: 'DataTable.filters',
  });
  // 1-indexed, as `Pagination`'s; `safePage` below keeps it inside the pages that exist.
  const [page, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
    name: 'DataTable.page',
  });
  // A change of search, filters, sort or page size shows page 1 again. Through the setter, so a
  // controlled host hears it; not when it is there already, so a keystroke is not a page change.
  const askedFirstPage = useRef(false);
  const goToFirstPage = () => {
    if (page === 1) return;
    askedFirstPage.current = true;
    setPage(1);
  };
  const [showAll, setShowAll] = useControllableState({
    value: showAllProp,
    defaultValue: defaultShowAll,
    onChange: onShowAllChange,
    name: 'DataTable.showAll',
  });

  const expandable = Boolean(renderExpandedRow) && !virtualize;
  const [expanded, updateExpanded] = useControllableState<Set<string | number>>({
    value: expandedRowsProp,
    defaultValue: () => defaultExpandedRows ?? new Set(),
    onChange: onExpandedRowsChange,
    name: 'DataTable.expandedRows',
  });
  const tableId = useId();
  // Editing is off where an editor would not fit: windowed cells and cards.
  const anyEditable = !virtualize && columns.some((c) => c.edit);
  const rowEditing = anyEditable && editTrigger === 'row' && Boolean(onRowEdit);
  const cellEditing = anyEditable && editTrigger !== 'row' && Boolean(onCellEdit);
  const edit = useInlineEdit<T>({ notSaved: labels.notSaved, onCellEdit, onRowEdit });
  const actionColumn = Boolean(renderRowAction) || rowEditing;

  const [selection, updateSelection] = useControllableState<Set<string | number>>({
    value: selectionProp,
    defaultValue: () => defaultSelection ?? new Set(),
    onChange: onSelectionChange,
    name: 'DataTable.selection',
  });

  const [searchValue, setSearchState, isSearchControlled] = useControllableState({
    value: searchValueProp,
    defaultValue: defaultSearchValue ?? '',
    onChange: onSearchChange,
    name: 'DataTable.searchValue',
  });
  const searchEnabled =
    isSearchControlled || defaultSearchValue !== undefined || onSearchChange !== undefined;
  const setSearch = (value: string) => {
    setSearchState(value);
    goToFirstPage();
  };

  const [pageSize, setPageSizeState] = useControllableState({
    value: pageSizeProp,
    defaultValue: defaultPageSize,
    onChange: onPageSizeChange,
    name: 'DataTable.pageSize',
  });
  const setPageSize = (size: number) => {
    setPageSizeState(size);
    goToFirstPage();
  };
  // The host changes what narrows the rows too (a saved filter applied from the app's menu), and
  // the table follows. Compared with what the last render saw, by content for the filters and the
  // sort: a host that builds them again on every render changes nothing. The first render has
  // nothing to compare with, so it calls nothing, and nor does StrictMode's second pass. Not when
  // the host moved the page in the same update (a router on back), nor when the table's own
  // control just asked for page 1: the host has heard it. A layout effect, so no frame paints the
  // old page.
  const narrowing = useRef({ searchValue, filters, sort, pageSize, page });
  useLayoutEffect(() => {
    const seen = narrowing.current;
    narrowing.current = { searchValue, filters, sort, pageSize, page };
    const asked = askedFirstPage.current;
    askedFirstPage.current = false;
    if (
      seen.searchValue === searchValue &&
      seen.pageSize === pageSize &&
      sameFilters(seen.filters, filters) &&
      sameSort(seen.sort, sort)
    )
      return;
    if (asked || seen.page !== page || page === 1) return;
    setPage(1);
  });
  const setSort = (next: DataTableSort) => {
    setSortState(next);
    goToFirstPage();
  };

  const handleSortToggle = (key: string) => {
    if (sortKey !== key) setSort({ key, direction: 'asc' });
    else if (sortDir === 'asc') setSort({ key, direction: 'desc' });
    else setSort(null);
  };

  const handleFilterToggle = (key: string, value: string) => {
    setFilters((prev) => {
      const next = new Set(prev[key] ?? []);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      const out = { ...prev };
      if (next.size === 0) delete out[key];
      else out[key] = next;
      return out;
    });
    goToFirstPage();
  };

  const clearFilter = (key: string) => {
    setFilters((prev) => {
      const out = { ...prev };
      delete out[key];
      return out;
    });
    goToFirstPage();
  };

  const selectFilterTab = (value: string | undefined) => {
    if (!filterTabs) return;
    if (value === undefined) clearFilter(filterTabs.columnKey);
    else {
      setFilters((prev) => ({ ...prev, [filterTabs.columnKey]: new Set([value]) }));
      goToFirstPage();
    }
  };

  const clearAllFilters = () => {
    setFilters({});
    goToFirstPage();
  };
  // What "Clear filters" in the empty state clears: the filters and the search together.
  const clearNarrowing = () => {
    if (searchEnabled) setSearchState('');
    clearAllFilters();
  };

  // Build filter values per column (unique values currently present)
  const filterValues = useMemo(() => columnFilterValues(rows, columns), [rows, columns]);

  // Pipeline: search → column filters → sort.
  // With `manual` the host did it: `rows` is the page to draw, in its order.
  const searchedRows = useMemo(
    () => (searchEnabled && !manual ? searchRows(rows, columns, searchValue) : rows),
    [rows, columns, searchEnabled, manual, searchValue]
  );

  const filteredRows = useMemo(
    () => (manual ? searchedRows : filterRows(searchedRows, allColumns, filters)),
    [searchedRows, allColumns, manual, filters]
  );

  const sortedRows = useMemo(
    () => (manual ? filteredRows : sortRows(filteredRows, columns, sortKey, sortDir)),
    [filteredRows, columns, manual, sortKey, sortDir]
  );

  // In a fixed layout the width the columns leave over is shared among all of them, the selection
  // and action columns too. When every data column states a width, the first one gives it up and
  // takes what is left, so those two stay as wide as asked.
  const firstColumnTakesTheRest =
    (selectable || actionColumn) && columns.length > 0 && columns.every((c) => c.width);
  // The table is never narrower than its columns need, so a narrow box scrolls it instead of
  // squeezing them: each column keeps its minimum, and the first one, when it takes the rest, keeps
  // its own width (what is left is nothing once the stated widths add up to more than the box).
  const tableMinimum = tableMinWidth(
    columns,
    [
      expandable && EXPAND_COLUMN_WIDTH,
      selectable && SELECT_COLUMN_WIDTH,
      actionColumn && (rowEditing ? EDIT_ACTION_COLUMN_WIDTH : ACTION_COLUMN_WIDTH),
    ].filter((w): w is string => Boolean(w)),
    firstColumnTakesTheRest ? 0 : undefined
  );

  const mobileSortable = columns.some((c) => c.sortable);

  // Rows on screen stay while a reload waits (dimmed, under a spinner); placeholders are for the
  // first load only. An error is not drawn over the rows of a load that is still going.
  const hasRows = sortedRows.length > 0;
  const showSkeleton = loading && !hasRows;
  const dimRows = loading && hasRows;
  const cardsVeilRoom = useCardsVeilRoom(rootRef, dimRows && mobileCards && !pageHeader);
  // The first load ends: the rows fade in where the placeholders were.
  const arrive = useAfterSkeleton(showSkeleton);

  const columnCount =
    columns.length + (expandable ? 1 : 0) + (selectable ? 1 : 0) + (actionColumn ? 1 : 0);

  const leadCount = (expandable ? 1 : 0) + (selectable ? 1 : 0);
  const cellPins: (ColumnPin | undefined)[] = [
    ...Array.from({ length: leadCount }, () => (hasStartPin ? ('start' as const) : undefined)),
    ...dataPins,
    ...(actionColumn ? [hasEndPin ? ('end' as const) : undefined] : []),
  ];
  const headRowRef = useRef<HTMLTableRowElement>(null);
  useHeaderClearance(scrollerRef, headRowRef, pageHeader);
  const cellWidths = usePinnedWidths(headRowRef, hasStartPin || hasEndPin, cellPins.length);
  const offsets = pinOffsets(cellWidths, cellPins);
  const edges = pinEdges(cellPins);
  // With the page's header each row is a table of its own: its cells carry the widths of the columns.
  const cellColumnWidths = pageHeader
    ? [
        ...(expandable ? [EXPAND_COLUMN_WIDTH] : []),
        ...(selectable ? [SELECT_COLUMN_WIDTH] : []),
        ...columns.map((c, i) =>
          i === 0 && firstColumnTakesTheRest ? undefined : cellWidth(c.width)
        ),
        ...(actionColumn ? [rowEditing ? EDIT_ACTION_COLUMN_WIDTH : ACTION_COLUMN_WIDTH] : []),
      ]
    : [];
  // The `sticky` classes and the offset of the cell at `index` (none for one that scrolls).
  const pinOf = (index: number, state?: 'idle' | 'selected' | 'open') => {
    const pinned = cellPins[index] !== undefined;
    const width = cellColumnWidths[index];
    return {
      style: width ? { ...pinStyle(offsets, index), width } : pinStyle(offsets, index),
      className: pinned
        ? pinnedCell({
            head: state === undefined,
            state,
            edgeSide: index === edges.start ? 'start' : index === edges.end ? 'end' : undefined,
            scrolled: index === edges.start ? scrollEdges.start : scrollEdges.end,
          })
        : undefined,
    };
  };

  // The rows the pager counts: all of them in memory, the host's total in `manual`.
  const totalRows = manual ? (rowCount ?? rows.length) : sortedRows.length;
  // "Show all" has no meaning when the host holds the rows.
  const showAllRows = (showAll || pagination === false) && !manual;
  useScrollToTopOnChange(
    scrollerRef,
    scrollToTopOnChange,
    { page, pageSize, showAll: showAllRows, sort, searchValue, filters },
    pageHeader ? rootRef : null
  );
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const showFooter = showPaginationFooter(
    pagination,
    totalPages,
    !!pageSizeOptions && pageSizeOptions.length > 0
  );
  const pageRows =
    manual || showAllRows
      ? sortedRows
      : sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  // Windowed (`virtualize`): the body draws a slice of `pageRows` between spacers.
  const showRows = !showSkeleton && !((error && !dimRows) || !hasRows);
  const windowed = virtualize && showRows;
  // The height of a row in px: the default text size's until a drawn row is measured, then what
  // it really is, which follows the text size.
  const [rowHeight, setRowHeight] = useState(VIRTUAL_ROW_HEIGHT[density ?? 'default']);
  const slice = useVirtualWindow({
    scrollerRef,
    count: pageRows.length,
    rowHeight,
    enabled: windowed,
  });
  // All the rows share one height, measured as the distance between two drawn rows in the middle
  // of the longest run of rows that follow each other: the divider is part of it, and the rows
  // next to a spacer or to the top of the table sit half a pixel off, so they are not measured. A
  // text size change resizes them. Observed again whenever other rows are the ones measured; with
  // no such run, the last measurement stands.
  useLayoutEffect(() => {
    const body = scrollerRef.current?.querySelector('tbody');
    if (!windowed || !body) return;
    const at = (tr: HTMLElement) => Number(tr.getAttribute('aria-rowindex'));
    let run: HTMLElement[] = [];
    let best: HTMLElement[] = [];
    for (const tr of body.querySelectorAll<HTMLElement>('tr[aria-rowindex]')) {
      run = run.length > 0 && at(run[run.length - 1]) + 1 === at(tr) ? [...run, tr] : [tr];
      if (run.length > best.length) best = run;
    }
    if (best.length < 4) return;
    const mid = Math.floor(best.length / 2);
    const [row, next] = [best[mid - 1], best[mid]];
    const measure = () => {
      const height = next.getBoundingClientRect().top - row.getBoundingClientRect().top;
      if (height > 0) setRowHeight((prev) => (Math.abs(prev - height) < 0.01 ? prev : height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [windowed, density, slice.start, slice.end]);
  // The row that holds the focus is drawn wherever the scroll is, or scrolling would drop it.
  const [focusedKey, setFocusedKey] = useState<string | number | null>(null);
  const pinnedIndex =
    windowed && focusedKey !== null ? pageRows.findIndex((r) => rowKey(r) === focusedKey) : -1;
  const virtualParts = windowed
    ? windowParts(slice, pageRows.length, rowHeight, pinnedIndex < 0 ? null : pinnedIndex)
    : null;
  // A windowed cell is a box of one fixed height, so every row is as tall as the others.
  const bodyPadding = windowed ? VIRTUAL_CELL_PADDING : BODY_CELL_PADDING;
  const cellBox = windowed ? { height: VIRTUAL_CELL_HEIGHT } : undefined;

  // Selection helpers — operate on the *currently visible* rows so "select all"
  // never touches rows hidden by the search/filter pipeline.
  const visibleKeys = useMemo(() => sortedRows.map(rowKey), [sortedRows, rowKey]);
  const visibleSelectedCount = useMemo(
    () => visibleKeys.filter((k) => selection.has(k)).length,
    [visibleKeys, selection]
  );
  const allVisibleSelected = visibleKeys.length > 0 && visibleSelectedCount === visibleKeys.length;
  const someVisibleSelected = visibleSelectedCount > 0 && visibleSelectedCount < visibleKeys.length;

  const toggleAllVisible = () => {
    const next = new Set(selection);
    if (allVisibleSelected) {
      visibleKeys.forEach((k) => next.delete(k));
    } else {
      visibleKeys.forEach((k) => next.add(k));
    }
    updateSelection(next);
  };

  const toggleRow = (key: string | number) => {
    const next = new Set(selection);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    updateSelection(next);
  };

  const clearSelection = () => updateSelection(new Set());

  const selectedRows = useMemo(
    () => rows.filter((r) => selection.has(rowKey(r))),
    [rows, rowKey, selection]
  );

  // A filter with no value left filters nothing: it has no chip.
  const activeFilters: ActiveFilter[] = Object.entries(filters)
    .filter(([, vals]) => vals.size > 0)
    .map(([key, vals]) => ({
      key,
      label: allColumns.find((c) => c.key === key)?.label?.toString() ?? key,
      value: Array.from(vals).join(', '),
    }));

  // The filters sheet of the cards: it closes by itself when the window grows to the table.
  const activeFilterCount = Object.values(filters).reduce((n, values) => n + values.size, 0);
  const filterableColumns = columns.filter((c) => c.filterable);
  const showFilters = mobileCards && filterableColumns.length > 0;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const tableShown = useMediaQuery(mobileCards ? '(min-width: 640px)' : null, false);
  // Rows that exist, hidden by what the user typed or picked: the empty state offers to undo it.
  // With `manual` the host holds the rows, so an active search or filter is taken as the cause.
  const narrowed = activeFilterCount > 0 || (searchEnabled && searchValue.trim() !== '');
  const emptyActionNode =
    narrowed && (manual || rows.length > 0) ? (
      <Button variant="secondary" size="sm" onClick={clearNarrowing}>
        {labels.clearFilters}
      </Button>
    ) : (
      emptyAction
    );

  const [savedViews, setSavedViews] = useControllableState<DataTableView[]>({
    value: viewsProp,
    defaultValue: () => defaultViews ?? [],
    onChange: onViewsChange,
    name: 'DataTable.views',
  });
  const [activeViewId, setActiveViewId] = useControllableState<string | null>({
    value: activeViewProp,
    defaultValue: defaultActiveView,
    onChange: onActiveViewChange,
    name: 'DataTable.activeView',
  });
  const currentState: ViewState = {
    search: searchValue,
    filters: filtersToRecord(filters),
    sort,
    columnVisibility: shown,
    pageSize: showAll && !manual ? 'all' : pageSize,
    density: density ?? 'default',
  };
  const applyView = (view: DataTableView) => {
    // Each part through its own setter, then one trip back to the first page.
    setSearchState(view.search);
    setFilters(recordToFilters(view.filters));
    setSortState(view.sort);
    setColumnVisibility(view.columnVisibility);
    // A server holds the rows: "Show all" is not a thing the table can do there.
    const all = view.pageSize === 'all';
    if (!manual && all !== showAll) setShowAll(all);
    if (view.pageSize !== 'all') setPageSizeState(view.pageSize);
    setDensity(view.density);
    goToFirstPage();
    setActiveViewId(view.id);
  };
  const saveView = (name: string) => {
    const view: DataTableView = { id: newViewId(savedViews), name, ...currentState };
    setSavedViews([...savedViews, view]);
    setActiveViewId(view.id);
  };
  const renameActiveView = (name: string) =>
    setSavedViews(savedViews.map((v) => (v.id === activeViewId ? { ...v, name } : v)));
  const deleteActiveView = () => {
    setSavedViews(savedViews.filter((v) => v.id !== activeViewId));
    setActiveViewId(null);
  };

  // The toolbar's Export follows the selection: the selected rows when there are any, else the
  // filtered ones. A selected row the filters hide is still exported, in the table's sort order.
  const exportCount = selectable ? selectedRows.length : 0;
  const exportLabel = labels.export(exportCount);
  const handleExport = () => {
    if (onExport) {
      onExport({
        search: searchEnabled ? searchValue : '',
        filters: filtersToRecord(filters),
        sort,
        columns: columns.map((c) => c.key),
        ...(exportCount > 0 && { selection: selectedRows.map(rowKey) }),
      });
      return;
    }
    const exported =
      exportCount === 0
        ? sortedRows
        : manual
          ? selectedRows
          : sortRows(selectedRows, columns, sortKey, sortDir);
    downloadCsv(toCsv(exported, columns), exportFileName);
  };
  // `className` is for the bar of a selection, where the buttons lose their text before the row
  // wraps (see `COMPACT_TOOLBAR`).
  const toolbarControls = (className?: string) =>
    hasToolbarControls ? (
      <div className={clsx('flex shrink-0 items-center gap-2', className)}>
        {viewsEnabled && (
          <DataTableViews
            views={savedViews}
            activeId={activeViewId}
            current={currentState}
            columns={allColumns}
            onApply={applyView}
            onSave={saveView}
            onRename={renameActiveView}
            onDelete={deleteActiveView}
            labels={labels}
          />
        )}
        {exportable && (
          <button
            type="button"
            aria-label={exportLabel}
            onClick={handleExport}
            className={TOOLBAR_BUTTON}
          >
            <Download aria-hidden className="h-4 w-4" />
            <span data-toolbar-label className="max-sm:hidden">
              {exportLabel}
            </span>
          </button>
        )}
        {columnsMenuNode}
      </div>
    ) : null;

  // The search field. `className` sets how it sits in its row.
  const searchField = (className: string) => (
    <div className={clsx('h-ctrl-36 relative', className)}>
      <Search
        aria-hidden
        className="inset-s-3 pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
      />
      <input
        type="search"
        // What is typed reads in its own direction.
        dir="auto"
        value={searchValue}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.search}
        // Chromium and Safari add a cross of their own to a search field: the button below is ours.
        className="focus:field-focus h-full w-full rounded-lg border border-gray-200 bg-white ps-9 pe-9 text-sm transition-colors placeholder:text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {searchValue && (
        <button
          type="button"
          onClick={() => setSearch('')}
          aria-label={labels.clearSearch}
          className="focus-visible:focus-indicator inset-e-2 absolute top-1/2 -translate-y-1/2 rounded-sm p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  // The tinted toolbar with the count and the bulk actions, while a row is ticked.
  const selectionBar = selectable && selection.size > 0;
  // The body of the page's header is what scrolls sideways: only its rows are out of reach while
  // they reload, or the reader who scrolls it would lose their place.
  const inertRow = (pageHeader && dimRows) || undefined;
  const footer = hasRows && (loading || !error) && showFooter;
  usePageHeader({
    enabled: pageHeader,
    rootRef,
    barRef: toolbarRef,
    barOpen: selectionBar,
    hasFooter: footer,
  });

  const renderRow = (row: T, index: number) => {
    const key = rowKey(row);
    const isSelected = selection.has(key);
    const href = rowHref?.(row);
    // A link is the focusable thing of its row; without one, the row itself is.
    const focusableRow = onRowClick && !href;
    const isOpen = expandable && expanded.has(key);
    const detailId = detailRowId(tableId, key);
    const state = edit.state;
    const editedHere = state?.key === key ? state : null;
    const rowInEdit = rowEditing && editedHere?.kind === 'row' ? editedHere : null;
    // The row an editor is open in, or a detail is open under, is lifted like a hovered one.
    const cellState = isSelected ? 'selected' : isOpen || rowInEdit ? 'open' : 'idle';
    const rowErrorId = detailId.replace('-detail-', '-edit-error-');
    const firstEditable = rowInEdit ? columns.find((c) => c.edit)?.key : undefined;
    return (
      <Fragment key={key}>
        <tr
          // The handle a host finds the row of a key by (to focus it, to scroll to it).
          data-row-key={key}
          role={roles.row}
          inert={inertRow}
          // The header is row 1; a windowed table says where each drawn row sits in the whole list.
          aria-rowindex={windowed ? index + 2 : undefined}
          aria-busy={rowInEdit?.saving || undefined}
          onFocus={windowed ? () => setFocusedKey(key) : undefined}
          onBlur={
            windowed
              ? (e) => {
                  // Focus that moved inside the row (or into a menu portaled out of it) stays.
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setFocusedKey((prev) => (prev === key ? null : prev));
                  }
                }
              : undefined
          }
          tabIndex={focusableRow ? 0 : undefined}
          onClick={
            onRowClick || (href && linkColumnPinned)
              ? (e) => {
                  if (!isRowClick(e)) return;
                  // The link covers its own column only: follow it from the rest of
                  // the row. Its click comes back here, and calls onRowClick.
                  const link = e.currentTarget.querySelector<HTMLAnchorElement>('[data-row-link]');
                  if (link && linkColumnPinned && !link.contains(e.target as Node)) {
                    link.click();
                    return;
                  }
                  onRowClick?.(row);
                }
              : undefined
          }
          onKeyDown={
            focusableRow
              ? (e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key !== 'Enter' && e.key !== ' ') return;
                  e.preventDefault();
                  onRowClick(row);
                }
              : undefined
          }
          className={clsx(
            'hover:bg-gray-50 dark:hover:bg-white/5 print:break-inside-avoid',
            isSelected
              ? 'bg-brand-50/40 dark:bg-brand-500/5'
              : (isOpen || rowInEdit) && 'bg-gray-50 dark:bg-white/[0.03]',
            // The detail or error row below is part of it: no divider between the two.
            (isOpen || rowInEdit?.error) && 'border-b-0',
            // ... and while the detail still folds back, after the row has closed.
            'has-[+[data-detail-row]]:border-b-0',
            (onRowClick || href) && 'cursor-pointer',
            'group/row',
            focusableRow && 'focus-visible:focus-indicator focus-visible:ring-inset',
            href &&
              'has-[[data-row-link]:focus-visible]:focus-indicator relative has-[[data-row-link]:focus-visible]:ring-inset',
            rowIntentClass(rowIntent?.(row))
          )}
        >
          {expandable && (
            <td
              role={roles.cell}
              style={pinOf(0, cellState).style}
              className={clsx(
                'px-2 print:hidden',
                bodyPadding,
                href && 'relative z-[1]',
                pinOf(0, cellState).className
              )}
            >
              <Button
                variant="ghost"
                size="sm"
                shape="square"
                icon={RowChevron}
                aria-expanded={isOpen}
                // Only while the detail row exists: an id that is not there names nothing.
                aria-controls={isOpen ? detailId : undefined}
                aria-label={isOpen ? labels.hideDetails(key) : labels.showDetails(key)}
                onClick={() => updateExpanded(toggleKey(expanded, key))}
                className="-my-1.5"
              />
            </td>
          )}
          {selectable && (
            <td
              role={roles.cell}
              style={pinOf(expandable ? 1 : 0, cellState).style}
              className={clsx(
                'px-4 print:hidden',
                bodyPadding,
                // The cell box is in em of this size, as in the data cells.
                windowed && 'text-sm',
                href && 'relative z-[1]',
                pinOf(expandable ? 1 : 0, cellState).className
              )}
            >
              {/* A flex box centres the checkbox; inline, it sat on the
              text baseline and moved with the font metrics. */}
              <div className="flex items-center" style={cellBox}>
                <Checkbox
                  aria-label={labels.selectRow(key)}
                  checked={isSelected}
                  onChange={() => toggleRow(key)}
                />
              </div>
            </td>
          )}
          {columns.map((col, i) => {
            const editable = Boolean(col.edit) && (rowEditing || cellEditing);
            const cellInEdit =
              cellEditing && editedHere?.kind === 'cell' && editedHere.column === col.key
                ? editedHere
                : null;
            const savingHere = Boolean(cellInEdit?.saving);
            const content = col.render(row);
            const cell =
              rowInEdit && editable ? (
                <CellEditorBox
                  col={col}
                  row={row}
                  rowKey={key}
                  mode="row"
                  labels={labels}
                  draft={rowInEdit.drafts[col.key] ?? ''}
                  setDraft={(v) => edit.setDraft(col.key, v)}
                  commit={() => edit.saveRow(row)}
                  cancel={edit.cancel}
                  saving={rowInEdit.saving}
                  error={rowInEdit.error}
                  errorId={rowInEdit.error ? rowErrorId : undefined}
                  focusField={col.key === firstEditable}
                />
              ) : cellInEdit && !savingHere && editable ? (
                <CellEditorBox
                  col={col}
                  row={row}
                  rowKey={key}
                  mode={editTrigger === 'button' ? 'button' : 'cell'}
                  labels={labels}
                  draft={cellInEdit.draft}
                  setDraft={(v) => edit.setDraft(col.key, v)}
                  commit={(refocus) => edit.commitCell(row, refocus)}
                  cancel={edit.cancel}
                  saving={false}
                  error={cellInEdit.error}
                  focusField={cellInEdit.focusField}
                />
              ) : cellEditing && editable ? (
                <CellTrigger
                  col={col}
                  row={row}
                  rowKey={key}
                  mode={editTrigger === 'button' ? 'button' : 'cell'}
                  labels={labels}
                  saving={savingHere}
                  locked={Boolean(state?.saving)}
                  open={() => edit.openCell(key, col.key, col.edit!.initialValue(row))}
                  register={edit.registerTrigger(triggerId(key, col.key))}
                />
              ) : href && i === 0 ? (
                <AppLink href={href} data-row-link className={ROW_LINK}>
                  {content}
                </AppLink>
              ) : (
                content
              );
            return (
              <td
                key={col.key}
                role={roles.cell}
                aria-busy={savingHere || undefined}
                style={pinOf(leadCount + i, cellState).style}
                className={clsx(
                  'px-4',
                  bodyPadding,
                  'text-sm',
                  ALIGN_CELL[col.align ?? 'start'],
                  href && i > 0 && RAISE_CONTROLS,
                  pinOf(leadCount + i, cellState).className
                )}
              >
                {windowed ? (
                  <div
                    className={clsx(
                      'flex items-center overflow-hidden',
                      col.align === 'end' && 'justify-end',
                      col.align === 'center' && 'justify-center'
                    )}
                    style={cellBox}
                  >
                    {cell}
                  </div>
                ) : (
                  cell
                )}
              </td>
            );
          })}
          {actionColumn && (
            <td
              role={roles.cell}
              style={pinOf(leadCount + columns.length, cellState).style}
              className={clsx(
                'px-4 print:hidden',
                bodyPadding,
                windowed && 'text-sm',
                href && 'relative z-[1]',
                pinOf(leadCount + columns.length, cellState).className
              )}
            >
              <div className="flex items-center justify-end" style={cellBox}>
                {rowEditing ? (
                  <RowEditActions
                    rowKey={key}
                    editing={Boolean(rowInEdit)}
                    saving={Boolean(rowInEdit?.saving)}
                    locked={Boolean(state?.saving)}
                    open={() => edit.openRow(key, rowInitials(columns, row))}
                    save={() => edit.saveRow(row)}
                    cancel={edit.cancel}
                    registerEdit={edit.registerTrigger(edit.rowButtonId(key))}
                    registerSave={edit.registerTrigger(edit.rowSaveId(key))}
                    labels={labels}
                  >
                    {renderRowAction?.(row)}
                  </RowEditActions>
                ) : (
                  renderRowAction?.(row)
                )}
              </div>
            </td>
          )}
        </tr>
        {rowInEdit?.error && (
          <RowEditError
            id={rowErrorId}
            message={rowInEdit.error}
            colSpan={columnCount}
            roles={roles}
            inert={inertRow}
          />
        )}
        {expandable && renderExpandedRow && (
          <DetailRow
            id={detailId}
            open={isOpen}
            colSpan={columnCount}
            roles={roles}
            inert={inertRow}
            render={() => renderExpandedRow(row)}
          />
        )}
      </Fragment>
    );
  };

  return (
    <div
      {...dataAttributes}
      ref={rootRef}
      data-density={density}
      style={
        pageHeader
          ? ({
              '--cosmos-table-top': Number.isFinite(Number(stickyOffset))
                ? `${stickyOffset}px`
                : stickyOffset,
            } as CSSProperties)
          : undefined
      }
      className={clsx(
        'flex flex-col',
        // `clip` cuts the corners as `hidden` does, and lets the header stick to the page. The
        // table is as high as its rows, whatever `className` or the parent says.
        pageHeader
          ? 'isolate h-auto! max-h-none! min-h-auto! shrink-0! scroll-mt-(--cosmos-table-top) overflow-clip pb-(--cosmos-table-foot) print:pb-0'
          : 'overflow-hidden',
        cardsVeilRoom && CARDS_VEIL_ROOM,
        card
          ? 'rounded-2xl border border-gray-200 bg-[var(--color-bg-panel)] dark:border-gray-800'
          : undefined,
        // On paper every row prints: no height to scroll in, nothing clipped, so that the header
        // repeats on each page.
        'print:h-auto print:max-h-none print:overflow-visible',
        className
      )}
    >
      {filterTabs && (
        <div className="print:hidden">
          <DataTableFilterTabsStrip
            tabs={filterTabs}
            selected={filters[filterTabs.columnKey]}
            onSelect={selectFilterTab}
            labels={labels}
          />
        </div>
      )}

      {/* Top toolbar: the search and the controls. While rows are selected a tinted row with the
          selection's count and actions on the start side takes its place: it fades in with the
          first row ticked, and out over the toolbar when the last one is cleared. */}
      <div
        ref={toolbarRef}
        className={
          pageHeader && selectionBar
            ? 'sticky top-(--cosmos-table-top) z-30 bg-[var(--color-bg-panel)] print:static'
            : 'relative'
        }
      >
        <DataTableSelectionBar open={selectionBar}>
          {selectionBar ? (
            <div className="bg-brand-50 dark:bg-brand-500/10 @container border-b border-gray-100 dark:border-gray-800 print:hidden">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-[var(--cosmos-table-inset,1rem)] py-2">
                <div
                  className={clsx(
                    // The actions go to the next line when the count leaves them too little room.
                    'flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2',
                    mobileCards && 'max-sm:flex-1'
                  )}
                >
                  <span className="text-brand-700 dark:text-brand-300 text-sm font-medium whitespace-nowrap">
                    <bdi>{labels.selected(selection.size)}</bdi>
                  </span>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="focus-visible:focus-indicator rounded-sm text-xs text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    {labels.clearSelection}
                  </button>
                  {(bulkActionItems || bulkActions) && (
                    <div className="flex min-w-0 flex-auto flex-wrap items-center gap-2 ps-1">
                      {bulkActionItems && (
                        <DataTableBulkActions
                          items={bulkActionItems}
                          selectedRows={selectedRows}
                          phoneIcons={mobileCards}
                          labels={labels}
                        />
                      )}
                      {bulkActions?.(selectedRows, selectedRows.length - visibleSelectedCount)}
                    </div>
                  )}
                </div>
                {(searchEnabled || hasToolbarControls) && (
                  <div
                    className={clsx(
                      'ms-auto flex min-w-0 items-center gap-2 @max-[639px]:w-full',
                      !searchEnabled && mobileCards && 'max-sm:hidden'
                    )}
                  >
                    {searchEnabled &&
                      searchField(
                        'min-w-0 flex-1 @min-[640px]:w-44 @min-[640px]:flex-none @min-[1360px]:w-70'
                      )}
                    {mobileCards ? (
                      <div className="max-sm:hidden">{toolbarControls(COMPACT_TOOLBAR)}</div>
                    ) : (
                      toolbarControls(COMPACT_TOOLBAR)
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </DataTableSelectionBar>
        {selectionBar ? null : searchEnabled ? (
          <div
            className={clsx(
              'border-b border-gray-100 px-[var(--cosmos-table-inset,1rem)] py-2 dark:border-gray-800 print:hidden',
              hasToolbarControls && 'flex items-center gap-2'
            )}
          >
            {searchField(hasToolbarControls ? 'min-w-0 flex-1' : '')}
            {mobileCards ? (
              <div className="max-sm:hidden">{toolbarControls()}</div>
            ) : (
              toolbarControls()
            )}
          </div>
        ) : hasToolbarControls ? (
          <div
            className={clsx(
              'flex justify-end border-b border-gray-100 px-[var(--cosmos-table-inset,1rem)] py-2 dark:border-gray-800 print:hidden',
              mobileCards && 'max-sm:hidden'
            )}
          >
            {toolbarControls()}
          </div>
        ) : null}
      </div>

      {mobileCards && (mobileSortable || hasToolbarControls || showFilters) && (
        <div className="flex items-center gap-2 border-b border-gray-100 px-[var(--cosmos-table-inset,1rem)] py-2 sm:hidden dark:border-gray-800 print:hidden">
          {showFilters && (
            <DataTableFiltersButton
              count={activeFilterCount}
              open={filtersOpen && !tableShown}
              onClick={() => setFiltersOpen(true)}
              labels={labels}
            />
          )}
          {mobileSortable && (
            <DataTableMobileSort
              columns={columns}
              sortKey={sortKey}
              sortDir={sortDir}
              onSortChange={(key, direction) => setSort(key === null ? null : { key, direction })}
              labels={labels}
            />
          )}
          {toolbarControls()}
        </div>
      )}

      <ActiveFiltersBar
        filters={activeFilters}
        onClearOne={clearFilter}
        onClearAll={clearAllFilters}
      />

      {mobileCards && (
        <DataTableMobileCards
          rows={pageRows}
          columns={columns}
          rowKey={rowKey}
          selectable={selectable}
          isSelected={(key) => selection.has(key)}
          onToggleRow={toggleRow}
          selectAll={
            cardsSelectAll && selectable ? (
              <Checkbox
                label={labels.selectAll}
                checked={allVisibleSelected}
                indeterminate={someVisibleSelected}
                onChange={toggleAllVisible}
              />
            ) : undefined
          }
          renderRowAction={renderRowAction}
          renderExpandedRow={expandable ? renderExpandedRow : undefined}
          isExpanded={(key) => expanded.has(key)}
          onToggleExpanded={(key) => updateExpanded(toggleKey(expanded, key))}
          idBase={tableId}
          onRowClick={onRowClick}
          rowHref={rowHref}
          rowIntent={rowIntent}
          loading={showSkeleton}
          dimmed={dimRows}
          loadingRows={loadingRows}
          error={error}
          onRetry={onRetry}
          emptyTitle={emptyHeading}
          emptyDescription={emptyDescription}
          emptyAction={emptyActionNode}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          labels={labels}
          className={pageHeader ? PAGE_CARDS : undefined}
        />
      )}

      {/* The wrapper holds the spinner over the scrolling area, which would carry it away. */}
      <div
        className={clsx('relative flex min-h-0 flex-1 flex-col', mobileCards && 'max-sm:hidden')}
      >
        <div
          ref={scrollerRef}
          // Focusable only while it scrolls: a scroll container with no control inside is out of
          // reach of the keyboard, and one that fits would add a tab stop that does nothing.
          tabIndex={scrolls && !pageHeader ? 0 : undefined}
          role={region ? 'region' : undefined}
          aria-label={region ? ariaLabel : undefined}
          aria-labelledby={region ? ariaLabelledBy : undefined}
          style={pageHeader ? undefined : fade}
          className={clsx(
            !pageHeader &&
              'focus-visible:focus-indicator min-h-0 flex-1 overflow-y-auto focus-visible:ring-inset',
            HEADER_CLEARANCE,
            // The edge fade is set inline; `!` lets paper drop it.
            'print:overflow-visible print:mask-none!',
            // The wrapper hides too; the scroller keeps its own, which the cards' stories read.
            mobileCards && 'max-sm:hidden'
          )}
        >
          {loading && (
            <span role="status" className="sr-only">
              {labels.loading}
            </span>
          )}
          <table
            role={roles.table}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-busy={loading || undefined}
            aria-rowcount={windowed ? pageRows.length + 1 : undefined}
            style={
              pageHeader
                ? ({ '--cosmos-table-min': tableMinimum ?? 'auto' } as CSSProperties)
                : tableMinimum
                  ? { minWidth: tableMinimum }
                  : undefined
            }
            className={clsx('w-full table-fixed', pageHeader && PAGE_TABLE)}
          >
            <colgroup>
              {expandable && (
                <col style={{ width: EXPAND_COLUMN_WIDTH }} className="print:hidden" />
              )}
              {selectable && (
                <col style={{ width: SELECT_COLUMN_WIDTH }} className="print:hidden" />
              )}
              {columns.map((c, i) => (
                <col
                  key={c.key}
                  style={
                    c.width && !(i === 0 && firstColumnTakesTheRest)
                      ? { width: c.width }
                      : undefined
                  }
                />
              ))}
              {actionColumn && (
                <col
                  style={{ width: rowEditing ? EDIT_ACTION_COLUMN_WIDTH : ACTION_COLUMN_WIDTH }}
                  className="print:hidden"
                />
              )}
            </colgroup>
            <thead
              ref={headRef}
              role={roles.rowgroup}
              // It scrolls with the body, which is the stop of the keyboard: no second one here.
              tabIndex={pageHeader && scrolls ? -1 : undefined}
              // It fades as the rows do. Those that pass under it do not show there: see `PAGE_TABLE`.
              style={pageHeader ? fade : undefined}
              className={clsx('z-10', pageHeader ? PAGE_HEAD : 'sticky top-0 print:static')}
            >
              <tr
                ref={headRowRef}
                role={roles.row}
                aria-rowindex={windowed ? 1 : undefined}
                className="border-b border-gray-100 dark:border-gray-800"
              >
                {expandable && (
                  <th
                    role={roles.columnheader}
                    style={pinOf(0).style}
                    className={clsx(
                      HEADER_CELL,
                      HEADER_CELL_PADDING,
                      'text-start print:hidden',
                      pinOf(0).className
                    )}
                  >
                    <span className="sr-only">{labels.detailsHeader}</span>
                  </th>
                )}
                {selectable && (
                  <th
                    role={roles.columnheader}
                    style={pinOf(expandable ? 1 : 0).style}
                    className={clsx(
                      HEADER_CELL,
                      HEADER_CELL_PADDING,
                      'text-start print:hidden',
                      pinOf(expandable ? 1 : 0).className
                    )}
                  >
                    <div className="flex items-center">
                      <Checkbox
                        aria-label={labels.selectAll}
                        checked={allVisibleSelected}
                        indeterminate={someVisibleSelected}
                        onChange={toggleAllVisible}
                      />
                    </div>
                  </th>
                )}
                {columns.map((col, i) => (
                  <ColumnHeader
                    key={col.key}
                    role={roles.columnheader}
                    style={pinOf(leadCount + i).style}
                    className={pinOf(leadCount + i).className}
                    label={col.label}
                    align={col.align}
                    sortable={col.sortable}
                    filterable={col.filterable}
                    sortDir={sortKey === col.key ? sortDir : null}
                    onSortToggle={() => handleSortToggle(col.key)}
                    filterValues={filterValues[col.key]}
                    filterSelected={filters[col.key]}
                    onFilterToggle={(v) => handleFilterToggle(col.key, v)}
                    onFilterClear={() => clearFilter(col.key)}
                  />
                ))}
                {actionColumn && (
                  <th
                    role={roles.columnheader}
                    style={pinOf(leadCount + columns.length).style}
                    className={clsx(
                      HEADER_CELL,
                      HEADER_CELL_PADDING,
                      'text-end print:hidden',
                      pinOf(leadCount + columns.length).className
                    )}
                  >
                    {labels.actionHeader}
                  </th>
                )}
              </tr>
            </thead>
            <tbody
              ref={bodyRef}
              role={roles.rowgroup}
              // The table's name, for the stop the body is while it scrolls sideways.
              tabIndex={pageHeader && scrolls ? 0 : undefined}
              aria-label={pageHeader && scrolls ? ariaLabel : undefined}
              aria-labelledby={pageHeader && scrolls ? ariaLabelledBy : undefined}
              style={pageHeader ? fade : undefined}
              inert={(dimRows && !pageHeader) || undefined}
              onAnimationEnd={arrive.onAnimationEnd}
              className={clsx(
                'divide-y divide-gray-100 dark:divide-gray-800',
                pageHeader && PAGE_BODY,
                dimRows ? DIMMED : UNDIMMED,
                arrive.className
              )}
            >
              {showSkeleton ? (
                Array.from({ length: loadingRows }, (_, i) => (
                  <tr key={i} role={roles.row}>
                    {expandable && (
                      <td
                        role={roles.cell}
                        style={pinOf(0, 'idle').style}
                        className={clsx(
                          'px-2 print:hidden',
                          BODY_CELL_PADDING,
                          pinOf(0, 'idle').className
                        )}
                      />
                    )}
                    {selectable && (
                      <td
                        role={roles.cell}
                        style={pinOf(expandable ? 1 : 0, 'idle').style}
                        className={clsx(
                          'px-4 print:hidden',
                          BODY_CELL_PADDING,
                          pinOf(expandable ? 1 : 0, 'idle').className
                        )}
                      />
                    )}
                    {columns.map((col, c) => (
                      <td
                        key={col.key}
                        role={roles.cell}
                        style={pinOf(leadCount + c, 'idle').style}
                        className={clsx(
                          'px-4',
                          BODY_CELL_PADDING,
                          // The cell's own line height, so a row is as tall loading as loaded.
                          'text-sm',
                          ALIGN_CELL[col.align ?? 'start'],
                          pinOf(leadCount + c, 'idle').className
                        )}
                      >
                        <div
                          className={clsx(
                            'flex h-5 items-center',
                            col.align === 'end' && 'justify-end',
                            col.align === 'center' && 'justify-center'
                          )}
                        >
                          <Sk h="h-3" w={SKELETON_WIDTHS[(i + c) % SKELETON_WIDTHS.length]} />
                        </div>
                      </td>
                    ))}
                    {actionColumn && (
                      <td
                        role={roles.cell}
                        style={pinOf(leadCount + columns.length, 'idle').style}
                        className={clsx(
                          'px-4 print:hidden',
                          BODY_CELL_PADDING,
                          pinOf(leadCount + columns.length, 'idle').className
                        )}
                      >
                        <div className="flex h-5 items-center justify-end">
                          <Sk h="h-5" w="w-12" round="rounded-lg" />
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : !showRows ? (
                <tr role={roles.row}>
                  <td role={roles.cell} colSpan={columnCount} className="px-4">
                    <TableMessage>
                      {error ? (
                        <ErrorState message={error} onRetry={onRetry} />
                      ) : (
                        <EmptyState
                          title={emptyHeading}
                          description={emptyDescription}
                          action={emptyActionNode}
                        />
                      )}
                    </TableMessage>
                  </td>
                </tr>
              ) : virtualParts ? (
                virtualParts.map((part, n) =>
                  part.kind === 'spacer' ? (
                    <tr key={`__spacer-${n}`} aria-hidden className="border-b-0">
                      <td colSpan={columnCount} className="p-0" style={{ height: part.height }} />
                    </tr>
                  ) : (
                    renderRow(pageRows[part.index], part.index)
                  )
                )
              ) : (
                pageRows.map(renderRow)
              )}
            </tbody>
          </table>
        </div>
        {dimRows && <LoadingVeil sticky={pageHeader} />}
      </div>

      {footer && (
        <Pagination
          page={safePage}
          totalPages={totalPages}
          aria-label={ariaLabel ? labels.pagination(ariaLabel) : undefined}
          showInfo
          total={totalRows}
          pageSize={pageSize}
          onPageChange={setPage}
          showAll={showAllRows}
          onShowAllChange={manual ? undefined : setShowAll}
          controls={
            pageSizeOptions && pageSizeOptions.length > 0 ? (
              <PageSizeSelect
                value={pageSize}
                options={pageSizeOptions}
                onChange={setPageSize}
                labels={labels}
              />
            ) : undefined
          }
          className={clsx(
            'shrink-0 border-t border-gray-100 px-[var(--cosmos-table-inset,1rem)] py-3 dark:border-gray-800 print:hidden',
            // Into the padding of the root: see `usePageHeader`.
            pageHeader && '-mb-(--cosmos-table-foot)'
          )}
        />
      )}

      {showFilters && (
        <DataTableFiltersSheet
          open={filtersOpen && !tableShown}
          onClose={() => setFiltersOpen(false)}
          columns={filterableColumns}
          values={filterValues}
          filters={filters}
          onToggle={handleFilterToggle}
          onClearAll={clearAllFilters}
          rowCount={totalRows}
          count={activeFilterCount}
          labels={labels}
        />
      )}
    </div>
  );
};
