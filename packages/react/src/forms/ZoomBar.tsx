import { clsx } from 'clsx';
import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import { ZOOM_BAR_LABELS, type ZoomBarLabels } from './labels';

export type ZoomBarProps = {
  /** The zoom as a factor, shown as a whole percentage: `1` reads 100%. */
  zoom: number;
  /** Called by the − button. It is never disabled: stop at your own lowest zoom. */
  onZoomOut: () => void;
  /** Called by the + button. It is never disabled: stop at your own highest zoom. */
  onZoomIn: () => void;
  /** Called by the button that fits the content to the view, drawn only when it is given. */
  onFit?: () => void;
  /** Called by the reset button, drawn only when it is given. */
  onReset?: () => void;
  /**
   * Stretch the zoom group to fill its parent (`flex w-full`). Default
   * `false` — the group sizes to its content. Zoom bars are usually
   * floated over a canvas, so the compact default is the right one.
   */
  fullWidth?: boolean;
  /** The texts it writes (the buttons' names and tooltips), over `LabelsProvider`'s `zoomBar` and the English defaults. */
  labels?: Partial<ZoomBarLabels>;
  className?: string;
};

const ZoomBtn = ({
  onClick,
  title,
  children,
  dividerStart = false,
}: {
  onClick: () => void;
  title: string;
  children: ReactNode;
  dividerStart?: boolean;
}) => (
  <button
    type="button"
    onClick={() => onClick()}
    title={title}
    className={clsx(
      'focus-visible:focus-indicator py-row-8 flex items-center px-2.5 text-gray-500 transition-colors hover:bg-gray-50 focus-visible:ring-inset dark:text-gray-400 dark:hover:bg-white/5',
      dividerStart && 'border-s border-gray-200 dark:border-gray-700'
    )}
  >
    {children}
  </button>
);

/**
 * ZoomBar — inline zoom control group: [−] [xx%] [+] [fit] [reset].
 * Use for canvas, map, and visualization views.
 */
export const ZoomBar = ({
  zoom,
  onZoomOut,
  onZoomIn,
  onFit,
  onReset,
  fullWidth = false,
  labels: ownLabels,
  className,
}: ZoomBarProps) => {
  const labels = useLabels('zoomBar', ZOOM_BAR_LABELS, ownLabels);
  return (
    <div
      className={clsx(
        fullWidth ? 'flex w-full' : 'inline-flex',
        'overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800',
        className
      )}
    >
      <ZoomBtn onClick={onZoomOut} title={labels.zoomOut}>
        <Minus className="h-4 w-4" />
      </ZoomBtn>
      <span className="py-row-8 flex min-w-[3.5rem] items-center justify-center border-x border-gray-200 px-3 font-mono text-sm font-medium text-gray-600 dark:border-gray-700 dark:text-gray-300">
        {Math.round(zoom * 100)}%
      </span>
      <ZoomBtn onClick={onZoomIn} title={labels.zoomIn}>
        <Plus className="h-4 w-4" />
      </ZoomBtn>
      {onFit && (
        <ZoomBtn onClick={onFit} title={labels.fit} dividerStart>
          <Maximize2 className="h-4 w-4" />
        </ZoomBtn>
      )}
      {onReset && (
        <ZoomBtn onClick={onReset} title={labels.reset} dividerStart>
          <RotateCcw className="h-4 w-4" />
        </ZoomBtn>
      )}
    </div>
  );
};
