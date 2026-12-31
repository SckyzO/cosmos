import { clsx } from 'clsx';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { buildRange } from './pageRange';
import { usePagerFit } from './usePagerFit';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { PAGINATION_LABELS, type PaginationLabels } from './labels';

export type PaginationVariant = 'text' | 'compact';
export type PaginationSize = 'sm' | 'md';
export type PaginationPrevNextLabel = 'icon' | 'text';

export type PaginationProps = {
  /** 1-indexed current page, when controlled. */
  page?: number;
  /** 1-indexed first page, when uncontrolled. Default `1`. */
  defaultPage?: number;
  /** How many pages there are. Anything under 1 counts as one page. */
  totalPages: number;
  /** Called with the page to go to. */
  onPageChange?: (page: number) => void;
  /** Render "Showing X to Y of Z". Requires `pageSize` + `total`. */
  showInfo?: boolean;
  /** Rows per page, for the text of `showInfo` only: it does not change `totalPages`. */
  pageSize?: number;
  /** How many results there are over all the pages, for the text of `showInfo`. */
  total?: number;
  /**
   * `text` (default) shows numbered buttons, or "Page X / Y" below `sm` and where they do not fit.
   * `compact` shows chevrons + "Page X of Y".
   */
  variant?: PaginationVariant;
  /** The height of the buttons: `sm` or `md`. */
  size?: PaginationSize;
  /**
   * How Previous and Next read. `icon` (default) is a chevron alone; `text` adds the word beside the
   * chevron ("‹ Previous", "Next ›"), for a long list or readers who don't take a chevron for a
   * direction. The accessible names stay "Previous page" and "Next page", and the words stay in the
   * short form. The buttons of `showEdges` keep their icon.
   */
  prevNextLabel?: PaginationPrevNextLabel;
  /**
   * Add "First page" and "Last page" buttons around Previous and Next, for long lists. They stay
   * in the short form, as Previous and Next do. Default `false`.
   */
  showEdges?: boolean;
  /**
   * Show every result on one page instead of paginating: the page buttons go away and the info
   * reads "Showing all N results". Controlled only; pair it with `onShowAllChange`, which also
   * adds the "Show all" / "Show paginated" button.
   */
  showAll?: boolean;
  /** Called with the mode to switch to. */
  onShowAllChange?: (showAll: boolean) => void;
  /**
   * A control that belongs with the paging ones (a rows-per-page select), shown before "Show all"
   * and the page buttons. The group wraps when the row is too narrow for all of them.
   */
  controls?: ReactNode;
  /** Names the landmark. Default `labels.landmark`, `Pagination`; two pagers on one page need distinct names. */
  'aria-label'?: string;
  /** The texts it writes, over `LabelsProvider`'s `pagination` and the English defaults. */
  labels?: Partial<PaginationLabels>;
  /** Classes added to the landmark. */
  className?: string;
};

const SIZE_BTN: Record<PaginationSize, string> = {
  sm: 'h-ctrl-32 min-w-ctrl-32 px-2 text-xs',
  md: 'h-ctrl-36 min-w-ctrl-36 px-2.5 text-sm',
};

export const Pagination = ({
  page: pageProp,
  defaultPage = 1,
  totalPages,
  onPageChange,
  showInfo = false,
  pageSize,
  total,
  variant = 'text',
  size = 'sm',
  prevNextLabel = 'icon',
  showEdges = false,
  showAll = false,
  onShowAllChange,
  controls,
  'aria-label': ariaLabel,
  labels: ownLabels,
  className,
}: PaginationProps) => {
  const labels = useLabels('pagination', PAGINATION_LABELS, ownLabels);
  const [page, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
    name: 'Pagination.page',
  });
  const safePage = Math.max(1, Math.min(page, Math.max(1, totalPages)));
  const goTo = (p: number) => {
    if (p < 1 || p > totalPages || p === safePage) return;
    setPage(p);
  };
  const isFirst = safePage <= 1;
  const isLast = safePage >= totalPages;
  // Colors live in two exclusive sets: a page button takes `idleClass` or `activeClass`, never both,
  // since Tailwind's CSS order (not clsx's) decides which of two `bg-*` classes wins.
  const btnClass =
    'items-center justify-center rounded-md border transition-colors focus-visible:focus-indicator disabled:cursor-not-allowed disabled:opacity-40';
  const idleClass =
    'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700';
  const activeClass =
    'border-brand-500 bg-brand-500 text-white hover:bg-brand-600 dark:hover:bg-brand-400';
  const withText = prevNextLabel === 'text';
  const stepClass = clsx(btnClass, idleClass, 'inline-flex', withText && 'gap-1', SIZE_BTN[size]);

  const strong = 'font-medium text-gray-700 dark:text-gray-200';
  let infoNode: ReactNode = null;
  if (showInfo && total !== undefined) {
    if (showAll) {
      infoNode = labels.showingAll(<span className={strong}>{total}</span>);
    } else if (pageSize !== undefined) {
      infoNode = labels.showing(
        <span className={strong}>{Math.min(total, (safePage - 1) * pageSize + 1)}</span>,
        <span className={strong}>{Math.min(safePage * pageSize, total)}</span>,
        <span className={strong}>{total}</span>
      );
    }
  }

  const navRef = useRef<HTMLElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const { stacked, short } = usePagerFit(navRef, pagesRef, infoNode !== null);
  // The page button that has the focus goes away with the numbers: hand the focus to a step.
  useLayoutEffect(() => {
    const focused = document.activeElement;
    if (!short || !focused || !pagesRef.current?.contains(focused)) return;
    if (focused.getClientRects().length > 0) return;
    const steps = pagesRef.current.querySelectorAll<HTMLElement>('[data-step]:enabled');
    steps[steps.length - 1]?.focus({ preventScroll: true });
  }, [short]);

  return (
    // Below `sm`, and in a box too narrow for the whole line, the info takes its own row. The
    // numbered buttons shrink to "Previous · Page 2 / 9 · Next" where their own row does not fit.
    <nav
      ref={navRef}
      data-stacked={stacked || undefined}
      data-short={short || undefined}
      aria-label={ariaLabel ?? labels.landmark}
      className={clsx(
        'group/pager flex items-center gap-3 data-measuring:*:w-max data-measuring:*:max-w-none data-measuring:*:shrink-0',
        infoNode
          ? // Stacked, the attribute's variant outweighs `sm:flex-row`, whatever their order.
            'flex-col sm:flex-row sm:justify-between sm:data-stacked:flex-col sm:data-stacked:justify-start'
          : onShowAllChange
            ? 'justify-between'
            : 'justify-center',
        className
      )}
    >
      {infoNode && (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          <bdi>{infoNode}</bdi>
        </span>
      )}
      <div className="flex max-w-full flex-wrap items-center justify-center gap-3">
        {controls}
        {onShowAllChange && (
          <button
            type="button"
            onClick={() => onShowAllChange(!showAll)}
            className="focus-visible:focus-indicator rounded-sm text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            {showAll ? labels.showPaginated : labels.showAll}
          </button>
        )}
        {!showAll && (
          <div ref={pagesRef} className="flex flex-wrap items-center justify-center gap-1">
            {showEdges && (
              <button
                type="button"
                aria-label={labels.first}
                disabled={isFirst}
                onClick={() => goTo(1)}
                className={clsx(btnClass, idleClass, 'inline-flex', SIZE_BTN[size])}
              >
                <ChevronsLeft className="h-4 w-4 rtl:-scale-x-100" />
              </button>
            )}
            <button
              type="button"
              aria-label={labels.previous}
              disabled={isFirst}
              onClick={() => goTo(safePage - 1)}
              data-step
              className={stepClass}
            >
              <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
              {withText && labels.previousText}
            </button>

            {variant === 'compact' ? (
              <span className="px-3 text-xs text-gray-600 dark:text-gray-300">
                <bdi>
                  {labels.pageOf(
                    <span className="font-medium">{safePage}</span>,
                    <span className="font-medium">{Math.max(1, totalPages)}</span>
                  )}
                </bdi>
              </span>
            ) : (
              <>
                <span className="px-3 text-xs text-gray-600 sm:group-not-data-short/pager:hidden dark:text-gray-300">
                  <bdi>
                    {labels.pageOfShort(
                      <span className="font-medium">{safePage}</span>,
                      <span className="font-medium">{Math.max(1, totalPages)}</span>
                    )}
                  </bdi>
                </span>
                {buildRange(safePage, Math.max(1, totalPages)).map((p, i) =>
                  p === 0 ? (
                    <span
                      key={`ellipsis-${i}`}
                      aria-hidden
                      className={clsx(
                        'hidden items-center justify-center text-gray-500 sm:group-not-data-short/pager:inline-flex dark:text-gray-400',
                        SIZE_BTN[size]
                      )}
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      aria-label={labels.page(p)}
                      aria-current={p === safePage ? 'page' : undefined}
                      onClick={() => goTo(p)}
                      className={clsx(
                        btnClass,
                        SIZE_BTN[size],
                        'hidden sm:group-not-data-short/pager:inline-flex',
                        p === safePage ? activeClass : idleClass
                      )}
                    >
                      {p}
                    </button>
                  )
                )}
              </>
            )}

            <button
              type="button"
              aria-label={labels.next}
              disabled={isLast}
              onClick={() => goTo(safePage + 1)}
              data-step
              className={stepClass}
            >
              {withText && labels.nextText}
              <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
            </button>
            {showEdges && (
              <button
                type="button"
                aria-label={labels.last}
                disabled={isLast}
                onClick={() => goTo(Math.max(1, totalPages))}
                className={clsx(btnClass, idleClass, 'inline-flex', SIZE_BTN[size])}
              >
                <ChevronsRight className="h-4 w-4 rtl:-scale-x-100" />
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
