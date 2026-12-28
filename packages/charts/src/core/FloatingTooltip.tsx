import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { ChartTooltip, type ChartTooltipProps } from './ChartTooltip';
import { PAGE_MARGIN, placeTooltip, type Point } from './tooltipPlace';

// Without the frame a browser gives a popover. The place, the transition and the visibility are
// left out: `place` writes them, and React would reset them.
const layer: CSSProperties = {
  position: 'fixed',
  inset: '0 auto auto 0',
  width: 'max-content',
  maxWidth: `calc(100vw - ${2 * PAGE_MARGIN}px)`,
  margin: 0,
  padding: 0,
  border: 0,
  overflow: 'visible',
  color: 'inherit',
  background: 'none',
};

/** Whether `chart` is scrolled out of the page, or out of a box that cuts what leaves it. */
const isScrolledOut = (chart: Element) => {
  const { top, right, bottom, left } = chart.getBoundingClientRect();
  const misses = (box: { top: number; right: number; bottom: number; left: number }) =>
    bottom <= box.top || top >= box.bottom || right <= box.left || left >= box.right;
  const { clientWidth, clientHeight } = document.documentElement;
  if (misses({ top: 0, right: clientWidth, bottom: clientHeight, left: 0 })) return true;
  for (
    let box = chart.parentElement;
    box !== null && box !== document.body;
    box = box.parentElement
  ) {
    const { overflow, position } = getComputedStyle(box);
    if (overflow !== 'visible' && misses(box.getBoundingClientRect())) return true;
    // What is around a fixed box (a panel, a modal `<dialog>`) does not cut it.
    if (position === 'fixed') return false;
  }
  return false;
};

/**
 * Shows its children next to `point`, a point of the chart, above the whole page: in the browser's
 * top layer, which no `overflow` cuts and no `z-index` covers, a modal's included. It stays where it
 * is in the DOM, so it keeps the theme and the font of its chart. It follows the
 * chart on a scroll, and hides while the chart is out of view.
 */
const TopLayer = ({ point, children }: { point: Point; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { x, y } = point;

  // On every render: the size of the card follows its rows.
  useLayoutEffect(() => {
    const el = ref.current;
    const chart = el?.closest<HTMLElement>('.recharts-wrapper');
    if (!el || !chart) return;
    const place = (transition: string) => {
      const { left, top, width, height } = chart.getBoundingClientRect();
      // Recharts gives the point in the chart's own pixels, whatever `transform` scales it.
      const scaleX = width / chart.offsetWidth || 1;
      const scaleY = height / chart.offsetHeight || 1;
      const { clientWidth, clientHeight } = document.documentElement;
      const at = placeTooltip(
        { x: left + x * scaleX, y: top + y * scaleY },
        { width: el.offsetWidth, height: el.offsetHeight },
        { width: clientWidth, height: clientHeight }
      );
      el.style.transition = transition;
      el.style.transform = `translate(${at.x}px, ${at.y}px)`;
      el.style.visibility = isScrolledOut(chart) ? 'hidden' : '';
    };
    const first = el.style.transform === '';
    // Not only the first time: a chart that React moves in the page (a row sorted again) closes its
    // popovers. A browser without popovers gets a fixed card, in its place unless something around
    // the chart is transformed.
    if ('showPopover' in el && !el.matches(':popover-open')) el.showPopover();
    if (first) {
      place('none');
    } else {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      place(still ? 'none' : 'transform var(--cosmos-motion-fast, 100ms) ease');
    }
    const follow = () => place('none');
    window.addEventListener('scroll', follow, { capture: true, passive: true });
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, { capture: true });
      window.removeEventListener('resize', follow);
    };
  });

  return (
    <div ref={ref} popover="manual" style={layer}>
      {children}
    </div>
  );
};

/**
 * `ChartTooltip` for a chart too small to hold it, as `<Tooltip content>`: it goes past the chart and
 * its card, and stays inside the page. Recharts only keeps a tooltip inside the plot, or lets it go
 * anywhere (`allowEscapeViewBox`).
 */
export const FloatingTooltip = (props: ChartTooltipProps) =>
  props.active && props.payload?.length && props.coordinate ? (
    <TopLayer point={{ x: props.coordinate.x ?? 0, y: props.coordinate.y ?? 0 }}>
      <ChartTooltip {...props} />
    </TopLayer>
  ) : null;
