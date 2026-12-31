import { clsx } from 'clsx';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { Intent } from './intent';
import { Tooltip } from './Tooltip';

// A button has a name: its text, or here its `aria-label` or the elements `aria-labelledby` points at.
type Named =
  | {
      /** What the button does, since its icon does not say it. This or `aria-labelledby` is required. */
      'aria-label': string;
      'aria-labelledby'?: undefined;
    }
  | {
      'aria-label'?: undefined;
      /** Id of the element whose text names the button, in place of `aria-label`. */
      'aria-labelledby': string;
    };

export type IconButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'aria-label' | 'aria-labelledby'
> &
  Named & {
    /**
     * `ghost` (default): no frame, muted at rest. `outline`: a 1px border of `--color-border`, the
     * look of a top bar's controls.
     */
    variant?: 'ghost' | 'outline';
    /**
     * `md` (default) is a 32px box; `sm` is the dense control height (28px, following the density
     * setting), for a row that is already tight; `lg` is the 40px control height (36px in compact
     * density) around a 20px icon, the size of a top bar's controls.
     */
    size?: 'sm' | 'md' | 'lg';
    /**
     * `neutral` (default), or `danger`: also neutral at rest, red only on hover and focus, so a
     * list of delete buttons does not shout.
     */
    intent?: Extract<Intent, 'neutral' | 'danger'>;
    /**
     * A `Tooltip` on hover and keyboard focus. `true` shows the button's `aria-label`, so a sighted
     * user learns what the icon does (a button named by `aria-labelledby` has none to show: give it
     * a text); a text of its own says more, and is also read as the button's description. Default:
     * none.
     */
    tooltip?: boolean | ReactNode;
  };

const SIZE = {
  sm: 'h-ctrl-28 w-ctrl-28 [&>svg]:size-4',
  md: 'size-8 [&>svg]:size-4',
  lg: 'h-ctrl-40 w-ctrl-40 [&>svg]:size-5',
};

const FRAME = 'border border-[var(--color-border)]';

// Colours by variant, then intent: a variant sets its own text and hover, never one over another.
const LOOK = {
  ghost: {
    neutral:
      'text-[var(--color-text-muted)] hover:bg-black/5 hover:text-[var(--color-text-primary)] dark:hover:bg-white/10',
    danger:
      'text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-700 focus-visible:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-400 dark:focus-visible:text-red-400',
  },
  outline: {
    neutral: `${FRAME} text-[var(--color-text-secondary)] hover:bg-black/5 hover:text-[var(--color-text-primary)] dark:hover:bg-white/5`,
    danger: `${FRAME} text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-700 focus-visible:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-400 dark:focus-visible:text-red-400`,
  },
};

/**
 * The frame the 40px bordered controls had before `IconButton` took them over (the Tailwind gray
 * palette, not the semantic variables), for the few that keep it: the `sm` ThemeToggle and
 * AppearanceMenu, and a NotificationsPanel trigger that shows a wide count. Internal.
 */
export const GRAY_FRAME =
  'border border-gray-200 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white';
/** The same frame for a muted NotificationsPanel trigger: dimmer, with no hover. */
export const GRAY_FRAME_MUTED =
  'border border-gray-200 text-gray-400 transition-colors dark:border-gray-700 dark:text-gray-600';

/**
 * The classes of an `IconButton`, for a control that renders its own button. An `unstyled`
 * `Menu.Trigger` takes them to look like the `IconButton`s beside it:
 * `<Menu.Trigger aria-label="Actions" className={iconButtonClass({ size: 'sm' })}>`, with the
 * icon as its child, which they size.
 */
export const iconButtonClass = ({
  variant = 'ghost',
  size = 'md',
  intent = 'neutral',
}: Pick<IconButtonProps, 'variant' | 'size' | 'intent'> = {}) =>
  clsx(
    'focus-visible:focus-indicator flex shrink-0 items-center justify-center rounded-lg transition-colors',
    SIZE[size],
    LOOK[variant][intent]
  );

/**
 * IconButton — an icon-only control: the end of a row (mark as read, delete, star, remove) or a
 * top bar's button. A 32px box around a 16px icon, muted at rest, tinted on hover, with the focus
 * indicator; `outline` adds a frame, `lg` is the 40px box around a 20px icon. Its icon is its
 * child (any `svg` takes the size); the name is required, since there is no text.
 */
export const IconButton = ({
  variant,
  size,
  intent,
  tooltip,
  type = 'button',
  className,
  ref,
  ...rest
}: IconButtonProps) => {
  const button = (
    <button
      ref={ref}
      type={type}
      className={clsx(iconButtonClass({ variant, size, intent }), className)}
      {...rest}
    />
  );
  const name = rest['aria-label'];
  const content = tooltip === true ? name : tooltip === false ? undefined : tooltip;
  if (content === undefined || content === null || content === '') return button;
  // A tooltip that shows the name is not linked as the description: the name would be read twice.
  return (
    <Tooltip content={content} describeTrigger={content !== name}>
      {button}
    </Tooltip>
  );
};
