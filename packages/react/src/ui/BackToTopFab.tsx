import { clsx } from 'clsx';
import { ArrowUp } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type ComponentType,
  type Ref,
} from 'react';
import { useLabels } from '../labels/labelsContext';
import type { Intent } from './intent';
import { BACK_TO_TOP_FAB_LABELS, type BackToTopFabLabels } from './labels';

export type BackToTopFabPosition = 'bottom-end' | 'bottom-start';
export type BackToTopFabIntent = Extract<Intent, 'brand' | 'neutral'>;

export type BackToTopFabProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
  /** Pixels of vertical scroll before the FAB fades in. Default `300`. */
  threshold?: number;
  /**
   * Anchor corner. Default `bottom-end`. The side follows the reading direction: under `dir="rtl"`
   * `bottom-end` is the bottom-left corner and `bottom-start` the bottom-right one.
   */
  position?: BackToTopFabPosition;
  /** Use smooth scrolling. Default `true`. */
  smoothScroll?: boolean;
  /** Override the icon. Default `ArrowUp`. */
  icon?: ComponentType<{ className?: string }>;
  /** Visual intent. Default `brand` (filled brand-500). `neutral` is gray. */
  intent?: BackToTopFabIntent;
  /** Override the click handler — defaults to `window.scrollTo({ top: 0 })`. */
  onActivate?: () => void;
  /** Distance from the viewport edges in px. Default `24`. */
  offset?: number;
  /** The name of the button. Default `labels.label`, "Back to top". */
  ariaLabel?: string;
  /** The texts it writes (the button's name), over `LabelsProvider`'s `backToTopFab` and the English defaults. */
  labels?: Partial<BackToTopFabLabels>;
  /** Ref to the `<button>`. It is in the DOM even while faded out. */
  ref?: Ref<HTMLButtonElement>;
};

const POSITION_CLASS: Record<BackToTopFabPosition, string> = {
  'bottom-end': 'inset-e-0',
  'bottom-start': 'inset-s-0',
};

const INTENT_CLASS: Record<BackToTopFabIntent, string> = {
  brand: 'bg-brand-500 text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600 active:scale-95',
  neutral:
    'bg-white text-gray-700 border border-gray-200 shadow-lg hover:bg-gray-50 active:scale-95 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700',
};

export const BackToTopFab = ({
  threshold = 300,
  position = 'bottom-end',
  smoothScroll = true,
  icon: Icon = ArrowUp,
  intent = 'brand',
  onActivate,
  offset = 24,
  ariaLabel,
  labels: ownLabels,
  className,
  style,
  ref,
  ...rest
}: BackToTopFabProps) => {
  const labels = useLabels('backToTopFab', BACK_TO_TOP_FAB_LABELS, ownLabels);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handler = () => setVisible(window.scrollY > threshold);
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, [threshold]);

  const handleClick = useCallback(() => {
    if (onActivate) {
      onActivate();
      return;
    }
    window.scrollTo({ top: 0, behavior: smoothScroll ? 'smooth' : 'auto' });
  }, [onActivate, smoothScroll]);

  const positionStyle = {
    bottom: offset,
    [position === 'bottom-end' ? 'insetInlineEnd' : 'insetInlineStart']: offset,
    ...style,
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel ?? labels.label}
      aria-hidden={!visible || undefined}
      tabIndex={visible ? 0 : -1}
      onClick={handleClick}
      style={positionStyle}
      className={clsx(
        'focus-visible:focus-indicator h-ctrl-48 w-ctrl-48 fixed z-40 flex items-center justify-center rounded-full transition-all duration-200',
        POSITION_CLASS[position],
        INTENT_CLASS[intent],
        visible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-2 opacity-0',
        className
      )}
      {...rest}
    >
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );
};
