import { clsx } from 'clsx';
import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type FocusEvent,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from 'react';
import { Sk } from '../feedback/Skeleton';
import { useAfterSkeleton, type AfterSkeleton } from '../feedback/useAfterSkeleton';
import { isProductionBuild } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { AppLink } from '../ui/AppLink';
import { CARD_LIFT } from '../ui/cardLift';
import { dataAttributesOf, type DataAttributes } from '../ui/dataAttributes';
import { INTENT_STYLE, type Intent } from '../ui/intent';
import { SOLID, SOLID_TILE } from '../ui/solidIntent';
import { Tooltip } from '../ui/Tooltip';
import { KPI_CARD_LABELS, type KpiCardLabels } from './labels';

/** The meaning of the metric: the plain one, the accent, a state, or a metric that needs a look. */
export type KpiCardIntent = Intent;

/**
 * The surface: `outline` (the card, its border in the intent's color), `tinted` (the tint of the
 * intent) or `solid` (filled with it).
 */
export type KpiCardVariant = 'outline' | 'tinted' | 'solid';

/**
 * Where `labelTrailing` goes: right after the label, at the end of the label's row, or at that end
 * while both fit and under the label when they do not.
 */
export type KpiCardLabelTrailingPosition = 'inline' | 'end' | 'end-wrap';

/** Where the `chart` goes: under the delta, or at the end of the line beside the value. */
export type KpiCardChartPosition = 'bottom' | 'end';

/**
 * Its `data-*` attributes (`data-testid`, a mark an app finds the card by) go on the card's root:
 * the link or the button of a card with `href` or `onClick`.
 */
export type KpiCardProps = DataAttributes & {
  /**
   * The card's name, a string: it is what a screen reader reads, and the card sets it in capitals
   * and hyphenates it. For a help or a badge after it, use `labelTrailing`.
   */
  label: string;
  /**
   * A node right after the label, on its line and outside its capitals: a `TooltipHelp` (its
   * `icon="info"`), a `Badge`. It wraps with the label in a narrow card. On a card with `href` or
   * `onClick`, which is one link or button, it must hold nothing that takes the focus: in
   * development the card warns once when it does.
   */
  labelTrailing?: ReactNode;
  /**
   * Where `labelTrailing` goes. `inline` (default) is right after the label, on its line. `end` sets
   * it at the end of the label's row, before the `icon`: the age of the data against the card's
   * edge. The label takes the room left and wraps before it does. `end-wrap` sets it there too, and
   * under the label in a card too narrow for both: the label then breaks only when it does not fit
   * on a line of its own.
   */
  labelTrailingPosition?: KpiCardLabelTrailingPosition;
  /** The figure, already formatted with its unit (`€12.4M`, `98.2%`): the card formats nothing. */
  value: ReactNode;
  /**
   * The exact figure behind an abbreviated `value` (`€12,418,906.40` for `€12.4M`). A tooltip shows
   * it on hover and focus, and it is part of the card's accessible name, which would otherwise
   * read only "12.4M". On a plain card the value becomes a tab stop to reach the tooltip; a link or
   * button card shows it when the card takes keyboard focus. Ignored while `loading`.
   */
  exactValue?: string;
  /** Smaller text under the value — e.g. "across 3 sites". */
  sub?: ReactNode;
  /** Lucide icon (or any component taking `className`), in a tinted chip next to the label. */
  icon?: ElementType;
  /**
   * Color of the icon chip. Default: the card's `intent` when it is `warning` or `danger`,
   * the accent otherwise.
   */
  iconIntent?: Intent;
  /** Under the value: normally a `<TrendDelta label="vs last month" />`. */
  delta?: ReactNode;
  /**
   * A `Sparkline`, mini bars, a ring: by default under the delta, the full width of the card (see
   * `chartPosition`). You size it. Cosmos does not couple `react` to `charts`, so the chart is yours
   * to pass.
   */
  chart?: ReactNode;
  /**
   * Where the `chart` goes. `bottom` (default) is under the delta, the full width of the card.
   * `end` sets it at the end of the line beside the value, delta and sub line, at its own size and
   * centered on them: a `ProgressRing` next to a percentage. When the card is too narrow for both
   * it drops under them, at the start of the line. Needs a `chart`.
   */
  chartPosition?: KpiCardChartPosition;
  /**
   * The surface. `outline` (default) is the plain card. `tinted` is for the one figure a dashboard
   * leads with: the tinted surface of its meaning (the accent for `neutral`). `solid` fills the card
   * with the intent's color and writes in white on it (in dark ink on the warning orange; a neutral
   * card is the dark ink of the theme, light in a dark one): a status that has to stand out from across the room. The label, the value
   * and the sub line keep 4.5:1 on every surface, in every theme. A `solid` card is for a figure
   * and its words: a colored `delta` or `chart` would not hold on its fill.
   */
  variant?: KpiCardVariant;
  /**
   * Meaning of the metric. On an `outline` card a non-neutral intent takes the border, the icon chip
   * and the value to its color, the background staying the card's; `tinted` and `solid` take their
   * surface from it. Default `neutral`.
   */
  intent?: KpiCardIntent;
  /**
   * Shows the value, the delta and the chart as skeletons and sets `aria-busy`. The slots keep
   * their layout: pass them as for the loaded card (a placeholder value, a `delta`, a `chart`),
   * their content is hidden and the card keeps its height.
   */
  loading?: boolean;
  /** Makes the whole card one link. */
  href?: string;
  /** Makes the whole card one button (a link when `href` is set too). */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Ref to the card's root: an `<a>` with `href`, a `<button>` with `onClick`, a `<div>` otherwise. */
  ref?: Ref<HTMLAnchorElement | HTMLButtonElement | HTMLDivElement>;
  /** The texts it writes, over `LabelsProvider`'s `kpiCard` and the English defaults. */
  labels?: Partial<KpiCardLabels>;
  /** Classes added to the card. */
  className?: string;
};

// Muted gray text (a `TrendDelta`'s comparison, a legend) is `gray-500`: 4.8:1 on white, and 4.3:1 on
// the accent tint of a tinted card in the light themes. Inside one it steps a shade darker; the
// dark themes keep the `gray-400` they have. On a solid card it takes the card's ink.
const MUTED_ON_TINT = '[&_.text-gray-500]:text-gray-600 dark:[&_.text-gray-500]:text-gray-400';
const MUTED_ON_SOLID = '[&_.text-gray-500]:text-inherit dark:[&_.text-gray-500]:text-inherit';

// What a link or button card must not hold in `labelTrailing`: a link with an `href`, a button, a
// field, a `summary` and anything with a `tabindex` other than -1. (Not `contenteditable` or an
// `iframe`.)
const TRAILING_FOCUSABLE =
  'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

// While loading, the real content stays in the flow, hidden, so the card keeps its height;
// the skeleton is drawn over it.
const Slot = ({
  loading,
  arrival,
  skeleton,
  className,
  children,
}: {
  loading: boolean;
  /** Fades the content in once it replaces the skeleton. */
  arrival: AfterSkeleton;
  skeleton: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <span className={clsx('relative block', className)}>
    <span
      className={clsx('block', loading && 'invisible', arrival.className)}
      onAnimationEnd={arrival.onAnimationEnd}
    >
      {children}
    </span>
    {loading && (
      <span aria-hidden className="absolute inset-0 flex items-center">
        {skeleton}
      </span>
    )}
  </span>
);

// The border of a link or button card under the pointer: the color of its intent, one step stronger
// than at rest, and the accent for a neutral card. An outline brand card already rests at that tone
// and keeps it. A solid card is not here: it keeps its edge in its fill. For both, only the lift
// says the card is under the pointer.
const HOVER_BORDER: Record<Exclude<KpiCardVariant, 'solid'>, Record<KpiCardIntent, string>> = {
  outline: {
    neutral: 'hover:border-brand-300 dark:hover:border-brand-500/40',
    brand: 'hover:border-brand-300 dark:hover:border-brand-500/40',
    danger: 'hover:border-red-400 dark:hover:border-red-500/60',
    warning: 'hover:border-amber-400 dark:hover:border-amber-500/60',
    success: 'hover:border-green-400 dark:hover:border-green-500/60',
    info: 'hover:border-blue-400 dark:hover:border-blue-500/60',
  },
  tinted: {
    neutral: 'hover:border-brand-300 dark:hover:border-brand-500/40',
    brand: 'hover:border-brand-300 dark:hover:border-brand-500/40',
    danger: 'hover:border-red-300 dark:hover:border-red-500/40',
    warning: 'hover:border-amber-300 dark:hover:border-amber-500/40',
    success: 'hover:border-green-300 dark:hover:border-green-500/40',
    info: 'hover:border-blue-300 dark:hover:border-blue-500/40',
  },
};

/**
 * KpiCard — single key metric card : label, large value and, optionally, an icon, a delta
 * against a previous period and a chart. Use in dashboards as the top-row at-a-glance panel.
 * With `href` or `onClick` the whole card is one link or button.
 */
export const KpiCard = ({
  label,
  labelTrailing,
  labelTrailingPosition = 'inline',
  value,
  exactValue,
  sub,
  icon: Icon,
  iconIntent,
  delta,
  chart,
  chartPosition = 'bottom',
  variant = 'outline',
  intent = 'neutral',
  loading = false,
  href,
  onClick,
  labels: ownLabels,
  ref,
  className,
  ...rest
}: KpiCardProps) => {
  const data = dataAttributesOf(rest);
  const labels = useLabels('kpiCard', KPI_CARD_LABELS, ownLabels);
  const chipIntent = iconIntent ?? (intent === 'neutral' ? 'brand' : intent);
  const chip = INTENT_STYLE[chipIntent];
  const tinted = variant === 'tinted';
  const solid = variant === 'solid';
  // A tinted card takes the tint of its meaning, the accent when it has none.
  const tint = INTENT_STYLE[intent === 'neutral' ? 'brand' : intent];
  // The label and the sub line: the tint's text, the solid card's own ink, or the muted gray.
  const quiet = tinted ? tint.text : solid ? undefined : 'text-gray-500 dark:text-gray-400';
  const chartEnd = chartPosition === 'end';
  const interactive = Boolean(href || onClick);
  const trailingRef = useRef<HTMLSpanElement>(null);
  const warnedTrailing = useRef(false);
  // A link or button card is one control: a button inside it is invalid markup and a second tab stop.
  useEffect(() => {
    if (isProductionBuild || !interactive || warnedTrailing.current) return;
    if (!trailingRef.current?.querySelector(TRAILING_FOCUSABLE)) return;
    warnedTrailing.current = true;
    console.warn(
      'Cosmos: KpiCard has `href` or `onClick`, so the whole card is one link or button, and its ' +
        '`labelTrailing` holds something that takes the focus. Leave it out of an interactive ' +
        'card, or make the card a plain one.'
    );
  });
  const arrival = useAfterSkeleton(loading);
  const withExact = Boolean(exactValue) && !loading;
  // The tooltip opens on the pointer or focus of the value (its own handlers), and on keyboard
  // focus of an interactive card, whose value takes no focus of its own inside a link or button.
  const [hovered, setHovered] = useState(false);
  const [cardFocused, setCardFocused] = useState(false);
  const focusProps =
    withExact && interactive
      ? {
          onFocus: (e: FocusEvent<HTMLElement>) => {
            if (e.currentTarget.matches(':focus-visible')) setCardFocused(true);
          },
          onBlur: () => setCardFocused(false),
        }
      : {};
  const classes = clsx(
    'flex flex-col rounded-2xl border p-5 text-start',
    tinted
      ? [tint.surface, MUTED_ON_TINT]
      : solid
        ? [SOLID[intent].fill, SOLID[intent].edge, MUTED_ON_SOLID]
        : ['bg-white dark:bg-gray-900', INTENT_STYLE[intent].border],
    interactive && [
      'focus-visible:focus-indicator relative cursor-pointer transition-[translate,box-shadow,border-color]',
      variant !== 'solid' && HOVER_BORDER[variant][intent],
      CARD_LIFT,
    ],
    className
  );
  // The value, its delta and its sub line: one block, so the chart can sit beside it.
  const figure = (
    <>
      <Slot
        loading={loading}
        arrival={arrival}
        className="mt-2"
        skeleton={<Sk as="span" h="h-[0.8em]" w="w-24" round="rounded-md" className="text-3xl" />}
      >
        <span
          className={clsx(
            // A figure with no break in it (`€12,418,906.40`) wraps in a narrow card instead of
            // running out of it: cut, it would read as another number.
            'block text-3xl font-bold tracking-tight break-words tabular-nums',
            solid
              ? undefined
              : intent === 'neutral'
                ? 'text-gray-900 dark:text-white'
                : INTENT_STYLE[intent].text
          )}
        >
          {withExact ? (
            <>
              <Tooltip
                // A block, so the value's line keeps the height it has without a tooltip.
                block
                open={hovered || cardFocused}
                onOpenChange={(open) => {
                  setHovered(open);
                  if (!open) setCardFocused(false);
                }}
                content={
                  <span>
                    <span className="block tabular-nums">{exactValue}</span>
                    <span className="text-2xs block opacity-70">{labels.exactValue}</span>
                  </span>
                }
              >
                <span
                  tabIndex={interactive ? undefined : 0}
                  className="focus-visible:focus-indicator rounded-sm"
                >
                  <bdi>{value}</bdi>
                </span>
              </Tooltip>
              <span className="sr-only">
                {labels.exactValueHint} <bdi>{exactValue}</bdi>
              </span>
            </>
          ) : (
            <bdi>{value}</bdi>
          )}
        </span>
      </Slot>
      {delta && (
        <Slot
          loading={loading}
          arrival={arrival}
          className="mt-2"
          skeleton={<Sk as="span" h="h-5" w="w-32" round="rounded-full" />}
        >
          {delta}
        </Slot>
      )}
      {sub && (
        <span className={clsx('mt-1 block text-xs', quiet)}>
          <bdi>{sub}</bdi>
        </span>
      )}
    </>
  );
  const chartSlot = chart && (
    <Slot
      loading={loading}
      arrival={arrival}
      className={chartEnd ? 'shrink-0' : 'mt-3'}
      skeleton={<Sk as="span" h="h-full" round="rounded-lg" />}
    >
      {chart}
    </Slot>
  );
  const trailingEnd = labelTrailingPosition === 'end';
  const trailingEndWrap = labelTrailingPosition === 'end-wrap';
  const trailing = (
    <span
      ref={trailingRef}
      className={clsx('inline-flex items-center gap-1.5', trailingEnd && 'shrink-0')}
    >
      {labelTrailing}
    </span>
  );
  const content = (
    <>
      <span className="flex items-center justify-between gap-3">
        <span
          className={clsx(
            'flex min-w-0 flex-wrap items-center gap-y-1',
            trailingEndWrap ? 'flex-1 justify-between gap-x-3' : 'gap-x-1.5',
            trailingEnd && 'flex-1'
          )}
        >
          {/* A one-word label longer than its room breaks, with a hyphen where the language allows,
              rather than running under the icon. */}
          <span
            className={clsx(
              'min-w-0 text-xs font-medium tracking-wider break-words hyphens-auto uppercase',
              quiet
            )}
          >
            <bdi>{label}</bdi>
          </span>
          {labelTrailing && !trailingEnd && trailing}
        </span>
        {labelTrailing && trailingEnd && trailing}
        {Icon && (
          <span
            className={clsx(
              'flex size-10 shrink-0 items-center justify-center rounded-xl',
              // On the tint of a tinted card the chip's own tint would vanish: white over it. On a
              // solid one the chip is a veil of the fill and the icon is in the card's ink.
              solid
                ? [SOLID_TILE[intent].bg, SOLID_TILE[intent].color]
                : [tinted ? 'bg-white/70 dark:bg-white/10' : chip.tile, chip.iconColor]
            )}
          >
            <Icon className="size-5" aria-hidden />
          </span>
        )}
      </span>
      {chart && chartEnd ? (
        // Beside the figure while there is room, under it when there is not: the figure keeps at
        // least 9rem, and the chart goes under it, at the start, when both do not fit.
        <span className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="block min-w-0 flex-1 basis-36">{figure}</span>
          {chartSlot}
        </span>
      ) : (
        <>
          {figure}
          {chartSlot}
        </>
      )}
    </>
  );
  if (href)
    return (
      <AppLink
        {...data}
        ref={ref as Ref<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        aria-busy={loading || undefined}
        className={classes}
        {...focusProps}
      >
        {content}
      </AppLink>
    );
  if (onClick)
    return (
      <button
        {...data}
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        onClick={onClick}
        aria-busy={loading || undefined}
        className={classes}
        {...focusProps}
      >
        {content}
      </button>
    );
  return (
    <div
      {...data}
      ref={ref as Ref<HTMLDivElement>}
      aria-busy={loading || undefined}
      className={classes}
    >
      {content}
    </div>
  );
};
