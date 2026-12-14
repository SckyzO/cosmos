import { clsx } from 'clsx';
import type { ButtonHTMLAttributes, ElementType, ReactNode, Ref } from 'react';
import { BUTTON_ICON_SIZE, buttonClass } from './buttonClass';
import type { Intent } from './intent';

/**
 * Emphasis: how loud the button is. Its color is the `intent`. `link` is the quietest: an action
 * that looks like a link (see `ButtonProps.variant`).
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'link';
/**
 * Meaning: the accent (`brand`, default), a confirmed outcome (`success`), a caution (`warning`)
 * or a destructive action (`danger`).
 */
export type ButtonIntent = Extract<Intent, 'brand' | 'success' | 'warning' | 'danger'>;
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
/**
 * Corner radius shape. Default `rounded` (TUI default `rounded-md`).
 * Use `pill` for fully-rounded (TUI "Rounded primary/secondary"), and
 * `circle` (round) or `square` (`rounded-lg`) for an icon-only button as wide as it is tall
 * (TUI "Circular"). An icon-only button needs an `aria-label`. `variant="link"` has no box,
 * so it ignores the shape.
 */
export type ButtonShape = 'rounded' | 'pill' | 'circle' | 'square';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /**
   * Emphasis. Default `primary`. `link` is an action that looks like a link: underlined text with
   * no fixed height, padding or margin, so `size` only sets the text size. There is no neutral
   * `link` (`ghost` is the gray one), and `Link` stays the anchor for navigation.
   */
  variant?: ButtonVariant;
  /**
   * Meaning. Default `brand`: the accent on `primary`, `soft` and `link`, the neutral gray on
   * `secondary` and `ghost`. `success` turns any variant green, `warning` amber, `danger` red.
   */
  intent?: ButtonIntent;
  /**
   * Seven steps, `xs` (28px) to `3xl` (64px), `md` (36px) by default. The height follows
   * `data-density`: 4px less in `compact`, 4px more in `comfortable`.
   */
  size?: ButtonSize;
  shape?: ButtonShape;
  icon?: ElementType;
  /** `start` leads the label, `end` follows it. Both follow the reading direction. Default `start`. */
  iconPosition?: 'start' | 'end';
  loading?: boolean;
  children?: ReactNode;
  /** Ref to the `<button>`. */
  ref?: Ref<HTMLButtonElement>;
};

/**
 * Button — the action control. While pressed it sits 1px lower and comes back in
 * `--cosmos-motion-exit`; a `disabled` or `loading` button, and the `link` variant (no box to
 * push), stay still. Every component that renders a `Button` (`StatefulSaveButton`, the modals'
 * actions, the forms) presses the same way.
 */
export const Button = ({
  variant = 'primary',
  intent = 'brand',
  size = 'md',
  shape = 'rounded',
  icon: Icon,
  iconPosition = 'start',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ref,
  ...rest
}: ButtonProps) => (
  <button
    ref={ref}
    type={type}
    disabled={disabled || loading}
    className={clsx(buttonClass({ variant, intent, size, shape }), className)}
    {...rest}
  >
    {Icon && iconPosition === 'start' && !loading && (
      <Icon className={clsx('shrink-0', BUTTON_ICON_SIZE[size])} />
    )}
    {loading && (
      <span
        aria-hidden
        className={clsx(
          'shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent',
          BUTTON_ICON_SIZE[size]
        )}
      />
    )}
    {children}
    {Icon && iconPosition === 'end' && !loading && (
      <Icon className={clsx('shrink-0', BUTTON_ICON_SIZE[size])} />
    )}
  </button>
);
