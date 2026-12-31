import { clsx } from 'clsx';
import { Check, Copy, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ComponentPropsWithRef } from 'react';
import { useLabels } from '../labels/labelsContext';
import {
  BUTTON_ICON_SIZE,
  buttonClass,
  type ButtonIntent,
  type ButtonSize,
  type ButtonVariant,
} from './Button';
import { copyText } from './copyText';
import { CLIPBOARD_LABELS, type ClipboardLabels } from './labels';

export type ClipboardVariant = 'icon' | 'button';
export type ClipboardSize = 'sm' | 'md';

// The looks of `Button` are for the labelled button, and bring its seven sizes.
type ClipboardLook =
  | {
      /** `icon` (default) → square icon-only button. `button` → icon + label. */
      variant?: ClipboardVariant;
      buttonVariant?: undefined;
      intent?: undefined;
      /** `sm` (28px, the default) or `md` (36px). */
      size?: ClipboardSize;
    }
  | {
      /** `button` → icon + label. The icon-only button has no `buttonVariant`. */
      variant: 'button';
      /**
       * Draws the labelled button as a `Button` of this `variant`: `primary` when copying is the main
       * action of a dialog. It takes its colours, height, corner, press and disabled look, and the
       * icons take the colour of the text. Excludes `floating` and `plain`. Left out, the button is
       * gray with a border.
       */
      buttonVariant: ButtonVariant;
      /** The `intent` of that `Button`. Default `brand`. */
      intent?: ButtonIntent;
      /** The seven sizes of `Button`, `xs` (28px) to `3xl` (64px). Default `sm` (32px). */
      size?: ButtonSize;
      floating?: false;
      plain?: false;
    };

type ClipboardBaseProps = Omit<ComponentPropsWithRef<'button'>, 'onCopy' | 'onError'> & {
  /** Text written to the clipboard on click. */
  value: string;
  /** The texts it writes, over `LabelsProvider`'s `clipboard` and the English defaults. */
  labels?: Partial<ClipboardLabels>;
  /** Milliseconds the "copied" or "failed" state stays visible. Default 1500. */
  duration?: number;
  /** Fires after the value is copied, never when the copy failed. */
  onCopy?: (value: string) => void;
  /**
   * Fires when the copy failed: the browser has no clipboard (plain http) or refused it, and
   * `document.execCommand('copy')` failed too. The button already says so.
   */
  onError?: (error: unknown) => void;
  /**
   * Style for floating on top of a code block (translucent bg, hover-revealed
   * via parent's `group` class). Pair with a `group` parent and absolute
   * positioning. Default `false`.
   */
  floating?: boolean;
  /**
   * No border and no fill, a muted icon with a tint on hover: for a row of actions (the copy
   * button of a chat reply). The `copied` check turns green. Ignored with `floating`. Default
   * `false`.
   */
  plain?: boolean;
};

export type ClipboardProps = ClipboardBaseProps & ClipboardLook;

const SIZE_ICON: Record<ClipboardSize, { box: string; icon: string }> = {
  sm: { box: 'h-ctrl-28 w-ctrl-28', icon: 'h-3.5 w-3.5' },
  md: { box: 'h-ctrl-36 w-ctrl-36', icon: 'h-4 w-4' },
};

const SIZE_BUTTON: Record<ClipboardSize, string> = {
  sm: 'h-ctrl-28 px-2 text-xs gap-1.5',
  md: 'h-ctrl-36 px-3 text-sm gap-2',
};

type CopyStatus = 'idle' | 'copied' | 'failed';

// The icons share one cell, so the button keeps its size and the label its place. Copy and check stay
// mounted and cross-fade, the cross is there only after a failure. All are hidden from assistive
// technology: the name is the label.
const FADE = 'transition-opacity duration-(--cosmos-motion-fast) ease-(--cosmos-ease-out)';

const CopyIcons = ({
  status,
  size,
  checkClass,
  crossClass,
}: {
  status: CopyStatus;
  size: string;
  checkClass?: string;
  crossClass?: string;
}) => (
  <span className="inline-grid shrink-0 place-items-center *:col-start-1 *:row-start-1">
    <Copy className={clsx(size, FADE, status !== 'idle' && 'opacity-0')} aria-hidden />
    <Check
      className={clsx(size, FADE, checkClass, status !== 'copied' && 'opacity-0')}
      aria-hidden
    />
    {status === 'failed' && <X className={clsx(size, crossClass)} aria-hidden />}
  </span>
);

// The text of a labelled button. `copy` and `copied` share one cell, the one not shown `invisible`
// (out of the name too), so the button is as wide in both states. A failure is rare: its text takes
// no room at rest, and may widen the button.
const CopyText = ({ status, labels }: { status: CopyStatus; labels: ClipboardLabels }) => (
  <span className="inline-grid text-start whitespace-nowrap *:col-start-1 *:row-start-1">
    <span className={clsx(status !== 'idle' && 'invisible')}>{labels.copy}</span>
    <span className={clsx(status !== 'copied' && 'invisible')}>{labels.copied}</span>
    {status === 'failed' && <span>{labels.failed}</span>}
  </span>
);

export function Clipboard({
  value,
  variant = 'icon',
  buttonVariant,
  intent,
  size = 'sm',
  labels: ownLabels,
  duration = 1500,
  onCopy,
  onError,
  floating = false,
  plain = false,
  className,
  onClick,
  ref,
  ...rest
}: ClipboardProps) {
  const labels = useLabels('clipboard', CLIPBOARD_LABELS, ownLabels);
  // `run` counts the copies, so that a second failure in a row is a new alert.
  const [{ status, run }, setState] = useState<{ status: CopyStatus; run: number }>({
    status: 'idle',
    run: 0,
  });
  const timeoutRef = useRef<number | null>(null);
  const mounted = useRef(false);

  const show = useCallback(
    (next: 'copied' | 'failed') => {
      if (!mounted.current) return;
      setState((previous) => ({ status: next, run: previous.run + 1 }));
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(
        () => setState((previous) => ({ ...previous, status: 'idle' })),
        duration
      );
    },
    [duration]
  );

  const handleClick = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      try {
        await copyText(value, e.currentTarget);
      } catch (error) {
        show('failed');
        onError?.(error);
        return;
      }
      // Out of the `try`: an error thrown by the app's own callback is not a failed copy.
      show('copied');
      onCopy?.(value);
    },
    [value, show, onClick, onCopy, onError]
  );

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const flatStyle = plain && !floating;
  const baseClass = floating
    ? 'border border-gray-200 bg-white/90 text-gray-500 opacity-0 transition-opacity group-hover:opacity-100 hover:text-gray-700 focus-visible:opacity-100 focus-visible:focus-indicator dark:border-gray-700 dark:bg-gray-800/90 dark:text-gray-400 dark:hover:text-gray-200'
    : flatStyle
      ? 'text-[var(--color-text-muted)] transition-colors hover:bg-gray-100 hover:text-[var(--color-text-primary)] focus-visible:focus-indicator dark:hover:bg-gray-800'
      : 'border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50 focus-visible:focus-indicator dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700';

  const isIcon = variant === 'icon';
  // Without `buttonVariant`, the type only takes the two sizes of `Clipboard`.
  const ownSize = size as ClipboardSize;

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={isIcon ? labels[status === 'idle' ? 'copy' : status] : undefined}
        onClick={handleClick}
        className={
          buttonVariant
            ? clsx(buttonClass({ variant: buttonVariant, intent, size }), className)
            : clsx(
                'inline-flex items-center justify-center',
                isIcon
                  ? [flatStyle ? 'rounded-lg' : 'rounded-md', SIZE_ICON[ownSize].box]
                  : ['rounded-md font-medium', SIZE_BUTTON[ownSize]],
                baseClass,
                className
              )
        }
        {...rest}
      >
        {buttonVariant ? (
          // The colour of the text, the one that is legible on every fill: a green check is lost on
          // the accent, a red cross on red.
          <CopyIcons status={status} size={BUTTON_ICON_SIZE[size]} />
        ) : (
          <CopyIcons
            status={status}
            size={SIZE_ICON[ownSize].icon}
            checkClass={flatStyle ? 'text-green-600 dark:text-green-400' : 'text-green-500'}
            crossClass="text-red-600 dark:text-red-400"
          />
        )}
        {!isIcon && <CopyText status={status} labels={labels} />}
      </button>
      {/* Mounted only for a failure: a sibling at rest would change the layouts that count them. */}
      {status === 'failed' && (
        <span key={run} role="alert" className="sr-only">
          {labels.failed}
        </span>
      )}
    </>
  );
}
