import { clsx } from 'clsx';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import { INTENT_ICON_SIZE, INTENT_STYLE, type Intent } from './intent';
import { ALERT_BANNER_LABELS, type AlertBannerLabels } from './labels';
import { MESSAGE_ROOM, TEXT_ROOM } from './textRoom';

export type AlertBannerIntent = Extract<Intent, 'success' | 'danger' | 'warning' | 'info'>;
export type AlertBannerAppearance = 'tinted' | 'accent';
export type AlertBannerBodyTone = 'intent' | 'neutral';

export type AlertBannerProps = {
  /** Color and icon of the banner. Default `info`. */
  intent?: AlertBannerIntent;
  /**
   * Surface. `tinted` (default) = a full border and the tinted background. `accent` = the same
   * background with a 4px edge at the start of the line in the intent color and no other border.
   */
  appearance?: AlertBannerAppearance;
  /** Bold first line. The icon aligns with it instead of centering on the whole banner. */
  title?: ReactNode;
  /**
   * Color of the body under the `title`. `intent` (default) = the intent color, as the title.
   * `neutral` = gray, while the title keeps the intent color: for a long body. Without a `title`
   * the body is the only line and keeps the intent color.
   */
  bodyTone?: AlertBannerBodyTone;
  /** The message, under the `title` when there is one. */
  children: ReactNode;
  /**
   * Element around `children`. `p` (default) holds text and inline elements only. `div` holds
   * anything: a paragraph of its own, a list, a live line with its button. It looks the same.
   */
  bodyAs?: 'p' | 'div';
  /**
   * Slot at the end of the line: a Link or a Button. It goes under the message in a banner too
   * narrow for the two.
   */
  action?: ReactNode;
  /** Shows a close button that calls this. The host removes the banner. */
  onDismiss?: () => void;
  /**
   * How assistive technology announces the banner. `alert` (default) interrupts what is being
   * read, for a problem the user has to deal with. `status` waits until the reader is idle, for a
   * state the page reports (a backup done, a maintenance window). `none` announces nothing: for a
   * notice read with what it sits in (a dialog), whose text may change, or a body that holds a live
   * region of its own.
   */
  role?: 'alert' | 'status' | 'none';
  /** The texts it writes (the close button), over `LabelsProvider`'s `alertBanner` and the English defaults. */
  labels?: Partial<AlertBannerLabels>;
  /** Classes added to the banner. */
  className?: string;
};

export const AlertBanner = ({
  intent = 'info',
  appearance = 'tinted',
  title,
  bodyTone = 'intent',
  children,
  bodyAs: Body = 'p',
  action,
  onDismiss,
  role = 'alert',
  labels: ownLabels,
  className,
}: AlertBannerProps) => {
  const labels = useLabels('alertBanner', ALERT_BANNER_LABELS, ownLabels);
  const v = INTENT_STYLE[intent];
  const Icon = v.icon;
  const hasTitle = title !== undefined && title !== null && title !== false;
  const bodyText = hasTitle && bodyTone === 'neutral' ? INTENT_STYLE.neutral.text : v.text;
  return (
    <div
      // A `<div>` has no role to take away: `none` leaves the attribute out.
      role={role === 'none' ? undefined : role}
      className={clsx(
        'flex gap-3 rounded-lg px-5 py-3.5',
        hasTitle ? 'items-start' : 'items-center',
        appearance === 'accent' ? ['border-s-4', v.edge, v.fill] : ['border', v.surface],
        className
      )}
    >
      <Icon
        className={clsx(INTENT_ICON_SIZE.inline, 'shrink-0', hasTitle && 'mt-0.5', v.iconColor)}
      />
      <div
        className={clsx(
          'flex min-w-0 flex-1 flex-wrap gap-x-3 gap-y-2',
          hasTitle ? 'items-start' : 'items-center'
        )}
      >
        <div className="min-w-0 flex-auto">
          {hasTitle && (
            <p className={clsx('text-sm font-semibold', MESSAGE_ROOM, v.text)}>
              <bdi>{title}</bdi>
            </p>
          )}
          <Body
            className={clsx(
              'text-sm',
              hasTitle ? ['mt-0.5 font-normal', TEXT_ROOM] : ['font-medium', MESSAGE_ROOM],
              bodyText
            )}
          >
            {children}
          </Body>
        </div>
        {action && <div className="max-w-full shrink-0">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label={labels.dismiss}
          onClick={() => onDismiss()}
          className={clsx(
            'focus-visible:focus-indicator h-ctrl-28 w-ctrl-28 -my-1 -me-2 flex shrink-0 items-center justify-center rounded-md opacity-60 transition-colors hover:bg-black/5 hover:opacity-100 focus-visible:opacity-100 dark:hover:bg-white/10',
            v.text
          )}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
