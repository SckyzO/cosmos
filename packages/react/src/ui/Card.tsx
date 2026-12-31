import { clsx } from 'clsx';
import { createContext, useContext } from 'react';
import type { ImgHTMLAttributes, ReactNode } from 'react';
import { CARD_LIFT_WITHIN } from './cardLift';
import type { Intent } from './intent';
import { INTENT_BORDER, INTENT_TINT } from './intentSurface';

export type CardProps = {
  /** The content: anything, or `Card.Image`, `Card.Header`, `Card.Body` and `Card.Footer`. */
  children: ReactNode;
  className?: string;
  /**
   * Inner padding: `none`, `sm` (12px), `md` (16px, default) or `lg` (24px). `Card.Header`,
   * `Card.Body` and `Card.Footer` pad themselves, so pair them with `none`.
   */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /**
   * The card rises 2px with a soft shadow under the pointer, and on keyboard focus when it holds a
   * link or a button, and shows the pointer cursor. Wrap it in your router's Link, or put one in it.
   */
  interactive?: boolean;
  /**
   * When `true`, the card is flush with the viewport edges on mobile
   * (no rounded corners, no horizontal margins) and switches to rounded
   * + bordered at the `sm` breakpoint and above.
   */
  edgeToEdgeMobile?: boolean;
  /**
   * `vertical` (default) stacks the parts. `horizontal` puts a `Card.Image` in a fixed-width
   * column at the start and the rest after it from the `sm` breakpoint, and stacks them
   * below it.
   */
  orientation?: CardOrientation;
  /**
   * The meaning of the card, as a tone: its border in the intent's color and its background a tint
   * of it, mixed into the theme's panel, as a `tinted` `SectionCard`'s; the dividers of
   * `Card.Header` and `Card.Footer` take the border's color. For a line of parts that carries a
   * state (a next step, a run under way); a single message is an `AlertBanner`. The card says
   * nothing to assistive technology: say the meaning in its text. Default none: the plain card.
   */
  intent?: Intent;
};

export type CardOrientation = 'vertical' | 'horizontal';

// `Card.Image` sizes itself by the orientation of the card around it.
const OrientationContext = createContext<CardOrientation>('vertical');

// The dividers of `Card.Header` and `Card.Footer`: the plain border, or the intent's.
const RuleContext = createContext('border-[var(--color-border)]');

const PADDING_CLASS = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
} as const;

const Root = ({
  children,
  className,
  padding = 'md',
  interactive = false,
  edgeToEdgeMobile = false,
  orientation = 'vertical',
  intent,
}: CardProps) => (
  <OrientationContext value={orientation}>
    <RuleContext value={intent ? INTENT_BORDER[intent] : 'border-[var(--color-border)]'}>
      <div
        className={clsx(
          // Cuts at the corners without being a scroll container, so a sticky header inside holds to
          // the page. What a scroll container also does is said here: it shrinks under its content
          // in a flex or grid parent, and holds its floats and margins. At no specificity, so that
          // any utility of the app's wins (`flex`, `min-w-(--x)`), whatever its order in the CSS.
          'overflow-clip [:where(&)]:flow-root [:where(&)]:min-h-0 [:where(&)]:min-w-0',
          // The outline is one step stronger in dark, where the theme's border fades into the page;
          // the dividers of Header and Footer keep the plain border. With an intent, the border and
          // the tint are the intent's.
          intent
            ? [INTENT_BORDER[intent], INTENT_TINT[intent]]
            : 'border-[var(--card-border)] bg-[var(--color-bg-panel)] [--card-border:var(--color-border)] dark:[--card-border:var(--color-gray-600)]',
          edgeToEdgeMobile ? 'border-y sm:rounded-2xl sm:border' : 'rounded-2xl border',
          interactive && [
            'has-focus-visible:focus-indicator cursor-pointer transition-all',
            CARD_LIFT_WITHIN,
          ],
          orientation === 'horizontal' && 'flex flex-col sm:flex-row',
          PADDING_CLASS[padding],
          className
        )}
      >
        {children}
      </div>
    </RuleContext>
  </OrientationContext>
);

const Header = ({
  children,
  className,
}: {
  /** The title at the start of the line, and what goes at its end. */
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={clsx(
      'flex items-center justify-between border-b px-4 py-3',
      useContext(RuleContext),
      className
    )}
  >
    {children}
  </div>
);

const Body = ({
  children,
  className,
}: {
  /** The content of the card. */
  children: ReactNode;
  className?: string;
}) => <div className={clsx('p-4', className)}>{children}</div>;

const Footer = ({
  children,
  className,
}: {
  /** What goes at the end of the last line, usually the buttons. */
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={clsx(
      'flex items-center justify-end gap-2 border-t px-4 py-3',
      useContext(RuleContext),
      className
    )}
  >
    {children}
  </div>
);

// ── Image ────────────────────────────────────────────────────────────────────

export type CardImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  /** Aspect ratio class (Tailwind). Default `aspect-video`. */
  aspectRatio?: string;
  /** Wrapper className (the `<img>` is inside). */
  wrapperClassName?: string;
};

const Image = ({
  aspectRatio = 'aspect-video',
  wrapperClassName,
  className,
  alt,
  ...rest
}: CardImageProps) => {
  const horizontal = useContext(OrientationContext) === 'horizontal';
  return (
    <div
      className={clsx(
        'overflow-hidden bg-gray-100 dark:bg-gray-800',
        // Horizontal: full width while stacked, a fixed column from `sm`.
        horizontal ? 'sm:w-40 sm:shrink-0' : 'w-full',
        aspectRatio,
        wrapperClassName
      )}
    >
      <img alt={alt} className={clsx('h-full w-full object-cover', className)} {...rest} />
    </div>
  );
};

export const Card = Object.assign(Root, { Header, Body, Footer, Image });
