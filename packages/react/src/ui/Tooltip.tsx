import { clsx } from 'clsx';
import { HelpCircle, Info } from 'lucide-react';
import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useLabels } from '../labels/labelsContext';
import { Kbd } from '../typography/Kbd';
import { TOOLTIP_Z } from './FloatingPanel';
import type { Intent } from './intent';
import { TOOLTIP_HELP_LABELS, type TooltipHelpLabels } from './labels';
import { onOverlayOpen, useOverlayLayer, usePortalContainer } from './overlayA11y';
import { modalAbove } from './overlayStack';
import { MARKS_ON_DARK_TIP } from './tipMarks';
import { useAnchorPosition, type AnchorSide } from '../hooks/useAnchorPosition';
import { useControllableState } from '../hooks/useControllableState';
import { useExitTransition } from '../hooks/useExitTransition';
import { useIsClient } from '../hooks/useIsClient';
import { useTopLayerHost } from '../hooks/useTopLayerHost';
import { mergeRefs } from './mergeRefs';

/** `start` and `end` are the sides of the line: `end` is the right of the trigger, its left under `dir="rtl"`. */
export type TooltipPosition = 'top' | 'bottom' | 'start' | 'end';
/** Surface of the tooltip. */
export type TooltipVariant = 'dark' | 'white';
/** Meaning of the tooltip: colors it over its surface. */
export type TooltipIntent = Extract<Intent, 'brand' | 'success' | 'warning' | 'danger'>;

// Gap between the trigger and the box, room for the arrow.
const OFFSET = 10;

// Where a tooltip never shown yet waits, invisible: it has no position before
// its trigger is first measured, and must exist for `aria-describedby`.
const UNPLACED: CSSProperties = { top: 0, insetInlineStart: 0 };

// Centered on the box, minus `--anchor-shift`: how far the box moved along its trigger to
// stay on screen, so the arrow keeps pointing at the trigger.
//
// Keyed by the side the box opened on as the screen sees it: the viewport flips it, the
// `--anchor-shift` is a distance to the right, and the arrow sits on the physical edge that
// faces the trigger. Those offsets stay physical (see `RTL_ALLOWED`), whatever the direction.
const arrowPosition = (side: AnchorSide): string => {
  switch (side) {
    case 'top':
      return 'top-full left-[calc(50%_-_var(--anchor-shift,0px))] -translate-x-1/2 -translate-y-1/2';
    case 'bottom':
      return 'bottom-full left-[calc(50%_-_var(--anchor-shift,0px))] -translate-x-1/2 translate-y-1/2';
    case 'left':
      return 'left-full top-[calc(50%_-_var(--anchor-shift,0px))] -translate-x-1/2 -translate-y-1/2';
    case 'right':
      return 'right-full top-[calc(50%_-_var(--anchor-shift,0px))] translate-x-1/2 -translate-y-1/2';
  }
};

// Where a hidden tooltip waits: 4px toward its trigger, on the side the box opened on (as the
// screen sees it, after any flip, so it mirrors in right to left on its own). It slides out to
// its place as it fades in, and back as it fades out.
const tuckedToward = (side: AnchorSide): string => {
  switch (side) {
    case 'top':
      return 'translate-y-1';
    case 'bottom':
      return '-translate-y-1';
    case 'left':
      return 'translate-x-1';
    case 'right':
      return '-translate-x-1';
  }
};

// The same place, as the one a tooltip comes on screen from: it was `display: none` until then.
const startingToward = (side: AnchorSide): string => {
  switch (side) {
    case 'top':
      return 'starting:translate-y-1';
    case 'bottom':
      return 'starting:-translate-y-1';
    case 'left':
      return 'starting:translate-x-1';
    case 'right':
      return 'starting:-translate-x-1';
  }
};

const VARIANT_BOX: Record<TooltipVariant, string> = {
  dark: `bg-gray-900 text-white shadow-[0_0_20px_rgba(0,0,0,0.35)] dark:bg-gray-700 ${MARKS_ON_DARK_TIP}`,
  white:
    'bg-white text-gray-700 border border-gray-200 shadow-[0_0_20px_rgba(0,0,0,0.15)] dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700',
};

const INTENT_BOX: Record<TooltipIntent, string> = {
  brand: 'bg-brand-500 text-white shadow-[0_0_20px_rgba(0,0,0,0.25)]',
  // Shades picked for 4.5:1 text contrast; amber is too light for white text.
  success: 'bg-green-700 text-white shadow-[0_0_20px_rgba(0,0,0,0.25)]',
  warning: 'bg-amber-400 text-gray-900 shadow-[0_0_20px_rgba(0,0,0,0.25)]',
  danger: 'bg-red-600 text-white shadow-[0_0_20px_rgba(0,0,0,0.25)]',
};

const VARIANT_ARROW: Record<TooltipVariant, string> = {
  dark: 'bg-gray-900 dark:bg-gray-700',
  white: 'bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-700',
};

const INTENT_ARROW: Record<TooltipIntent, string> = {
  brand: 'bg-brand-500',
  success: 'bg-green-700',
  warning: 'bg-amber-400',
  danger: 'bg-red-600',
};

export type TooltipProps = {
  /**
   * What the tooltip says. Text, or inline elements: a tooltip takes no focus, so a link or a
   * button in it is out of reach (use a `Popover`).
   */
  content: ReactNode;
  /**
   * The trigger. Give it one focusable element, a button or a link, so that the keyboard shows the
   * tooltip too.
   */
  children: ReactNode;
  /**
   * The side of the trigger it opens on; it goes to the other side when there is no room. `start`
   * and `end` follow the reading direction. Default `top`.
   */
  position?: TooltipPosition;
  /** Surface: `dark` (default) or `white`. Ignored while `intent` is set. */
  variant?: TooltipVariant;
  /** Colors the tooltip by meaning, over `variant`. Unset (default) keeps the plain surface. */
  intent?: TooltipIntent;
  /** Tailwind max-width class — default `max-w-xs` (320px) */
  maxWidth?: string;
  /** Keys shown after the content, e.g. `['⌘', 'S']`. */
  shortcut?: string[];
  /** Bold first line; `content` then reads as its explanation. */
  title?: ReactNode;
  /**
   * Lay the trigger's wrapper out as a block spanning its container, for a row that fills its
   * width (a collapsed sidebar item), instead of hugging the trigger inline. Default `false`.
   */
  block?: boolean;
  /** Draw the small arrow pointing at the trigger. Default `true`. */
  arrow?: boolean;
  /** Milliseconds to wait before showing on hover or focus. Default `0`. */
  delay?: number;
  /** Shown state, when controlled. Hover, focus and Escape then only report through `onOpenChange`. */
  open?: boolean;
  /** Initial shown state, when uncontrolled. Default `false`. */
  defaultOpen?: boolean;
  /** Called with the shown state to move to. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Link the tooltip to its trigger as its description (`aria-describedby`). Default `true`. `false`
   * for a tooltip that only repeats the trigger's name, as an icon button's does: linked, the name
   * would be read twice. Nothing points at it then, so it is in the page only from its opening to
   * the end of its fade; a linked one stays while closed, hidden.
   */
  describeTrigger?: boolean;
};

/**
 * Tooltip — shows `content` next to its trigger on hover and on keyboard
 * focus; Escape hides it. When the trigger is an element (a button, a link),
 * it gets `aria-describedby` pointing at the tooltip.
 */
export const Tooltip = ({
  content,
  children,
  position = 'top',
  variant = 'dark',
  intent,
  maxWidth = 'max-w-xs',
  shortcut,
  title,
  block = false,
  arrow = true,
  delay = 0,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  describeTrigger = true,
}: TooltipProps) => {
  const id = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [open, setOpenState] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'Tooltip.open',
  });
  // The pointer and focus both show it: only a change reaches `onOpenChange`. The change is
  // measured against the state as last set, not as rendered: a focus and a blur read in one task
  // (a menu gives the focus back to its trigger, and the dialog its item opens takes it at once)
  // end hidden, where the blur compared with the rendered state was dropped as no change.
  const latestOpen = useRef(open);
  useInsertionEffect(() => {
    latestOpen.current = open;
  });
  const setOpen = (next: boolean) => {
    if (next === latestOpen.current) return;
    latestOpen.current = next;
    setOpenState(next);
  };
  // Pointer over or focus inside, shown or still waiting for `delay`.
  const [engaged, setEngaged] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = () => {
    setEngaged(true);
    clearTimeout(timer.current);
    if (delay > 0) timer.current = setTimeout(() => setOpen(true), delay);
    else setOpen(true);
  };
  const hide = () => {
    setEngaged(false);
    clearTimeout(timer.current);
    setOpen(false);
  };

  // Escape hides it wherever focus is, even when it was opened by the pointer or
  // by the host (WCAG 1.4.13). Shown, it is an overlay of the stack: a modal
  // around it stays open, and an overlay opened above it closes first.
  const layer = useOverlayLayer(open, () => setOpen(false));
  // A modal that opens over it hides it, or cancels a show still waiting for `delay`: it would
  // stay above the modal's scrim and take the first Escape. A modal it sits in, opening with it,
  // does not.
  const watching = open || engaged;
  useLayoutEffect(() => {
    if (!watching) return;
    return onOverlayOpen((opened) => {
      if (!modalAbove([opened], layer)) return;
      clearTimeout(timer.current);
      setEngaged(false);
      setOpen(false);
    });
    // `setOpen` reads the latest state through refs: only `watching` re-subscribes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watching, layer]);
  // Escape also cancels a show still waiting for `delay`.
  useEffect(() => {
    if (!engaged) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      clearTimeout(timer.current);
      setEngaged(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [engaged]);
  // Inside a modal dialog, rendered in it (see FloatingPanel).
  const container = usePortalContainer();
  // On screen until it has faded out, then `display: none` at the end of `<body>`:
  // `aria-describedby` still reads it, and nothing else finds it on the page. A tooltip that
  // describes nothing leaves the page instead.
  const isClient = useIsClient();
  const boxRef = useRef<HTMLSpanElement>(null);
  const present = useExitTransition(open, boxRef);
  const shownIn = useTopLayerHost({
    anchorRef,
    shown: present,
    container,
    zClassName: TOOLTIP_Z,
  });
  // Nowhere until the box it opens in is there, before the browser paints: its content mounts once.
  const isAway = isClient && container === undefined && !present;
  const host = present || describeTrigger ? (shownIn ?? (isAway ? document.body : null)) : null;
  const {
    style: anchored,
    side,
    direction,
    panelRef,
  } = useAnchorPosition(
    anchorRef,
    open,
    { side: position, align: 'center', offset: OFFSET },
    container
  );
  const ref = useMemo(() => mergeRefs(panelRef, boxRef), [panelRef]);
  const trigger =
    describeTrigger && isValidElement<{ 'aria-describedby'?: string }>(children)
      ? cloneElement(children, {
          'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
        })
      : children;
  return (
    // `inline-block w-fit` keeps the wrapper exactly the size of the children even
    // inside grid/flex parents, so the tooltip stays anchored on the trigger rather
    // than on the parent cell.
    <span
      ref={anchorRef}
      className={clsx('relative', block ? 'block' : 'inline-block w-fit align-middle')}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {trigger}
      {/* Portaled, so no `overflow: hidden` ancestor clips it, and kept mounted
          while hidden if `aria-describedby` points at it. Client-side only, as
          portals are, and once the dialog it is in, if any, is mounted. */}
      {host &&
        createPortal(
          <span
            ref={ref}
            id={id}
            // The portal takes the box out of the trigger's subtree, and its `dir` with it.
            dir={direction}
            role="tooltip"
            style={anchored ?? UNPLACED}
            className={clsx(
              'pointer-events-none fixed w-max rounded-lg px-3 py-2 text-xs leading-relaxed font-normal whitespace-normal transition-[opacity,translate]',
              TOOLTIP_Z,
              present ? 'block' : 'hidden',
              // In over the fast duration easing out, out over the shorter exit easing in.
              open
                ? clsx(
                    'translate-none opacity-100 duration-(--cosmos-motion-fast) ease-(--cosmos-ease-out) starting:opacity-0',
                    startingToward(side)
                  )
                : clsx(
                    'opacity-0 duration-(--cosmos-motion-exit) ease-(--cosmos-ease-in)',
                    tuckedToward(side)
                  ),
              maxWidth,
              intent ? INTENT_BOX[intent] : VARIANT_BOX[variant]
            )}
          >
            {title && (
              <span className="block font-semibold">
                <bdi>{title}</bdi>
              </span>
            )}
            {title ? <span className="mt-0.5 block opacity-80">{content}</span> : content}
            {shortcut && (
              <span className="ms-2 inline-flex align-middle">
                {/* Keys read in the order they are pressed, whatever the line's direction. The
                    gap is on the outer span: a margin follows the direction of its own element. */}
                <span dir="ltr" className="flex gap-0.5">
                  {/* Index keys: a shortcut can repeat a key, e.g. G G. */}
                  {shortcut.map((key, i) => (
                    <Kbd key={i} size="sm">
                      {key}
                    </Kbd>
                  ))}
                </span>
              </span>
            )}
            {arrow && (
              <span
                aria-hidden
                className={clsx(
                  // `none` once the box had to move over its trigger (see `anchoredStyle`).
                  'absolute [display:var(--anchor-arrow,block)] h-2 w-2 rotate-45',
                  arrowPosition(side),
                  intent ? INTENT_ARROW[intent] : VARIANT_ARROW[variant]
                )}
              />
            )}
          </span>,
          host
        )}
    </span>
  );
};

export type TooltipHelpProps = {
  /** What the tooltip says. */
  text: string;
  /** Side of the button the tooltip opens on, as `Tooltip`'s. */
  position?: TooltipPosition;
  /** Surface of the tooltip, as `Tooltip`'s. Ignored while `intent` is set. */
  variant?: TooltipVariant;
  /** Colors the tooltip by meaning, over `variant`. The plain surface when omitted. */
  intent?: TooltipIntent;
  /** `help` (default): a question mark, named `labels.label`. `info`: an "i", named `labels.info`. */
  icon?: 'help' | 'info';
  /** The texts it writes (the button's name), over `LabelsProvider`'s `tooltipHelp` and the English defaults. */
  labels?: Partial<TooltipHelpLabels>;
};

export const TooltipHelp = ({
  text,
  position = 'top',
  variant = 'dark',
  intent,
  icon = 'help',
  labels: ownLabels,
}: TooltipHelpProps) => {
  const labels = useLabels('tooltipHelp', TOOLTIP_HELP_LABELS, ownLabels);
  const Icon = icon === 'info' ? Info : HelpCircle;
  return (
    <Tooltip
      content={text}
      position={position}
      variant={variant}
      intent={intent}
      maxWidth="max-w-[260px]"
    >
      {/* A button, so keyboard users can reach it and open the tooltip. */}
      <button
        type="button"
        aria-label={icon === 'info' ? labels.info : labels.label}
        className="focus-visible:focus-indicator inline-flex cursor-help rounded-full text-gray-400 transition-colors hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
      >
        <Icon className="h-3.5 w-3.5" aria-hidden />
      </button>
    </Tooltip>
  );
};
