import { clsx } from 'clsx';
import type { ReactNode, ComponentPropsWithRef } from 'react';
import { TEXT_ROOM, TITLE_ROOM } from '../ui/textRoom';

// TUI Plus reference (Pattern 1 — "Simple"):
//   <div class="bg-white shadow-sm sm:rounded-lg">
//     <div class="px-4 py-5 sm:p-6">
//       <h3 class="text-base font-semibold text-gray-900">Manage subscription</h3>
//       <div class="mt-2 max-w-xl text-sm text-gray-500">
//         <p>Lorem ipsum dolor…</p>
//       </div>
//       <div class="mt-5">
//         <button class="…">Change plan</button>
//       </div>
//     </div>
//   </div>
//
// Pattern 4 — "With button at top right": switches to `sm:flex sm:items-start
// sm:justify-between`, action floats top-right next to title block.
// Pattern 7 — "Simple well": uses tinted gray bg instead of white card.

export type ActionPanelLayout = 'stacked' | 'inline';

export type ActionPanelProps = ComponentPropsWithRef<'div'> & {
  /** Section title (rendered as `<h3>`). */
  title: ReactNode;
  /** Body text shown under the title. */
  description?: ReactNode;
  /** Trailing action — button, link, toggle, etc. */
  action?: ReactNode;
  /**
   * Layout. `stacked` (default): action sits below the description.
   * `inline`: action floats at the top end, and goes under the text in a panel too narrow for the
   * two.
   */
  layout?: ActionPanelLayout;
  /**
   * Use a tinted gray surface instead of a white card.
   */
  well?: boolean;
};

export function ActionPanel({
  title,
  description,
  action,
  layout = 'stacked',
  well = false,
  className,
  children,
  ref,
  ...rest
}: ActionPanelProps) {
  const inline = layout === 'inline';
  const surface = well
    ? 'rounded-lg bg-gray-50 dark:bg-gray-800/60'
    : 'bg-white shadow-sm sm:rounded-lg dark:bg-gray-900 dark:ring-1 dark:ring-white/10';

  const body = (
    <>
      <div className={inline ? 'min-w-0 sm:flex-auto' : undefined}>
        <h3
          className={clsx(
            'text-base font-semibold text-gray-900 dark:text-white',
            inline && TITLE_ROOM
          )}
        >
          {title}
        </h3>
        {description && (
          <div
            className={clsx('mt-2 text-sm text-gray-500 dark:text-gray-400', inline && TEXT_ROOM)}
          >
            <div className="max-w-xl">
              {typeof description === 'string' ? <p>{description}</p> : description}
            </div>
          </div>
        )}
        {!inline && children && <div className="mt-3">{children}</div>}
      </div>
      {action && (
        <div
          className={clsx(
            inline ? 'mt-3 sm:mt-0 sm:flex sm:max-w-full sm:shrink-0 sm:items-center' : 'mt-5'
          )}
        >
          {action}
        </div>
      )}
      {inline && children && <div className="mt-3 sm:mt-0 sm:w-full">{children}</div>}
    </>
  );

  return (
    <div ref={ref} className={clsx(surface, className)} {...rest}>
      <div
        className={clsx(
          'px-4 py-5 sm:p-6',
          inline && 'sm:flex sm:flex-wrap sm:items-start sm:justify-between sm:gap-x-6 sm:gap-y-3'
        )}
      >
        {body}
      </div>
    </div>
  );
}
