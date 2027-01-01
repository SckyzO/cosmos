import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type SVGProps } from 'react';
import { TEXT } from './colors';
import { useFocusIn } from './useFocusIn';

/** A bar of the chart. */
export type BarSelection = {
  /** The index of its series in `series`. */
  seriesIndex: number;
  /** The index of its category in `categories`. */
  categoryIndex: number;
};

/** The values of each series, in the order of `series`: an empty list for a hidden one. */
type Bars = readonly (readonly number[])[];

// A zero or missing value draws no bar, so there is nothing to choose.
const has = (bars: Bars, { seriesIndex, categoryIndex }: BarSelection) => {
  const value = bars[seriesIndex]?.[categoryIndex];
  return Number.isFinite(value) && value !== 0;
};

export const firstBar = (bars: Bars, categories: number): BarSelection | undefined => {
  for (let categoryIndex = 0; categoryIndex < categories; categoryIndex++) {
    const seriesIndex = bars.findIndex((_, i) => has(bars, { seriesIndex: i, categoryIndex }));
    if (seriesIndex >= 0) return { seriesIndex, categoryIndex };
  }
};

/** The next bar from `from`, along its series or across the series of its category. */
export const moveBar = (
  bars: Bars,
  categories: number,
  from: BarSelection,
  along: 'category' | 'series',
  step: 1 | -1
): BarSelection | undefined => {
  const key = along === 'category' ? 'categoryIndex' : 'seriesIndex';
  const count = along === 'category' ? categories : bars.length;
  for (let i = from[key] + step; i >= 0 && i < count; i += step) {
    const to = { ...from, [key]: i };
    if (has(bars, to)) return to;
  }
};

export const edgeBar = (
  bars: Bars,
  categories: number,
  seriesIndex: number,
  last: boolean
): BarSelection | undefined => {
  for (let i = 0; i < categories; i++) {
    const bar = { seriesIndex, categoryIndex: last ? categories - 1 - i : i };
    if (has(bars, bar)) return bar;
  }
};

type Move = readonly ['category' | 'series', 1 | -1];

// The arrows along the category axis change the category, the ones across it the series: the next
// series is the one further from the axis of a stack.
const COLUMN_KEYS: Record<string, Move> = {
  ArrowLeft: ['category', -1],
  ArrowRight: ['category', 1],
  ArrowDown: ['series', -1],
  ArrowUp: ['series', 1],
};
const ROW_KEYS: Record<string, Move> = {
  ArrowUp: ['category', -1],
  ArrowDown: ['category', 1],
  ArrowLeft: ['series', -1],
  ArrowRight: ['series', 1],
};

/**
 * The rows handed to Recharts, the same array while their content is the same, when the bars are
 * buttons: Recharts keys the bars by that array, and a new one draws them again as new elements,
 * which drops the focus at every render.
 */
export const useKeptRows = <Row>(rows: Row[], keep: boolean): Row[] => {
  const content = keep ? JSON.stringify(rows) : undefined;
  const [kept, setKept] = useState({ content, rows });
  if (kept.content !== content) setKept({ content, rows });
  return content !== undefined && kept.content === content ? kept.rows : rows;
};

const same = (a: BarSelection | undefined, b: BarSelection) =>
  a?.seriesIndex === b.seriesIndex && a.categoryIndex === b.categoryIndex;

type MarkSelectOptions = {
  onSelect: ((bar: BarSelection) => void) | undefined;
  /** The attribute that names a mark `series:category`: `data-bar` or `data-point`. */
  attribute: `data-${string}`;
  bars: Bars;
  categories: number;
  /** Bars drawn rightward, their categories on the vertical axis. */
  horizontal: boolean;
  nameOf: (bar: BarSelection) => string;
};

/**
 * The marks of a chart, its bars or its points, as buttons, when the host asks to hear about them:
 * one Tab stop (a roving tab index), arrows, Home and End between the marks, Enter, Space or a
 * click to choose one. Without `onSelect` it adds nothing.
 */
export const useMarkSelect = ({
  onSelect,
  attribute,
  bars,
  categories,
  horizontal,
  nameOf,
}: MarkSelectOptions) => {
  const [roving, setRoving] = useState<BarSelection>();
  const [ringed, setRinged] = useState<BarSelection>();
  // The bar that has the focus, and whether a click gave it: new data draws it again as a new
  // element.
  const held = useRef<{ bar: BarSelection; byPointer: boolean }>(undefined);
  // Set around the focus a click gives, so that no ring is drawn for it.
  const fromPointer = useRef(false);
  // The bar a click chose, until a key is pressed. An overlay opened by that click gives the focus
  // back to it, which the browser takes for one to show: the press that would have focused the bar
  // by pointer is prevented.
  const clicked = useRef<BarSelection>(undefined);
  // A bar that is gone (a value back to 0, a hidden series) is forgotten: drawn again later, it
  // must not take the focus or show its ring on its own.
  useEffect(() => {
    if (held.current && !has(bars, held.current.bar)) held.current = undefined;
  });
  if (ringed && !has(bars, ringed)) setRinged(undefined);
  const listen = useFocusIn<HTMLElement>((node) => {
    const at = node.getAttribute(attribute);
    if (at === null) return;
    const [seriesIndex, categoryIndex] = at.split(':').map(Number);
    const bar = { seriesIndex, categoryIndex };
    const byPointer = fromPointer.current || same(clicked.current, bar);
    held.current = { bar, byPointer };
    // The same bar keeps the same state: the focus given back to a bar drawn again must not
    // render again, or a chart whose scale moves at every render (`mirrored`) never settles.
    const update = (previous: BarSelection | undefined) => (same(previous, bar) ? previous : bar);
    setRoving(update);
    // A click focuses a bar too, and the pointer already shows the tooltip.
    if (!byPointer && node.matches(':focus-visible')) setRinged(update);
  });
  // The ref of the chart is its `<svg>`, and Chromium makes an SVG element that listens to the
  // focus a Tab stop of its own: its box listens in its place.
  const ref = useCallback(
    (svg: SVGSVGElement | null) => listen(svg?.parentElement ?? null),
    [listen]
  );
  if (!onSelect) {
    return { ref: undefined, propsFor: undefined, choose: undefined, tooltip: {} };
  }

  // The last bar focused while it is still drawn: a series can be hidden, the data can change.
  const tabbable = roving && has(bars, roving) ? roving : firstBar(bars, categories);
  const id = ({ seriesIndex, categoryIndex }: BarSelection) => `${seriesIndex}:${categoryIndex}`;

  const keyDown = (event: KeyboardEvent<SVGElement>, bar: BarSelection) => {
    // Alt+ArrowLeft is the browser's Back, Ctrl+Home the page's: not the chart's keys.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(bar);
      return;
    }
    const move = (horizontal ? ROW_KEYS : COLUMN_KEYS)[event.key];
    if (!move && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const to = move
      ? moveBar(bars, categories, bar, ...move)
      : edgeBar(bars, categories, bar.seriesIndex, event.key === 'End');
    if (to) {
      event.currentTarget.ownerSVGElement
        ?.querySelector<SVGElement>(`[${attribute}="${id(to)}"]`)
        ?.focus();
    }
  };

  const focus = (node: SVGElement, byPointer: boolean) => {
    fromPointer.current = byPointer;
    node.focus({ preventScroll: true });
    fromPointer.current = false;
  };

  // A mark chosen with the pointer.
  const choose = (node: SVGElement, bar: BarSelection) => {
    // Before the call: a host that opens a drawer gives the focus back to the element that has it.
    focus(node, true);
    clicked.current = bar;
    node.ownerDocument.addEventListener('keydown', () => (clicked.current = undefined), {
      capture: true,
      once: true,
    });
    onSelect(bar);
  };

  const propsFor = (bar: BarSelection): SVGProps<SVGElement> => ({
    // React fires no blur when it removes an element, so a removed bar is still `held`.
    ref: (node) => {
      const kept = held.current;
      if (node && same(kept?.bar, bar) && node.ownerDocument.activeElement === document.body) {
        focus(node, kept!.byPointer);
      }
    },
    [attribute]: id(bar),
    role: 'button',
    'aria-label': nameOf(bar),
    tabIndex: tabbable && same(tabbable, bar) ? 0 : -1,
    // The ring is in the text color: an accent one would vanish on the bar.
    ...(same(ringed, bar) ? { stroke: TEXT, strokeWidth: 2.5 } : {}),
    style: { cursor: 'pointer', outline: 'none' },
    // No focus on the press: it renders the chart, which can draw the bars again, and a bar
    // replaced before the release gets no click.
    onMouseDown: (event) => event.preventDefault(),
    onClick: (event) => choose(event.currentTarget, bar),
    onKeyDown: (event) => keyDown(event, bar),
    onBlur: () => {
      held.current = undefined;
      setRinged(undefined);
    },
  });

  return {
    ref,
    propsFor,
    choose,
    // The card of the category the keyboard is on.
    tooltip: ringed ? { active: true, defaultIndex: ringed.categoryIndex } : {},
  };
};
