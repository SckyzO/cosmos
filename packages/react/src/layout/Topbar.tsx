import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Ellipsis } from 'lucide-react';
import { useLabels } from '../labels/labelsContext';
import { iconButtonClass } from '../ui/IconButton';
import { Menu } from '../ui/Menu';
import { TOPBAR_LABELS, type TopbarLabels } from './labels';
import { useShell } from './shellContext';
import { SidebarToggle } from './SidebarToggle';

export type TopbarProps = {
  /** Current page title (≠ site name — that lives in `Sidebar.Brand`). */
  pageTitle?: ReactNode;
  /**
   * Element of `pageTitle`. Default `p`: plain text, so the page's own heading (a
   * `PageHeader`) is its only `h1`. Pass `h1` when the Topbar carries the page's heading.
   */
  as?: 'h1' | 'p' | 'span';
  /**
   * Outside a `Shell`: whether the sidebar is collapsed. Pass it with `onCollapsedChange`
   * to render the built-in toggle (a `SidebarToggle`). Inside a Shell, leave it out: the
   * toggle shows where the Shell puts its control (`collapseControl="topbar"`, the default)
   * and follows the Shell's state, so a value here is not read. `null` hides the toggle in
   * both cases (e.g. for pages without a sidebar).
   */
  sidebarCollapsed?: boolean | null;
  /**
   * Fired when the built-in toggle is pressed, with the collapsed state the sidebar should
   * take: `!sidebarCollapsed`. Like `Sidebar.onCollapsedChange`. Inside a Shell, it is called
   * after the Shell moves, never instead.
   */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * The product logo (or name), right after the hamburger. Inside a `Shell` it shows only while
   * the sidebar is off screen (below `lg`), where `Sidebar.Brand` isn't visible; outside a Shell
   * it always shows. Keep it compact: it shares the bar with the hamburger and the actions.
   */
  brand?: ReactNode;
  /** Extra slot rendered between the hamburger and the page title (at the start of the bar). */
  startActions?: ReactNode;
  /** Center area — typically search, breadcrumb, or empty. */
  center?: ReactNode;
  /** Actions at the end of the bar — theme switcher, notifications, avatar… */
  endActions?: ReactNode;
  /**
   * `Menu.Item`s (or `Menu.Group`s) for the actions that do not fit a phone. Below `sm` the
   * Topbar shows a "More" menu with them, before `endActions`; from `sm` up the menu is gone.
   * Hide the matching actions of `endActions` below `sm` (`max-sm:hidden`) and keep there only
   * what must stay in reach, such as the profile menu.
   */
  moreActions?: ReactNode;
  /** The texts it writes, over `LabelsProvider`'s `topbar` and the English defaults. */
  labels?: Partial<TopbarLabels>;
  /** Optional className override. */
  className?: string;
};

/**
 * Topbar — application header bar.
 *
 * Layout: [toggle] [brand] [startActions] [pageTitle] [center] [endActions]
 *
 * The site brand belongs in `<Sidebar.Brand />`; the `brand` prop repeats the logo here while
 * the sidebar is off screen (below `lg` in a Shell). Otherwise the topbar carries only
 * the sidebar collapse button (a `SidebarToggle`, `hamburger` variant), the
 * current page title, and contextual actions. Matches the rackscope/TailAdmin
 * pattern.
 *
 * Height: 72px. Background: `var(--color-bg-panel)` with a 500ms
 * background-color transition (eases the dark/light toggle).
 */
export const Topbar = ({
  pageTitle,
  as: TitleTag = 'p',
  sidebarCollapsed,
  onCollapsedChange,
  brand,
  startActions,
  center,
  endActions,
  moreActions,
  labels: ownLabels,
  className,
}: TopbarProps) => {
  const labels = useLabels('topbar', TOPBAR_LABELS, ownLabels);
  const shell = useShell();
  // Inside a Shell, the toggle follows the Shell's state, so a `sidebarCollapsed` set there
  // can't freeze it; outside, it needs the host's state and handler.
  const showToggle =
    sidebarCollapsed !== null &&
    (shell
      ? // Below `lg` the sidebar has no toggle of its own: the hamburger opens its drawer.
        shell.collapseControl === 'topbar' || shell.isMobile
      : sidebarCollapsed !== undefined && onCollapsedChange !== undefined);

  return (
    <header
      className={clsx(
        'flex h-[72px] items-center gap-3 border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] px-4 text-[var(--color-text-primary)]',
        '[transition:background-color_500ms_ease,border-color_500ms_ease]',
        className
      )}
    >
      {showToggle && (
        <SidebarToggle
          collapsed={shell ? undefined : (sidebarCollapsed ?? undefined)}
          onCollapsedChange={onCollapsedChange}
        />
      )}

      {brand && (!shell || shell.isMobile) && (
        <div className="flex min-w-0 shrink items-center">{brand}</div>
      )}

      {startActions}

      {pageTitle && (
        // Below `sm` the page shows its own title: the Topbar keeps the width for actions.
        // A long title is cut before the search is: it gives way 8 times faster.
        <TitleTag className="hidden truncate text-lg font-semibold text-[var(--color-text-primary)] sm:block sm:shrink-[8]">
          <bdi>{pageTitle}</bdi>
        </TitleTag>
      )}

      {/* Center: stretches */}
      {/* From `sm` up it asks for 12rem, so a long title or brand can't squeeze it to nothing. */}
      {center ? (
        <div className="min-w-0 shrink grow max-sm:basis-0 sm:basis-48">{center}</div>
      ) : (
        <div className="flex-1" />
      )}

      {/* End: actions */}
      {(endActions || moreActions) && (
        <div className="flex shrink-0 items-center gap-2">
          {moreActions && (
            <div className="sm:hidden">
              <Menu align="end">
                <Menu.Trigger
                  aria-label={labels.moreActions}
                  className={iconButtonClass({ variant: 'outline', size: 'lg' })}
                >
                  {/* In a span: the recipe's `[&>svg]:size-5` would stretch the icon past 16px. */}
                  <span className="flex">
                    <Ellipsis className="h-4 w-4" aria-hidden />
                  </span>
                </Menu.Trigger>
                <Menu.Content aria-label={labels.moreActions}>{moreActions}</Menu.Content>
              </Menu>
            </div>
          )}
          {endActions}
        </div>
      )}
    </header>
  );
};
