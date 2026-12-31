import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { Sk } from '../feedback/Skeleton';
import { useAfterSkeleton } from '../feedback/useAfterSkeleton';
import { useLabels } from '../labels/labelsContext';
import { AppLink } from '../ui/AppLink';
import { dataAttributesOf, type DataAttributes } from '../ui/dataAttributes';
import type { Intent } from '../ui/intent';
import { barPercent, largestValue } from './bar-list';
import { BAR_LIST_LABELS, type BarListLabels } from './labels';
import { useNumberFormat } from './useNumberFormat';

export type BarListIntent = Extract<Intent, 'brand' | 'success' | 'warning' | 'danger' | 'info'>;

/**
 * A row. Its `data-*` attributes go on the row's link or button (on its box when the row is
 * neither).
 */
export type BarListItem = DataAttributes & {
  /** Stable key of the row. */
  id: string;
  /** What is ranked: a page, a product, a country. A string label also reads in full on hover. */
  label: ReactNode;
  /** The figure of the row, which its bar draws as a share of `max`. */
  value: number;
  /** Before the label: an icon, or a flag. Decorative, the label names the row. */
  icon?: ReactNode;
  /** Makes the whole row one link. */
  href?: string;
  /** After the value: normally a `<TrendDelta size="sm" />`. */
  delta?: ReactNode;
  /** Muted text after the label ("/pricing" next to "Pricing"). Truncates with the label. */
  hint?: ReactNode;
  /** Color of this row's bar. Default: the list's `intent`. */
  intent?: BarListIntent;
};

export type BarListProps = {
  /** The rows, in the order shown unless `sort` changes it. */
  items: BarListItem[];
  /**
   * What a full bar stands for. Default: the largest value of `items`. Give two lists the same
   * `max` to put them on one scale.
   */
  max?: number;
  /** Writes a value. Default: grouped digits, `12,480`, in `locale`. */
  formatValue?: (value: number) => string;
  /**
   * BCP 47 locale of the default digits (`'fr-FR'`: `12 480`). Default `LabelsProvider`'s
   * `locale`, else `en-US`, so the figures read the same on every machine. `formatValue` wins.
   */
  locale?: string;
  /** Numbers the rows, in the order they are shown, and makes the list an `ol`. */
  showRank?: boolean;
  /** `desc` orders the rows by value, largest first. Default `none`: the host orders them. */
  sort?: 'none' | 'desc';
  /** Color of the bars. Default `brand`. */
  intent?: BarListIntent;
  /** Makes every row one button that calls this with its item (a link when the item has `href`). */
  onItemClick?: (item: BarListItem) => void;
  /**
   * Shows skeleton rows and sets `aria-busy`. As many rows as `items`, so the list keeps its
   * height; five when there are none yet.
   */
  loading?: boolean;
  /** The texts it writes, over `LabelsProvider`'s `barList` and the English defaults. */
  labels?: Partial<BarListLabels>;
  /** Names the list for assistive technology ("Top pages"). */
  'aria-label'?: string;
  className?: string;
};

const FILL: Record<BarListIntent, string> = {
  brand: 'bg-brand-500',
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
};

const SKELETON_ROWS = 5;

// Rank column: fixed, so the bars of every row start at the same place.
const RANK = 'w-5 shrink-0 text-xs text-[var(--color-text-muted)] tabular-nums';

const Track = ({ children }: { children?: ReactNode }) => (
  <span
    aria-hidden
    className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
  >
    {children}
  </span>
);

/**
 * BarList — a ranked list where each row is a label, a value and a thin bar scaled to the largest
 * value: top pages, top products, traffic by region, leaderboards. The value is text in the row
 * and the bar only repeats it, so it is hidden from assistive technology. With `showRank` the list
 * is an `ol`; with `href` or `onItemClick` each row is one link or button.
 */
export const BarList = ({
  items,
  max,
  formatValue,
  locale,
  showRank = false,
  sort = 'none',
  intent = 'brand',
  onItemClick,
  loading = false,
  labels: ownLabels,
  'aria-label': ariaLabel,
  className,
}: BarListProps) => {
  const labels = useLabels('barList', BAR_LIST_LABELS, ownLabels);
  const List = showRank ? 'ol' : 'ul';
  const grouped = useNumberFormat(locale);
  const format = formatValue ?? ((value: number) => grouped.format(value));
  const arrival = useAfterSkeleton(loading);
  const listClass = clsx('m-0 flex list-none flex-col gap-3 p-0', className);

  if (loading) {
    return (
      <List aria-busy="true" aria-label={ariaLabel} className={listClass}>
        {Array.from({ length: items.length || SKELETON_ROWS }, (_, i) => (
          <li key={i} className="flex gap-3">
            {showRank && <span className={RANK} />}
            <span className="block min-w-0 flex-1">
              <span className="flex items-center justify-between gap-3">
                <Sk as="span" h="h-5" w="w-1/3" round="rounded-md" />
                <Sk as="span" h="h-5" w="w-10" round="rounded-md" />
              </span>
              <Track>
                <Sk as="span" h="h-full" w="w-full" round="rounded-full" />
              </Track>
            </span>
          </li>
        ))}
      </List>
    );
  }

  if (items.length === 0)
    return (
      <p
        className={clsx('text-sm text-[var(--color-text-muted)]', arrival.className, className)}
        onAnimationEnd={arrival.onAnimationEnd}
      >
        {labels.empty}
      </p>
    );

  const rows = sort === 'desc' ? [...items].sort((a, b) => b.value - a.value) : items;
  const scale = max ?? largestValue(items.map((item) => item.value));

  return (
    <List
      aria-label={ariaLabel}
      className={clsx(listClass, arrival.className)}
      onAnimationEnd={arrival.onAnimationEnd}
    >
      {rows.map((item, index) => {
        const href = item.href;
        const interactive = Boolean(href || onItemClick);
        const data = dataAttributesOf(item);
        const content = (
          <>
            {showRank && <span className={RANK}>{index + 1}</span>}
            <span className="block min-w-0 flex-1">
              <span className="flex items-center gap-3">
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  {item.icon && (
                    <span aria-hidden className="flex shrink-0 items-center [&>svg]:size-4">
                      {item.icon}
                    </span>
                  )}
                  <span
                    title={typeof item.label === 'string' ? item.label : undefined}
                    className="min-w-0 truncate text-sm text-[var(--color-text-primary)]"
                  >
                    <bdi>{item.label}</bdi>
                    {item.hint && (
                      <span className="text-2xs ms-2 text-[var(--color-text-muted)]">
                        <bdi>{item.hint}</bdi>
                      </span>
                    )}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-[var(--color-text-primary)] tabular-nums">
                  <bdi>{format(item.value)}</bdi>
                </span>
                {item.delta && <span className="shrink-0">{item.delta}</span>}
              </span>
              <Track>
                <span
                  className={clsx(
                    'block h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300',
                    FILL[item.intent ?? intent]
                  )}
                  style={{ width: `${barPercent(item.value, scale)}%` }}
                />
              </Track>
            </span>
          </>
        );
        // A row with a hover state is inset by the padding it adds, so its content lines up with
        // the rows that have none.
        const rowClass = interactive
          ? 'focus-visible:focus-indicator -mx-2 flex w-[calc(100%+1rem)] gap-3 rounded-lg px-2 py-row-6 text-start transition-colors hover:bg-black/5 focus-visible:ring-inset dark:hover:bg-white/5'
          : 'flex w-full gap-3 text-start';
        return (
          <li key={item.id}>
            {href ? (
              <AppLink
                {...data}
                href={href}
                onClick={() => onItemClick?.(item)}
                className={rowClass}
              >
                {content}
              </AppLink>
            ) : onItemClick ? (
              <button
                {...data}
                type="button"
                onClick={() => onItemClick(item)}
                className={rowClass}
              >
                {content}
              </button>
            ) : (
              <div {...data} className={rowClass}>
                {content}
              </div>
            )}
          </li>
        );
      })}
    </List>
  );
};
