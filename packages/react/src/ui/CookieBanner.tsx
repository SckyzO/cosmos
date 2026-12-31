import { clsx } from 'clsx';
import { Cookie } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { useControllableState } from '../hooks/useControllableState';
import { useExitTransition } from '../hooks/useExitTransition';
import { useLabels } from '../labels/labelsContext';
import { Button } from './Button';
import { COOKIE_BANNER_LABELS, type CookieBannerLabels } from './labels';

export type CookieBannerPosition = 'bottom' | 'top' | 'floating';

// Where the banner waits out of sight: past the edge it is fixed to, along the block axis. It rises
// (or drops) in from there as it fades in, and leaves the same way. `starting:` gives it the same
// place on its first frame, so it comes in when it mounts, not only when it is shown again.
const AWAY: Record<CookieBannerPosition, { rest: string; first: string }> = {
  bottom: { rest: 'translate-y-full', first: 'starting:translate-y-full' },
  top: { rest: '-translate-y-full', first: 'starting:-translate-y-full' },
  // It floats 1rem off the edge: the whole of that gap goes too.
  floating: {
    rest: 'translate-y-[calc(100%_+_1rem)]',
    first: 'starting:translate-y-[calc(100%_+_1rem)]',
  },
};

export type CookieBannerProps = {
  /** Whether the banner shows, when controlled. */
  open?: boolean;
  /**
   * Whether the banner shows at first, when uncontrolled. It remembers no answer: pass `false` once
   * the app has one.
   */
  defaultOpen?: boolean;
  /** Called with `false` after Accept or Deny. Settings does not close the banner. */
  onOpenChange?: (open: boolean) => void;
  /**
   * `bottom` and `top` run along that edge of the window, `floating` is a card above the bottom
   * one.
   */
  position?: CookieBannerPosition;
  /** Default `labels.title`, 'We use cookies'. Empty, the banner has no title. */
  title?: string;
  /**
   * Accessible name of the dialog, for a banner with no `title` to name it. With a `title`, the
   * dialog is named after it and this is unnecessary.
   */
  ariaLabel?: string;
  /** What the cookies are for, under the title. */
  message: ReactNode;
  /** Render the Settings button. Hidden if no handler. */
  onSettings?: () => void;
  /** Render the Deny All button. Hidden if no handler. */
  onDeny?: () => void;
  /** Required Accept handler — primary action. */
  onAccept: () => void;
  /** Show the Cookie icon next to the title. Default `true`. */
  showIcon?: boolean;
  /** The texts it writes, over `LabelsProvider`'s `cookieBanner` and the English defaults. */
  labels?: Partial<CookieBannerLabels>;
  className?: string;
};

export const CookieBanner = ({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  position = 'bottom',
  title: titleProp,
  ariaLabel,
  message,
  onSettings,
  onDeny,
  onAccept,
  showIcon = true,
  labels: ownLabels,
  className,
}: CookieBannerProps) => {
  const labels = useLabels('cookieBanner', COOKIE_BANNER_LABELS, ownLabels);
  const title = titleProp ?? labels.title;
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'CookieBanner.open',
  });

  // Once closed, the banner stays until it has left; at once when nothing animates (durations at 0).
  const ref = useRef<HTMLDivElement>(null);
  const present = useExitTransition(open, ref);

  const handleAccept = () => {
    onAccept();
    setOpen(false);
  };
  const handleDeny = () => {
    onDeny?.();
    setOpen(false);
  };
  const handleSettings = () => {
    onSettings?.();
    // Settings doesn't auto-close — typically opens a sub-modal.
  };

  if (!present) return null;

  const positionClass: Record<CookieBannerPosition, string> = {
    bottom: 'fixed inset-x-0 bottom-0 border-t',
    top: 'fixed inset-x-0 top-0 border-b',
    floating: 'fixed inset-x-0 bottom-4 mx-auto max-w-3xl rounded-2xl border shadow-xl',
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={ariaLabel ?? (title || undefined)}
      // Leaving, it is out of the way: no focus, no clicks, and out of the accessibility tree.
      inert={!open}
      className={clsx(
        'z-50 border-gray-200 bg-white p-4 transition-[opacity,translate] dark:border-gray-700 dark:bg-gray-900',
        positionClass[position],
        // In over the base duration easing out, out over the shorter exit easing in.
        open
          ? clsx(
              'translate-none opacity-100 duration-(--cosmos-motion-base) ease-(--cosmos-ease-out) starting:opacity-0',
              AWAY[position].first
            )
          : clsx(
              'pointer-events-none opacity-0 duration-(--cosmos-motion-exit-lg) ease-(--cosmos-ease-in)',
              AWAY[position].rest
            ),
        className
      )}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {showIcon && <Cookie className="text-brand-500 mt-0.5 h-5 w-5 shrink-0" aria-hidden />}
          <div className="min-w-0 flex-1">
            {title && (
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                <bdi>{title}</bdi>
              </p>
            )}
            <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">{message}</div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {onSettings && (
            <Button variant="ghost" size="sm" onClick={handleSettings}>
              {labels.settings}
            </Button>
          )}
          {onDeny && (
            <Button variant="secondary" size="sm" onClick={handleDeny}>
              {labels.deny}
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={handleAccept}>
            {labels.accept}
          </Button>
        </div>
      </div>
    </div>
  );
};
