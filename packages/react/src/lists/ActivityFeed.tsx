import { clsx } from 'clsx';
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  type ComponentType,
  type ReactNode,
  type ComponentPropsWithRef,
} from 'react';
import type { Intent } from '../ui/intent';
import { TIMESTAMP_CLASS } from '../ui/timestamp';

// TUI Plus reference (Pattern 1 — "Simple with icons"):
//   <ul role="list" class="-mb-8">
//     {items.map((item, i) => (
//       <li>
//         <div class="relative pb-8">
//           {!isLast && (
//             <span class="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200" />
//           )}
//           <div class="relative flex space-x-3">
//             <div>
//               <span class="flex size-10 items-center justify-center rounded-full bg-{intent}-500 ring-8 ring-white">
//                 <Icon class="size-5 text-white" />
//               </span>
//             </div>
//             <div class="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
//               <div><p class="text-sm text-gray-500">{content}</p></div>
//               <div class="text-right text-sm whitespace-nowrap text-gray-500">{time}</div>
//             </div>
//           </div>
//         </div>
//       </li>
//     ))}
//   </ul>
//
// Connector style: dashed in TUI Plus 5 — we use a solid 2px line to match
// the canonical headless-ui-pro demo (the docs page itself shows solid
// `bg-gray-200`).

export type ActivityFeedIntent = Extract<
  Intent,
  'neutral' | 'info' | 'success' | 'warning' | 'danger'
>;

// Timeline's tinted-disc recipe, plus `info`.
const INTENT_BG: Record<ActivityFeedIntent, string> = {
  neutral: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  success: 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  danger: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
};

export type ActivityFeedSize = 'sm' | 'md';

// The line starts at the disc's centre, and the last row's space is taken back by the list.
const SIZES = {
  sm: {
    list: '-mb-2.5',
    row: 'pb-2.5',
    line: 'inset-s-3.5 top-3.5',
    halo: 'ring-2',
    disc: 'size-7',
    icon: 'size-3.5',
    // The time shares the baseline of the title, and a long title can shrink or truncate.
    body: 'items-baseline pt-0.5',
    content: 'min-w-0',
  },
  md: {
    list: '-mb-8',
    row: 'pb-8',
    line: 'inset-s-5 top-5',
    halo: 'ring-8',
    disc: 'size-10',
    icon: 'size-5',
    body: 'pt-1.5',
    content: undefined,
  },
} satisfies Record<ActivityFeedSize, Record<string, string | undefined>>;

// The size of the list reaches its items without a prop on each of them, wrapped ones included.
const SizeContext = createContext<ActivityFeedSize>('md');

// ── Item ─────────────────────────────────────────────────────────────────────

export type ActivityFeedItemProps = ComponentPropsWithRef<'li'> & {
  /** Lucide icon rendered inside the circle indicator. */
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  /** Color of the circle indicator. Default `neutral`. */
  intent?: ActivityFeedIntent;
  /** End-aligned timestamp (text or `<time>`). */
  timestamp?: ReactNode;
  /** Main content (paragraph). */
  children: ReactNode;
  /** Internal — set by parent via cloneElement. */
  /** @internal */ __isLast?: boolean;
};

function ActivityFeedItem({
  icon: Icon,
  intent = 'neutral',
  timestamp,
  children,
  className,
  __isLast = false,
  ref,
  ...rest
}: ActivityFeedItemProps) {
  const size = SIZES[useContext(SizeContext)];
  return (
    <li ref={ref} className={className} {...rest}>
      <div className={clsx('relative', size.row)}>
        {!__isLast && (
          <span
            aria-hidden
            className={clsx('absolute -ms-px h-full w-0.5 bg-gray-200 dark:bg-white/10', size.line)}
          />
        )}
        <div className="relative flex space-x-3">
          <div>
            {/* An opaque disc in the panel colour sits under the tint (translucent in dark) so the
                connector does not show through, and its ring blends with the surface. */}
            <span
              className={clsx(
                'block rounded-full bg-[var(--color-bg-panel)] ring-[var(--color-bg-panel)]',
                size.halo
              )}
            >
              <span
                data-slot="disc"
                className={clsx(
                  'flex items-center justify-center rounded-full',
                  size.disc,
                  INTENT_BG[intent]
                )}
              >
                <Icon className={size.icon} aria-hidden />
              </span>
            </span>
          </div>
          <div className={clsx('flex min-w-0 flex-1 justify-between space-x-4', size.body)}>
            <div className={size.content}>
              <div className="text-sm text-gray-500 dark:text-gray-400">{children}</div>
            </div>
            {timestamp && (
              <div className={clsx(TIMESTAMP_CLASS, 'text-end whitespace-nowrap')}>{timestamp}</div>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────

export type ActivityFeedProps = Omit<ComponentPropsWithRef<'ul'>, 'children'> & {
  /** The events: `ActivityFeed.Item`. A line joins each one to the next. */
  children: ReactNode;
  /**
   * `sm` is for a feed in a dashboard card: discs of 28px in place of 40px, and rows of 48px in
   * place of 74px, at the default text size, for a title (`text-sm`) with a line of text
   * (`text-xs`) under it. Default `md`.
   */
  size?: ActivityFeedSize;
};

function ActivityFeedRoot({ size = 'md', className, children, ref, ...rest }: ActivityFeedProps) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <SizeContext.Provider value={size}>
      <ul ref={ref} role="list" className={clsx(SIZES[size].list, className)} {...rest}>
        {items.map((child, i) => {
          if (!isValidElement(child)) return child;
          const isLast = i === items.length - 1;
          // Inject __isLast without leaking TS error.
          const props = { __isLast: isLast };
          return (
            <child.type
              key={(child as { key?: string }).key ?? i}
              {...(child.props as object)}
              {...props}
            />
          );
        })}
      </ul>
    </SizeContext.Provider>
  );
}

// ── Compound export ──────────────────────────────────────────────────────────

export const ActivityFeed = Object.assign(ActivityFeedRoot, { Item: ActivityFeedItem });
