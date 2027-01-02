import {
  useEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { useSonner, type ToastT } from 'sonner';
import { matchCards, type ToastMatch } from './toastCards';

const STACK = '[data-sonner-toaster]';
const CARD = '[data-sonner-toast]';

// Sonner stops its timers while the stack is expanded, while a toast is pressed and while the tab is
// hidden, and tells none of it: `data-expanded` is also `true` all along under `expand`. The same
// events give the same answer here, each named after what sonner does with it.
type Hold = { expanded: boolean; pressed: boolean };
type HoldEvent = 'expand' | 'collapse' | 'leave' | 'press' | 'release';

const hold = (state: Hold, event: HoldEvent): Hold => {
  const { expanded, pressed } = state;
  const next = {
    // A pointer that leaves in the middle of a swipe does not collapse the stack.
    expanded:
      event === 'expand' || (expanded && event !== 'collapse' && (event !== 'leave' || pressed)),
    pressed: event === 'press' || (pressed && event !== 'release'),
  };
  return next.expanded === expanded && next.pressed === pressed ? state : next;
};

const onVisibility = (notify: () => void) => {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
};

const stackOf = (target: EventTarget | null) =>
  target instanceof Element ? target.closest(STACK) : null;

const useHold = (section: RefObject<HTMLElement | null>, hotkey: readonly string[]) => {
  const [{ expanded, pressed }, send] = useReducer(hold, { expanded: false, pressed: false });
  const hidden = useSyncExternalStore(
    onVisibility,
    () => document.hidden,
    () => false
  );

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const listeners = new AbortController();
    const { signal } = listeners;
    const over = (event: MouseEvent) => stackOf(event.target) && send('expand');
    root.addEventListener('mouseover', over, { signal });
    root.addEventListener('mousemove', over, { signal });
    root.addEventListener(
      'mouseout',
      (event) => {
        const stack = stackOf(event.target);
        if (stack && stack !== stackOf(event.relatedTarget)) send('leave');
      },
      { signal }
    );
    root.addEventListener('dragend', () => send('collapse'), { signal });
    root.addEventListener(
      'pointerdown',
      ({ target }) => {
        if (target instanceof HTMLElement && target.dataset.dismissible === 'false') return;
        send('press');
      },
      { signal }
    );
    root.addEventListener('pointerup', () => send('release'), { signal });
    document.addEventListener(
      'keydown',
      (event) => {
        const pressedKey = (key: string) =>
          Boolean(event[key as keyof KeyboardEvent]) || event.code === key;
        if (hotkey.length > 0 && hotkey.every(pressedKey)) send('expand');
        if (event.code === 'Escape' && root.contains(document.activeElement)) send('collapse');
      },
      { signal }
    );
    return () => listeners.abort();
  }, [section, hotkey]);

  return [expanded || pressed || hidden, send] as const;
};

type TimeLeftProps = {
  toast: ToastT;
  duration: number;
  paused: boolean;
};

const TimeLeft = ({ toast, duration, paused }: TimeLeftProps) => {
  const bar = useRef<HTMLSpanElement>(null);
  const run = useRef<Animation | null>(null);
  // The time spent when the timer last started, in ms: sonner counts from there again when a
  // running toast is updated, and only takes off what has passed when it pauses.
  const spent = useRef(0);
  const leaves = toast.type !== 'loading' && Number.isFinite(duration);

  useEffect(() => {
    spent.current = 0;
  }, [duration]);

  useEffect(() => {
    if (!leaves || !bar.current) return;
    const animation = bar.current.animate(
      { transform: ['scaleX(1)', 'scaleX(0)'] },
      { duration, fill: 'both' }
    );
    animation.currentTime = spent.current;
    run.current = animation;
    return () => {
      animation.cancel();
      run.current = null;
    };
  }, [leaves, duration]);

  useEffect(() => {
    const animation = run.current;
    if (!animation) return;
    if (paused) {
      // Short of the end, where `play` would start over.
      spent.current = Math.min(Number(animation.currentTime), duration - 1);
      animation.pause();
    } else {
      animation.play();
    }
    // After both: setting the time settles a pause at once, where it would wait for the next frame,
    // which a hidden tab does not draw.
    animation.currentTime = spent.current;
  }, [toast, paused, leaves, duration]);

  if (!leaves) return null;
  return (
    <span
      ref={bar}
      data-time-left=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-current/40 motion-reduce:hidden ltr:origin-left rtl:origin-right"
    />
  );
};

const SONNER_HOTKEY = ['altKey', 'KeyT'];

type ToastTimeLeftProps = {
  /** The region sonner draws its stacks in. */
  section: RefObject<HTMLElement | null>;
  toasterId?: string;
  /** The time of a toast that brings none of its own, in ms. */
  duration: number;
  hotkey?: readonly string[];
};

/**
 * The bars of `<Toaster showTimeLeft>`. Sonner has no slot in a toast and leaves neither its time nor
 * its pauses on the page: they are read from its list of toasts and from the events it listens to,
 * and each bar is drawn in the card of its toast through a portal.
 */
export const ToastTimeLeft = ({
  section,
  toasterId,
  duration,
  hotkey = SONNER_HOTKEY,
}: ToastTimeLeftProps) => {
  const { toasts } = useSonner();
  const [paused, send] = useHold(section, hotkey);
  const [matches, setMatches] = useState<readonly ToastMatch<ToastT, HTMLElement>[]>([]);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const own = toasts.filter(
      (toast) => (toast.toasterId || undefined) === (toasterId || undefined)
    );
    // The first stack is the one of the Toaster's own position, for the toasts that name none.
    const sameStack = ({ position }: ToastT, card: HTMLElement) => {
      const { yPosition, xPosition } = card.dataset;
      return position
        ? position === `${yPosition}-${xPosition}`
        : stackOf(card) === root.querySelector(STACK);
    };
    const sync = () => {
      const cards = [...root.querySelectorAll<HTMLElement>(CARD)];
      // Sonner collapses the stack whenever its list changes and one toast at most is left in it.
      if (cards.length <= 1) send('collapse');
      setMatches((known) => matchCards(known, own, cards, sameStack));
    };
    sync();
    const observer = new MutationObserver((records) => {
      // Not what changes inside a card, a bar that comes among them.
      if (records.some(({ target }) => !(target as Element).closest(CARD))) sync();
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [section, toasts, toasterId, send]);

  return matches.map(({ toast, card }) =>
    createPortal(
      <TimeLeft toast={toast} duration={toast.duration || duration} paused={paused} />,
      card,
      String(toast.id)
    )
  );
};
