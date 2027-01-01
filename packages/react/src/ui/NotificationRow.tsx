import { clsx } from 'clsx';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { ComponentPropsWithRef, ComponentType, ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import { Badge } from './Badge';
import { dataAttributesOf } from './dataAttributes';
import type { Intent } from './intent';
import { NOTIFICATION_ROW_LABELS, type NotificationRowLabels } from './labels';

export type NotificationRowIntent = Extract<Intent, 'danger' | 'warning' | 'info' | 'success'>;

const INTENT_META: Record<
  NotificationRowIntent,
  { icon: ComponentType<{ className?: string }>; color: string; chipBg: string }
> = {
  danger: {
    icon: XCircle,
    color: 'text-red-500 dark:text-red-400',
    chipBg: 'bg-red-500/15 dark:bg-red-500/20',
  },
  warning: {
    icon: AlertTriangle,
    color: 'text-amber-500 dark:text-amber-400',
    chipBg: 'bg-amber-500/15 dark:bg-amber-500/20',
  },
  info: {
    icon: Info,
    color: 'text-blue-500 dark:text-blue-400',
    chipBg: 'bg-blue-500/15 dark:bg-blue-500/20',
  },
  success: {
    icon: CheckCircle2,
    color: 'text-green-600 dark:text-green-400',
    chipBg: 'bg-green-500/15 dark:bg-green-500/20',
  },
};

// Monitoring vocabulary on the badge: the label is data-facing, the prop is not.
const BADGE_LABEL = {
  danger: 'crit',
  warning: 'warn',
  info: 'info',
  success: 'ok',
} as const satisfies Record<NotificationRowIntent, keyof NotificationRowLabels>;

export type NotificationRowProps = ComponentPropsWithRef<'button'> & {
  /** Color of the chip and the badge, and the icon unless `icon` replaces it. */
  intent: NotificationRowIntent;
  /**
   * Icon of the chip, in place of the one `intent` picks (a comment, an invoice, a deploy). The
   * chip keeps the color of the intent.
   */
  icon?: ComponentType<{ className?: string }>;
  /** What happened, cut to one line. */
  title: string;
  /** A muted line under the title, cut to one line. */
  subtitle?: string;
  /** Small mono caption shown below the subtitle (e.g. check id, error code). */
  caption?: string;
  /** When the notification happened, as a line under the text (e.g. "2 min ago"). */
  time?: ReactNode;
  /** Not read yet: a dot before the title and a tinted row. Default false. */
  unread?: boolean;
  /**
   * Whether the row opens something. Pass `false` for a notification with nothing to open ("The
   * service answers again"): the row is then a `<div>`, with no tab stop and no hover, and not a
   * button a screen reader announces. Its `actions` still work. `onClick` and `ref` are not used
   * then; of the other props of the button, `id`, `style` and the `data-*` attributes go on the
   * row. Default `true`.
   */
  interactive?: boolean;
  /** Badge label at the end of the row. If omitted, derived from `intent` (`labels`: CRIT/WARN/INFO/OK). */
  badgeLabel?: string;
  /** The texts it writes, over `LabelsProvider`'s `notificationRow` and the English defaults. */
  labels?: Partial<NotificationRowLabels>;
  /**
   * Controls at the end of the row (mark as read, delete…): icon buttons named for their row
   * (`aria-label="Delete: {title}"`), or a menu. They come after the row's own button and are
   * siblings of it, never inside it, so each is a stop of its own for the keyboard and a click
   * on one is not a click on the row. With `actions` the row is a `<div>` around that button and
   * them: `className` styles the `<div>`, and `ref` and the other props stay on the button. They
   * line up with the badge, at the top of the row.
   */
  actions?: ReactNode;
};

/**
 * One notification, as a full-width button: a chip with its icon, the title, subtitle, caption
 * and time, and a badge. With `interactive={false}` it is a plain row, for a notification with
 * nothing to open. `NotificationsPanel.Item` is this row plus closing the panel; on a
 * notifications page, put it in your own list (`<ul>` and `<li>`) with the filters and paging
 * that page has.
 */
export function NotificationRow({
  intent,
  icon,
  title,
  subtitle,
  caption,
  time,
  unread = false,
  interactive = true,
  badgeLabel,
  actions,
  labels: ownLabels,
  className,
  ref,
  ...rest
}: NotificationRowProps) {
  const labels = useLabels('notificationRow', NOTIFICATION_ROW_LABELS, ownLabels);
  const meta = INTENT_META[intent];
  const Icon = icon ?? meta.icon;
  // The tint and the hover belong to the row, so that with `actions` they cover the actions too.
  // A row with nothing to open answers no pointer.
  const tint = clsx(
    unread && 'bg-brand-50/60 dark:bg-brand-500/10',
    interactive &&
      (unread
        ? 'hover:bg-brand-50 dark:hover:bg-brand-500/15'
        : 'hover:bg-gray-50 dark:hover:bg-white/5')
  );
  const content = (
    <>
      <div
        aria-hidden
        className={clsx(
          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
          meta.chipBg
        )}
      >
        <Icon className={clsx('h-4 w-4', meta.color)} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-white">
          {unread && (
            <>
              <span aria-hidden className="bg-brand-500 h-2 w-2 shrink-0 rounded-full" />
              <span className="sr-only">{labels.unread} </span>
            </>
          )}
          <span className="min-w-0 truncate">
            <bdi>{title}</bdi>
          </span>
        </p>
        {subtitle && (
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">
            <bdi>{subtitle}</bdi>
          </p>
        )}
        {caption && (
          <p className="text-3xs mt-0.5 truncate font-mono text-gray-500 dark:text-gray-400">
            <bdi>{caption}</bdi>
          </p>
        )}
        {time && (
          <p className="text-3xs mt-1 text-gray-500 dark:text-gray-400">
            <bdi>{time}</bdi>
          </p>
        )}
      </div>
      <Badge appearance="solid" intent={intent} size="sm" className="mt-0.5 shrink-0">
        {badgeLabel ?? labels[BADGE_LABEL[intent]]}
      </Badge>
    </>
  );
  const renderMain = (place: string) => {
    const mainClass = clsx('py-row-12 flex items-start gap-3 text-start', place);
    return interactive ? (
      <button
        ref={ref}
        type="button"
        className={clsx('focus-visible:focus-indicator focus-visible:ring-inset', mainClass)}
        {...rest}
      >
        {content}
      </button>
    ) : (
      <div id={rest.id} style={rest.style} {...dataAttributesOf(rest)} className={mainClass}>
        {content}
      </div>
    );
  };

  if (!actions) return renderMain(clsx('w-full px-4 transition-colors', tint, className));

  return (
    <div className={clsx('flex transition-colors', tint, className)}>
      {renderMain('min-w-0 flex-1 ps-4 pe-2')}
      {/*
        The actions sit on the badge's line, not on the middle of the row: the same top padding as
        the button, then a box as tall as the badge (its text line and its 2px of padding), which
        centres them. They hang past it, so a 32px button is centred on the badge. The glyph of the
        last one ends where the badge of a row without actions does (8px of gap and 8px in the box).
      */}
      <div className="py-row-12 flex shrink-0 items-start pe-2">
        <div className="mt-0.5 flex h-[calc(var(--text-3xs)*1.5+0.25rem)] items-center gap-1">
          {actions}
        </div>
      </div>
    </div>
  );
}
