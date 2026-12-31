import { clsx } from 'clsx';
import type { ElementType, ReactNode } from 'react';
import type { DataAttributes } from './dataAttributes';
import type { Intent } from './intent';

/**
 * A badge's color: an `Intent`, or `violet`, a category color that carries no meaning of its own
 * (a kind of entry, a demo mark), as `EventCalendar`'s violet.
 */
export type BadgeIntent = Intent | 'violet';

export type BadgeSize = 'sm' | 'md' | 'lg';
export type BadgeShape = 'pill' | 'rounded';
export type BadgeAppearance = 'light' | 'solid' | 'outline' | 'dot';

/** Its `data-*` attributes (`data-testid`, a mark an app finds the badge by) go on the badge. */
export type BadgeProps = DataAttributes & {
  /** The text of the badge. */
  children: ReactNode;
  /**
   * Color of the badge: one of the six intents, or `violet`, a category color with no meaning of
   * its own. Default `neutral`.
   */
  intent?: BadgeIntent;
  /** `sm`, `md` (default) or `lg`, the largest, for a badge that has to carry weight next to a heading. */
  size?: BadgeSize;
  /** Corners. `pill` (default) is fully rounded; `rounded` is a rounded rectangle (`rounded-md`), for a tag-like badge. */
  shape?: BadgeShape;
  /**
   * Visual style. `light` (default) = soft tinted bg + colored text. `solid` =
   * filled bg: white text, dark text on the bright `success` and `warning` fills. `outline` =
   * no fill, a colored border and text. `dot` = no fill, neutral text led by a dot of the
   * intent color: for a status in a dense list, where a filled pill would shout.
   */
  appearance?: BadgeAppearance;
  /** Optional Lucide icon. */
  icon?: ElementType;
  /** `start` leads the label, `end` follows it. Both follow the reading direction. Default `start`. */
  iconPosition?: 'start' | 'end';
  className?: string;
};

const INTENT_LIGHT: Record<BadgeIntent, string> = {
  // A translucent fill, not gray-800: the badge sits on gray-800 cards and panels, where a gray-800
  // fill vanished.
  neutral: 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300',
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400',
  success: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  danger: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  violet: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
};

const INTENT_OUTLINE: Record<BadgeIntent, string> = {
  neutral: 'border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300',
  brand: 'border-brand-300 text-brand-700 dark:border-brand-500/50 dark:text-brand-400',
  success: 'border-green-300 text-green-700 dark:border-green-500/50 dark:text-green-400',
  warning: 'border-amber-300 text-amber-700 dark:border-amber-500/50 dark:text-amber-400',
  danger: 'border-red-300 text-red-700 dark:border-red-500/50 dark:text-red-400',
  info: 'border-blue-300 text-blue-700 dark:border-blue-500/50 dark:text-blue-400',
  violet: 'border-violet-300 text-violet-700 dark:border-violet-500/50 dark:text-violet-400',
};

const DOT_COLOR: Record<BadgeIntent, string> = {
  neutral: 'bg-gray-400 dark:bg-gray-500',
  brand: 'bg-brand-500',
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  violet: 'bg-violet-500',
};

// Every text reaches 4.5:1 in the four themes. Ribbon, NotificationsPanel and
// StatefulSaveButton use the same fill per intent.
const INTENT_SOLID: Record<BadgeIntent, string> = {
  neutral: 'bg-gray-600 text-white',
  brand: 'bg-brand-500 text-white',
  success: 'bg-green-500 text-gray-900',
  warning: 'bg-amber-500 text-gray-900',
  danger: 'bg-red-600 text-white',
  info: 'bg-blue-600 text-white',
  violet: 'bg-violet-600 text-white',
};

const SIZE_CLASS: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-3xs gap-1',
  md: 'px-2 py-0.5 text-xs gap-1.5',
  lg: 'px-3 py-1 text-sm gap-1.5',
};

const SHAPE_CLASS: Record<BadgeShape, string> = {
  pill: 'rounded-full',
  rounded: 'rounded-md',
};

const ICON_SIZE: Record<BadgeSize, string> = {
  sm: 'h-2.5 w-2.5',
  md: 'h-3 w-3',
  lg: 'h-3.5 w-3.5',
};

export const Badge = ({
  children,
  intent = 'neutral',
  size = 'md',
  shape = 'pill',
  appearance = 'light',
  icon: Icon,
  iconPosition = 'start',
  className,
  ...data
}: BadgeProps) => {
  const intentClass =
    appearance === 'solid'
      ? INTENT_SOLID[intent]
      : appearance === 'outline'
        ? clsx('border', INTENT_OUTLINE[intent])
        : appearance === 'dot'
          ? 'border border-gray-200 text-gray-700 dark:border-gray-700 dark:text-gray-300'
          : INTENT_LIGHT[intent];
  const iconClass = ICON_SIZE[size];
  return (
    <span
      {...data}
      className={clsx(
        'inline-flex items-center font-semibold',
        SHAPE_CLASS[shape],
        intentClass,
        SIZE_CLASS[size],
        className
      )}
    >
      {appearance === 'dot' && (
        <span
          aria-hidden
          className={clsx('h-1.5 w-1.5 shrink-0 rounded-full', DOT_COLOR[intent])}
        />
      )}
      {Icon && iconPosition === 'start' && (
        <Icon className={clsx('shrink-0', iconClass)} aria-hidden />
      )}
      <bdi>{children}</bdi>
      {Icon && iconPosition === 'end' && (
        <Icon className={clsx('shrink-0', iconClass)} aria-hidden />
      )}
    </span>
  );
};
