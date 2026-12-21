import { clsx } from 'clsx';
import {
  createContext,
  useContext,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from 'react';

// TUI Plus reference (Pattern 1 — "Left-aligned"):
//   <div>
//     <div class="px-4 sm:px-0">
//       <h3 class="text-base/7 font-semibold text-gray-900">Applicant Information</h3>
//       <p class="mt-1 max-w-2xl text-sm/6 text-gray-500">Personal details and application.</p>
//     </div>
//     <div class="mt-6 border-t border-gray-100">
//       <dl class="divide-y divide-gray-100">
//         <div class="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
//           <dt class="text-sm/6 font-medium text-gray-900">Full name</dt>
//           <dd class="mt-1 text-sm/6 text-gray-700 sm:col-span-2 sm:mt-0">Margot Foster</dd>
//         </div>
//         …
//       </dl>
//     </div>
//   </div>
//
// Pattern 2 — "Left-aligned in card": wraps the <dl> in a card surface with
// border + rounded + shadow.

/**
 * How the items are laid out. `wide` (default): the label above the value on a phone, a third of
 * the width from `sm`. `compact`: flat rows, the label at the start and the value at the end.
 * `columns`: the labels in a column of their own (`labelWidth`), each value right after its label.
 */
export type DescriptionListLayout = 'wide' | 'compact' | 'columns';

// The list's layout reaches its items without a prop on each of them, and so does whether its
// rows are divided (a `columns` row pads itself only between dividers).
const LayoutContext = createContext<{ layout: DescriptionListLayout; divided: boolean }>({
  layout: 'wide',
  divided: true,
});

// ── Item ─────────────────────────────────────────────────────────────────────

export type DescriptionListItemProps = ComponentPropsWithRef<'div'> & {
  /** Label (`<dt>`). */
  label: ReactNode;
  /** Render the value in a monospace font (IDs, hashes, paths…). */
  mono?: boolean;
  /**
   * Value (`<dd>`). A text or a number sits in a `<bdi>`, so a value that starts with a number
   * keeps its order in a right-to-left page ("2 minutes ago", not "minutes ago 2").
   */
  children: ReactNode;
};

// A text value is an island of its own direction; a node is left as it is.
const isolate = (value: ReactNode) =>
  typeof value === 'string' || typeof value === 'number' ? <bdi>{value}</bdi> : value;

function Item({
  label,
  mono = false,
  children,
  className,
  ref,
  ...rest
}: DescriptionListItemProps) {
  const { layout, divided } = useContext(LayoutContext);
  if (layout === 'columns') {
    // A row of the list's grid: the label in the first column, the value in the second.
    return (
      <div
        ref={ref}
        className={clsx(
          // The column gap is the list's: a subgrid with a gap of its own would split the difference.
          'col-span-2 grid grid-cols-subgrid items-baseline',
          divided && 'py-row-6',
          className
        )}
        {...rest}
      >
        <dt className="text-sm text-[var(--color-text-secondary)]">{label}</dt>
        <dd
          className={clsx(
            'min-w-0 text-sm break-words text-[var(--color-text-primary)]',
            mono && 'font-mono text-xs'
          )}
        >
          {isolate(children)}
        </dd>
      </div>
    );
  }
  if (layout === 'compact') {
    return (
      <div
        ref={ref}
        className={clsx('py-row-10 flex items-center justify-between gap-x-4', className)}
        {...rest}
      >
        <dt className="text-sm text-[var(--color-text-secondary)]">{label}</dt>
        <dd
          className={clsx(
            // A value with no space in it (an e-mail) breaks inside the row.
            'min-w-0 text-sm font-medium break-words text-[var(--color-text-primary)]',
            mono && 'font-mono text-xs'
          )}
        >
          {isolate(children)}
        </dd>
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className={clsx('py-row-24 px-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0', className)}
      {...rest}
    >
      <dt className="text-sm/6 font-medium text-gray-900 dark:text-white">{label}</dt>
      <dd
        className={clsx(
          'mt-1 min-w-0 text-sm/6 break-words text-gray-700 sm:col-span-2 sm:mt-0 dark:text-gray-300',
          mono && 'font-mono'
        )}
      >
        {isolate(children)}
      </dd>
    </div>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────

export type DescriptionListProps = ComponentPropsWithRef<'dl'> & {
  /** Optional header title (rendered above the list). */
  title?: ReactNode;
  /** Optional header description (rendered below the title). */
  description?: ReactNode;
  /**
   * When `true`, wraps the list in a card surface with border + rounded +
   * shadow (TUI "Left-aligned in card" pattern).
   */
  inCard?: boolean;
  /**
   * When `true`, items get an alternating gray background (TUI "Left-aligned
   * striped" pattern). Implementation uses `even:bg-gray-50`.
   */
  striped?: boolean;
  /**
   * When `true`, items are flat label/value rows, the label at the start and the value at the
   * end, for the metadata of a card (ID, template, last seen…). The default items are
   * wide, with the label above the value on a phone. The same as `layout="compact"`.
   */
  compact?: boolean;
  /**
   * How the items are laid out: `wide` (default), `compact` (as `compact`) or `columns`, the
   * labels in a column of their own and each value right after its label, at every width, for
   * the identity of a thing in a card (address, rack, groups). Wins over `compact`.
   */
  layout?: DescriptionListLayout;
  /**
   * The width of the label column of `layout="columns"`, as a CSS length or track size (`110px`,
   * `8rem`). Default: as wide as the longest label, up to 40% of the list. Only read with
   * `columns`.
   */
  labelWidth?: string;
  /**
   * A line between the rows. Default `true`. `false` takes the lines away; a `columns` list then
   * keeps 6px between its rows.
   */
  divided?: boolean;
  children: ReactNode;
};

function DescriptionListRoot({
  title,
  description,
  inCard = false,
  striped = false,
  compact = false,
  layout: layoutProp,
  labelWidth,
  divided = true,
  className,
  style,
  children,
  ref,
  ...rest
}: DescriptionListProps) {
  const layout = layoutProp ?? (compact ? 'compact' : 'wide');
  const columns = layout === 'columns';
  const dl = (
    <LayoutContext value={{ layout, divided }}>
      <dl
        ref={ref}
        style={
          columns
            ? ({
                '--dl-label-width': labelWidth ?? 'fit-content(40%)',
                ...style,
              } as CSSProperties)
            : style
        }
        className={clsx(
          divided && 'divide-y divide-gray-100 dark:divide-white/5',
          // Every item is a row of this grid (`subgrid`), so the labels share one column.
          columns && [
            'grid grid-cols-[var(--dl-label-width)_minmax(0,1fr)] gap-x-3',
            !divided && 'gap-y-row-6',
          ],
          striped &&
            '[&>div:nth-child(even)]:bg-gray-50 dark:[&>div:nth-child(even)]:bg-white/[0.03]',
          inCard && 'px-4 sm:px-6',
          className
        )}
        {...rest}
      >
        {children}
      </dl>
    </LayoutContext>
  );

  const header =
    title || description ? (
      <div className={clsx(inCard ? 'px-4 pt-6 pb-4 sm:px-6' : 'px-4 sm:px-0')}>
        {title && (
          <h3 className="text-base/7 font-semibold text-gray-900 dark:text-white">{title}</h3>
        )}
        {description && (
          <p className="mt-1 max-w-2xl text-sm/6 text-gray-500 dark:text-gray-400">{description}</p>
        )}
      </div>
    ) : null;

  if (inCard) {
    return (
      <div className="overflow-hidden bg-white shadow-sm ring-1 ring-gray-200 sm:rounded-xl dark:bg-gray-900 dark:ring-white/10">
        {header}
        {!header && null}
        <div className="border-t border-gray-100 dark:border-white/10">{dl}</div>
      </div>
    );
  }

  return (
    <div>
      {header}
      <div className={clsx(header && 'mt-6 border-t border-gray-100 dark:border-white/10')}>
        {dl}
      </div>
    </div>
  );
}

// ── Compound export ──────────────────────────────────────────────────────────

export const DescriptionList = Object.assign(DescriptionListRoot, { Item });
