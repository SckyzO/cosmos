import { clsx } from 'clsx';
import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { ElementType, KeyboardEvent, ReactNode } from 'react';
import { directionOf } from '../hooks/direction';
import { AppLink } from './AppLink';
import { useControllableState } from '../hooks/useControllableState';
import { useIndicator } from '../hooks/useIndicator';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { observeContent } from '../hooks/observeContent';
import { FADE_REM, useScrollFade } from '../hooks/useScrollFade';
import { useLabels } from '../labels/labelsContext';
import { TABS_LABELS, type TabsLabels } from './labels';
import { SlidingIndicator, type IndicatorAxes } from './SlidingIndicator';

export type TabsOrientation = 'horizontal' | 'vertical';

export type TabsVariant =
  /** Accent line under the active tab, on a thin line under the list. */
  | 'underline'
  /**
   * File-folder tabs. The active tab is raised and joins the panel, which is
   * drawn as a bordered surface; inactive tabs sit recessed behind it, on the
   * panel's edge. Works in both orientations.
   */
  | 'folder'
  /**
   * Rounded triggers on a tinted track; the active one is filled with the
   * accent. The panel has no surface of its own. Works in both orientations.
   */
  | 'pills'
  /**
   * A neutral gray track with the active tab raised on it (white in the light
   * themes, a lighter gray in the dark ones). No accent in the bar. The panel
   * has no surface of its own. Works in both orientations.
   */
  | 'raised';

type TabsContextValue = {
  value: string;
  onChange: (value: string) => void;
  orientation: TabsOrientation;
  variant: TabsVariant;
  /** Prefix for the tab and panel ids that link them through ARIA. */
  baseId: string;
  /** The values that have a `Tabs.Panel` mounted, for a tab to point at its panel only if there is one. */
  panels: ReadonlySet<string>;
  /** Called by a `Tabs.Panel` while it is mounted; returns what unregisters it. */
  registerPanel: (value: string) => () => void;
  /**
   * The values of the tabs mounted, one entry per tab. `null` until the first ones are known (on
   * the server too): a panel is then taken to have its tab, as nearly all do.
   */
  tabs: readonly string[] | null;
  /** Called by a tab while it is mounted; returns what unregisters it. */
  registerTab: (value: string) => () => void;
  /** Id of the tab that is the tab stop while no tab is selected: the first enabled one. */
  fallbackTabId: string | null;
  setFallbackTabId: (id: string | null) => void;
  labels: TabsLabels;
};

const TabsContext = createContext<TabsContextValue | null>(null);

// Whether the list's marker is in place: the active tab then leaves its own line or fill to it.
// Until it is (server render, the first frame of a hydration) the tab draws it itself.
const MarkedContext = createContext(false);

const useTabs = () => {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs.* must be used inside <Tabs>');
  return ctx;
};

// Whether the list holds links (`Tabs.Trigger` with `href`): it is then a `nav`, not a tablist.
const LinksContext = createContext(false);

// A list is a row of links when one of its triggers has an `href`. Read from the children, so the
// first render, on the server too, already has the right roles: put the triggers in the list
// directly, in a fragment or from a `map`.
const holdsLinks = (children: ReactNode): boolean =>
  Children.toArray(children).some(
    (child) =>
      isValidElement<{ href?: unknown; children?: ReactNode }>(child) &&
      (child.props.href !== undefined ||
        (child.type === Fragment && holdsLinks(child.props.children)))
  );

// What the marker and the scroll follow: the selected tab, or the link to the current page.
const ACTIVE = '[role="tab"][aria-selected="true"], [data-tab-link][aria-current="page"]';
const OPTIONS = '[role="tab"], [data-tab-link]';

// Tab values may hold characters an id reference can't (spaces split IDREF lists).
const tabId = (baseId: string, value: string) => `${baseId}-tab-${encodeURIComponent(value)}`;
const panelId = (baseId: string, value: string) => `${baseId}-panel-${encodeURIComponent(value)}`;

// ── Class maps (variant × orientation) ───────────────────────────────────────

// The gray track of `pills` and `raised`. It hugs its tabs (no `min-w-full`) and scrolls in its
// strip when they don't fit; the vertical one is as tall as its tabs, not as the panel beside it.
const TRACK_LIST: Record<TabsOrientation, string> = {
  horizontal: 'flex w-max items-center gap-1 rounded-xl bg-gray-100 p-1 dark:bg-gray-800',
  vertical: 'flex shrink-0 flex-col gap-1 self-start rounded-xl bg-gray-100 p-1 dark:bg-gray-800',
};

const LIST_CLASSES: Record<TabsVariant, Record<TabsOrientation, string>> = {
  underline: {
    horizontal:
      'flex w-max min-w-full items-center gap-1 border-b border-gray-200 dark:border-gray-800',
    vertical: 'flex shrink-0 flex-col gap-1 border-e border-gray-200 dark:border-gray-800',
  },
  // The list's border is the panel's edge: it runs under the inactive tabs and
  // the active tab covers it.
  folder: {
    horizontal: 'flex w-max min-w-full items-end gap-1 border-b border-[var(--folder-border)]',
    vertical: 'flex shrink-0 flex-col gap-1 border-e border-[var(--folder-border)]',
  },
  pills: TRACK_LIST,
  raised: TRACK_LIST,
};

// The marker that slides to the active tab, where the variant has one (`folder` joins its tab to
// the panel: it has none). `axes` is what it follows; `className` is its look, and for an axis it
// does not follow, its place and size.
const MARKER: Record<
  Exclude<TabsVariant, 'folder'>,
  Record<TabsOrientation, { axes: IndicatorAxes; className: string }>
> = {
  // The line of the active tab: on the list's border, as the tab's own border sits.
  underline: {
    horizontal: { axes: 'inline', className: '-bottom-px h-0.5 bg-brand-500' },
    vertical: { axes: 'block', className: '-inset-e-px w-0.5 bg-brand-500' },
  },
  pills: {
    horizontal: { axes: 'both', className: 'rounded-lg bg-brand-500' },
    vertical: { axes: 'both', className: 'rounded-lg bg-brand-500' },
  },
  raised: {
    horizontal: { axes: 'both', className: 'rounded-lg bg-white shadow-sm dark:bg-gray-700' },
    vertical: { axes: 'both', className: 'rounded-lg bg-white shadow-sm dark:bg-gray-700' },
  },
};

type TriggerClasses = {
  base: string;
  active: string;
  /** The active tab once the marker draws its line or fill: `active` without them. */
  marked?: string;
  /** Structure of an inactive tab; its text colors come from `IDLE_TEXT` and `hover`. */
  inactive: string;
  /** Hover feedback of an inactive tab, left out of a disabled one. */
  hover: string;
  /** Text colors of an inactive tab, when `IDLE_TEXT` doesn't hold on its surface. */
  idle?: string;
  /** Focus indicator of the active tab, when it sits on an accent fill. */
  activeFocus?: string;
};

const IDLE_TEXT = 'text-gray-500 dark:text-gray-400';
const IDLE_HOVER = 'hover:text-gray-700 dark:hover:text-gray-200';
// A disabled tab trades the idle colors for the theme's muted text, exclusively: no opacity on top,
// which left gray-500 too faint on light themes.
const DISABLED_TEXT = 'text-[var(--color-text-muted)]';

type BadgeClasses = { active: string; inactive: string };

const PAGE_BADGE: BadgeClasses = {
  active: 'bg-brand-100 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400',
  // gray-500 on gray-100 is 4.39:1: the idle count takes gray-600. In the dark themes, gray-800
  // melts into a panel (1.19:1, 1.09:1 in deep blue): gray-700 shows, and its text takes gray-300.
  inactive: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
};

// The count's colors follow what the tab sits on: the page, or a gray track.
const BADGE_CLASSES: Record<TabsVariant, BadgeClasses> = {
  underline: PAGE_BADGE,
  folder: PAGE_BADGE,
  // Translucent dark on the accent fill, so the white text holds 4.5:1; white on the track.
  pills: {
    active: 'bg-black/20 text-white',
    inactive: 'bg-white text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  },
  // No accent in the bar. gray-100 would vanish on the track, and white would read as a second
  // raised tab: the idle count is a step darker than the track.
  raised: {
    active: 'bg-gray-100 text-gray-700 dark:bg-gray-600 dark:text-gray-100',
    inactive: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  },
};

// The raised tab of `raised`, the same in both orientations: its text, and the raised fill the
// marker draws once it is in place.
const RAISED_ACTIVE = 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white';
const RAISED_MARKED = 'text-gray-900 dark:text-white';

const TRIGGER_CLASSES: Record<TabsVariant, Record<TabsOrientation, TriggerClasses>> = {
  underline: {
    horizontal: {
      base: '-mb-px border-b-2 px-3 py-row-8',
      active: 'border-brand-500 text-brand-600 dark:text-brand-400',
      marked: 'border-transparent text-brand-600 dark:text-brand-400',
      inactive: 'border-transparent',
      hover: IDLE_HOVER,
    },
    vertical: {
      base: '-me-px justify-start rounded-s-lg border-e-2 px-3 py-row-8 text-start whitespace-nowrap',
      active:
        'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400',
      marked:
        'border-transparent bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400',
      inactive: 'border-transparent',
      hover: 'hover:bg-gray-50 dark:hover:bg-white/5 ' + IDLE_HOVER,
    },
  },
  // Every tab overlaps the list's border by 1px. The active one has the
  // panel's background and a transparent edge on the panel side, so it covers
  // the line and opens into the panel; it is also 4px taller (wider when
  // vertical) than the inactive ones, which sit on the line with the page's
  // background. The padding moves with the size so the labels don't shift.
  folder: {
    horizontal: {
      base: '-mb-px rounded-t-lg border border-[var(--folder-border)] px-3 pb-row-8',
      active:
        'border-b-transparent bg-[var(--color-bg-panel)] pt-row-12 text-brand-600 dark:text-brand-400',
      inactive: 'bg-[var(--color-bg-base)] pt-row-8',
      hover: IDLE_HOVER,
    },
    vertical: {
      base: '-me-px justify-start rounded-s-lg border border-[var(--folder-border)] py-row-8 pe-3 text-start whitespace-nowrap',
      active:
        'border-e-transparent bg-[var(--color-bg-panel)] ps-4 text-brand-600 dark:text-brand-400',
      inactive: 'ms-1 bg-[var(--color-bg-base)] ps-3',
      hover: IDLE_HOVER,
    },
  },
  // The track is gray-100 / gray-800, the active pill is filled with the accent: its ring is
  // white, since a brand ring would vanish on the fill.
  pills: {
    horizontal: {
      base: 'rounded-lg px-3.5 py-row-6',
      active: 'bg-brand-500 text-white',
      marked: 'text-white',
      inactive: '',
      hover: 'hover:text-gray-900 dark:hover:text-white',
      idle: 'text-gray-600 dark:text-gray-300',
      activeFocus: 'focus-visible:focus-indicator-on-accent',
    },
    vertical: {
      base: 'justify-start rounded-lg px-3 py-row-8 text-start whitespace-nowrap',
      active: 'bg-brand-500 text-white',
      marked: 'text-white',
      inactive: '',
      hover: 'hover:text-gray-900 dark:hover:text-white',
      idle: 'text-gray-600 dark:text-gray-300',
      activeFocus: 'focus-visible:focus-indicator-on-accent',
    },
  },
  // A rounded chip on the track, whose padding gives the list its edge. The active one is raised by
  // color and a small shadow, not by size, so the labels don't shift. Its ring is the usual brand
  // one: the tab is white (or gray), not an accent fill. gray-500 text is 4.39:1 on the track, so the
  // idle text takes gray-600.
  raised: {
    horizontal: {
      base: 'rounded-lg px-3 py-row-6',
      active: RAISED_ACTIVE,
      marked: RAISED_MARKED,
      inactive: '',
      hover: 'hover:text-gray-900 dark:hover:text-white',
      idle: 'text-gray-600 dark:text-gray-400',
    },
    vertical: {
      base: 'justify-start rounded-lg px-3 py-row-6 text-start whitespace-nowrap',
      active: RAISED_ACTIVE,
      marked: RAISED_MARKED,
      inactive: '',
      hover: 'hover:text-gray-900 dark:hover:text-white',
      idle: 'text-gray-600 dark:text-gray-400',
    },
  },
};

const PANEL_CLASSES: Record<TabsVariant, Record<TabsOrientation, string>> = {
  underline: { horizontal: 'pt-5', vertical: 'flex-1' },
  // Bordered on three sides: the list's border closes the side facing the tabs.
  folder: {
    horizontal:
      'rounded-b-xl border border-t-0 border-[var(--folder-border)] bg-[var(--color-bg-panel)] p-5',
    vertical:
      'flex-1 rounded-e-xl border border-s-0 border-[var(--folder-border)] bg-[var(--color-bg-panel)] p-5',
  },
  pills: { horizontal: 'pt-5', vertical: 'flex-1' },
  raised: { horizontal: 'pt-5', vertical: 'flex-1' },
};

export type TabsProps = {
  /** Active tab, when controlled. Pass this or `defaultValue`: with neither, no tab is active. */
  value?: string;
  /** First active tab, when uncontrolled. */
  defaultValue?: string;
  /** Called with the tab to activate. */
  onChange?: (value: string) => void;
  /** Layout direction. `horizontal` (default) puts the tab list on top; `vertical` puts it at the start of the line. */
  orientation?: TabsOrientation;
  /**
   * Visual style. `underline` (default) marks the active tab with an accent
   * line. `folder` draws file-folder tabs attached to their panel, which then
   * gets its own border, background and padding. `pills` puts rounded
   * triggers on a tinted track and fills the active one with the accent.
   * `raised` puts them on a neutral gray track and raises the active one on
   * it, with no accent.
   */
  variant?: TabsVariant;
  /** The texts the tabs write, over `LabelsProvider`'s `tabs` and the English defaults. */
  labels?: Partial<TabsLabels>;
  /** One `Tabs.List` of `Tabs.Trigger`s, then one `Tabs.Panel` per trigger. */
  children: ReactNode;
  /** Classes added to the box around the list and the panels. */
  className?: string;
};

const Root = ({
  value: valueProp,
  defaultValue,
  onChange: onChangeProp,
  orientation: orientationProp = 'horizontal',
  variant = 'underline',
  labels: ownLabels,
  children,
  className,
}: TabsProps) => {
  const labels = useLabels('tabs', TABS_LABELS, ownLabels);
  // A vertical list beside its panel leaves the panel a few words per line on a phone: below `sm`
  // it lays out as a horizontal strip above the panel, and behaves as one (arrow keys, ARIA).
  const wide = useMediaQuery('(min-width: 40rem)', true);
  const orientation = orientationProp === 'vertical' && !wide ? 'horizontal' : orientationProp;
  const baseId = useId();
  const [fallbackTabId, setFallbackTabId] = useState<string | null>(null);
  const [panels, setPanels] = useState<ReadonlySet<string>>(() => new Set());
  const registerPanel = useCallback((panelValue: string) => {
    setPanels((current) => new Set(current).add(panelValue));
    return () =>
      setPanels((current) => {
        const next = new Set(current);
        next.delete(panelValue);
        return next;
      });
  }, []);
  const [tabs, setTabs] = useState<readonly string[] | null>(null);
  const registerTab = useCallback((tabValue: string) => {
    setTabs((current) => [...(current ?? []), tabValue]);
    return () =>
      setTabs((current) => {
        const at = current?.indexOf(tabValue) ?? -1;
        return current?.filter((_, index) => index !== at) ?? null;
      });
  }, []);
  // The tabs mounted with this one have registered by now: with none, there are none. Only the
  // commit knows which are mounted, and this settles it before the paint.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useLayoutEffect(() => setTabs((current) => current ?? []), []);
  const [value = '', onChange] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onChangeProp,
    name: 'Tabs.value',
  });
  return (
    <TabsContext.Provider
      value={{
        value,
        onChange,
        orientation,
        variant,
        baseId,
        panels,
        registerPanel,
        tabs,
        registerTab,
        fallbackTabId,
        setFallbackTabId,
        labels,
      }}
    >
      <div
        className={clsx(
          // Folder tabs touch their panel, so no gap between list and panel.
          orientation === 'vertical' && (variant === 'folder' ? 'flex' : 'flex gap-6'),
          // The outline of folder tabs and panel, one step stronger in dark where the theme's
          // border fades into the surfaces.
          variant === 'folder' &&
            '[--folder-border:var(--color-border)] dark:[--folder-border:var(--color-gray-600)]',
          className
        )}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
};

export type TabsListProps = {
  /** The `Tabs.Trigger`s, in order. */
  children: ReactNode;
  /** Classes added to the list. */
  className?: string;
  /**
   * The name of the list. A list of links is a `nav`, named by default by `labels.navigation`
   * (`Sections`): name it after what it moves between (`Host sections`).
   */
  'aria-label'?: string;
};

const List = ({ children, className, 'aria-label': ariaLabel }: TabsListProps) => {
  const { value, orientation, variant, setFallbackTabId, labels } = useTabs();
  const links = holdsLinks(children);
  const listRef = useRef<HTMLDivElement>(null);
  // The line or fill of the active tab is one element that slides from tab to tab.
  const hasMarker = variant !== 'folder';
  const marker = useIndicator(listRef, { active: ACTIVE, options: OPTIONS }, hasMarker);
  const look = hasMarker ? MARKER[variant][orientation] : undefined;
  // A change of page moves the focus to the link of the new one when the focus was on the row or
  // was lost (a router that drew the links again), as a tab takes the focus it selects. Not on
  // mount, and not when the focus is elsewhere on the page.
  const shownValue = useRef(value);
  useEffect(() => {
    if (!links || shownValue.current === value) return;
    shownValue.current = value;
    const list = listRef.current;
    const focused = document.activeElement;
    if (!list || (focused && focused !== document.body && !list.contains(focused))) return;
    list.querySelector<HTMLElement>('[aria-current="page"]')?.focus({ preventScroll: true });
  }, [links, value]);
  // With no tab selected (a value that matches none), every tab would be out of the tab
  // sequence: the first enabled one takes the tab stop until one is selected. Links are all in it.
  useLayoutEffect(() => {
    if (links) return;
    const list = listRef.current;
    const selected = list?.querySelector('[role="tab"][aria-selected="true"]');
    setFallbackTabId(
      selected
        ? null
        : (list?.querySelector<HTMLElement>('[role="tab"]:not(:disabled)')?.id ?? null)
    );
  });
  // WAI-ARIA APG tabs with automatic activation: the arrow keys of the list's
  // orientation move focus to the previous/next enabled tab (wrapping), Home
  // and End to the first/last, and the focused tab is selected.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Along the line the arrows follow the reading direction: ArrowRight goes toward the end in
    // left to right, ArrowLeft does in right to left.
    const [prev, next] =
      orientation === 'vertical'
        ? ['ArrowUp', 'ArrowDown']
        : directionOf(event.currentTarget) === 'rtl'
          ? ['ArrowRight', 'ArrowLeft']
          : ['ArrowLeft', 'ArrowRight'];
    if (![prev, next, 'Home', 'End'].includes(event.key)) return;
    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')
    );
    const current = tabs.indexOf(event.target as HTMLButtonElement);
    if (current === -1) return;
    event.preventDefault();
    const last = tabs.length - 1;
    const target =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : event.key === next
            ? (current + 1) % tabs.length
            : (current - 1 + tabs.length) % tabs.length;
    tabs[target].focus();
    tabs[target].click();
  };
  const list = (
    <div
      ref={listRef}
      // A row of links moves with Tab, as links do: no arrow keys, no tablist.
      role={links ? undefined : 'tablist'}
      aria-label={links ? undefined : ariaLabel}
      aria-orientation={links ? undefined : orientation}
      onKeyDown={links ? undefined : onKeyDown}
      // `relative isolate`: the marker is placed against the list and sits behind the tabs.
      className={clsx(
        hasMarker && 'relative isolate',
        LIST_CLASSES[variant][orientation],
        className
      )}
    >
      {look && <SlidingIndicator marker={marker} axes={look.axes} className={look.className} />}
      <LinksContext value={links}>
        <MarkedContext value={marker.box !== null}>{children}</MarkedContext>
      </LinksContext>
    </div>
  );
  const strip = orientation === 'vertical' ? list : <ScrollStrip>{list}</ScrollStrip>;
  return links ? (
    // Vertical, the nav takes the list's place in the row, and the list runs its full height in it.
    <nav
      aria-label={ariaLabel ?? labels.navigation}
      className={orientation === 'vertical' ? 'flex shrink-0' : undefined}
    >
      {strip}
    </nav>
  ) : (
    strip
  );
};

// Puts the active tab in view, clear of the edge fades, by scrolling the strip and nothing else:
// `scrollIntoView` would scroll the page to a strip below the fold. No direction to read: the
// offsets are physical, as `scrollLeft` is in both directions, and the browser clamps them.
const revealActive = (strip: HTMLElement) => {
  const active = strip.querySelector(ACTIVE);
  if (!active || strip.offsetWidth === 0) return;
  const box = strip.getBoundingClientRect();
  const tab = active.getBoundingClientRect();
  const margin = FADE_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
  // The rects are scaled in a dialog that is still opening, `scrollLeft` is not.
  const scale = box.width / strip.offsetWidth;
  const past = (tab.right - box.right) / scale + margin;
  const short = (tab.left - box.left) / scale - margin;
  // A tab wider than the strip keeps its left edge.
  if (short < 0) strip.scrollLeft += short;
  else if (past > 0) strip.scrollLeft += Math.min(past, short);
};

// The horizontal list scrolls instead of overflowing the page: the scrollbar is hidden, the active
// tab is in view from the start and brought back into it when it changes, and an edge fades only on
// the side with more tabs.
const ScrollStrip = ({ children }: { children: ReactNode }) => {
  const { value } = useTabs();
  const ref = useRef<HTMLDivElement>(null);
  const fade = useScrollFade(ref);
  // Where the strip was last put, to tell it from where the reader has scrolled it since.
  const placed = useRef(0);
  // Before the paint, so the strip never shows anywhere else and the fade is measured where it is.
  // Again when the tabs or the strip change size (a web font, the text size, a turned phone).
  useLayoutEffect(() => {
    const strip = ref.current;
    if (!strip) return;
    const reveal = () => {
      revealActive(strip);
      placed.current = strip.scrollLeft;
    };
    reveal();
    return observeContent(strip, undefined, () => {
      // A strip with less left to scroll is moved back by the browser, not by the reader.
      const left = Math.min(Math.abs(placed.current), strip.scrollWidth - strip.clientWidth);
      if (Math.abs(Math.abs(strip.scrollLeft) - left) < 1) reveal();
    });
  }, []);
  // Not on mount, for the reason `revealActive` gives.
  const shown = useRef(value);
  useEffect(() => {
    if (shown.current === value) return;
    shown.current = value;
    ref.current?.querySelector(ACTIVE)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    placed.current = ref.current?.scrollLeft ?? 0;
  }, [value]);
  return (
    <div
      ref={ref}
      style={fade}
      className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {children}
    </div>
  );
};

export type TabProps = {
  /** Identifies the tab. The `Tabs.Panel` of the same `value` shows while it is active. */
  value: string;
  /** The text of the tab. */
  children: ReactNode;
  /**
   * Makes the trigger a link to this address, for tabs that are pages of their own (routes): it
   * is drawn through the app's `LinkProvider`, the one whose `value` is the `Tabs`' value is the
   * current page (`aria-current="page"`), and the list becomes a `nav` of links, which the Tab key
   * moves through. Give every trigger of the list an `href`. Pass the current page as the `Tabs`'
   * `value`; there are no `Tabs.Panel`s, the page is the panel.
   */
  href?: string;
  /** An icon component that takes a `className`, before the text. Default: none. */
  icon?: ElementType;
  /** A count or a short text in a pill after the tab's text, read as part of its name. */
  badge?: ReactNode;
  /**
   * Marks the tab as holding unsaved changes: a small dot in the warning colour after its text,
   * and the `dirty` label (`Unsaved changes`) added to its name for assistive technology.
   */
  dirty?: boolean;
  /** The tab cannot be picked, and the arrow keys skip it. Default `false`. */
  disabled?: boolean;
  /** Classes added to the tab. */
  className?: string;
};

const Trigger = ({
  value,
  children,
  icon: Icon,
  href,
  badge,
  dirty = false,
  disabled,
  className,
}: TabProps) => {
  const {
    value: active,
    onChange,
    orientation,
    variant,
    baseId,
    panels,
    registerTab,
    fallbackTabId,
    labels,
  } = useTabs();
  const isActive = value === active;
  const styles = TRIGGER_CLASSES[variant][orientation];
  const marked = useContext(MarkedContext);
  const inLinks = useContext(LinksContext);
  // A link is no tab: it names no panel.
  useLayoutEffect(() => (inLinks ? undefined : registerTab(value)), [inLinks, registerTab, value]);
  const classes = clsx(
    'flex shrink-0 items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-inset',
    isActive && styles.activeFocus ? styles.activeFocus : 'focus-visible:focus-indicator',
    styles.base,
    isActive
      ? (marked && styles.marked) || styles.active
      : [styles.inactive, disabled ? DISABLED_TEXT : [styles.idle ?? IDLE_TEXT, styles.hover]],
    className
  );
  const content = (
    <>
      {Icon && <Icon className="h-4 w-4" />}
      {children}
      {dirty && (
        <>
          <span
            aria-hidden="true"
            data-tab-dirty=""
            className={clsx(
              'size-2 shrink-0 rounded-full bg-amber-500',
              // On the accent fill of an active pill, a white rim keeps the dot apart from it.
              isActive && variant === 'pills' && 'ring-2 ring-white'
            )}
          />
          <span className="sr-only">{labels.dirty}</span>
        </>
      )}
      {badge !== undefined && (
        <span
          className={clsx(
            'text-3xs ms-auto rounded-full px-1.5 py-0.5 font-bold',
            isActive ? BADGE_CLASSES[variant].active : BADGE_CLASSES[variant].inactive
          )}
        >
          <bdi>{badge}</bdi>
        </span>
      )}
    </>
  );
  if (inLinks) {
    // A disabled link has no address (a plain `<a>`, out of the tab order) and says it is off.
    return (
      <AppLink
        data-tab-link=""
        href={disabled ? undefined : href}
        aria-current={isActive ? 'page' : undefined}
        aria-disabled={disabled || undefined}
        onClick={
          disabled
            ? undefined
            : (event) => {
                // A click that opens the page elsewhere (a modifier key, another button) leaves
                // the current one alone.
                const elsewhere =
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey;
                if (!elsewhere) onChange(value);
              }
        }
        className={clsx(classes, 'no-underline', disabled && 'cursor-not-allowed')}
      >
        {content}
      </AppLink>
    );
  }
  return (
    <button
      type="button"
      role="tab"
      id={tabId(baseId, value)}
      aria-selected={isActive}
      // Only the selected panel is rendered, and a set of tabs may have no panels at all
      // (navigation tabs): point at the panel from its own tab, and only if it exists.
      aria-controls={isActive && panels.has(value) ? panelId(baseId, value) : undefined}
      tabIndex={isActive || fallbackTabId === tabId(baseId, value) ? 0 : -1}
      disabled={disabled}
      onClick={() => onChange(value)}
      className={clsx(classes, 'disabled:cursor-not-allowed')}
    >
      {content}
    </button>
  );
};

const Panel = ({
  value,
  children,
  className,
}: {
  /** The `value` of its `Tabs.Trigger`. */
  value: string;
  /** What the tab shows. Mounted only while the tab is active: state kept inside is lost on a switch. */
  children: ReactNode;
  /** Classes added to the panel. */
  className?: string;
}) => {
  const { value: active, orientation, variant, baseId, registerPanel, tabs } = useTabs();
  // Registered while mounted, active or not, and before paint: a tab never shows without its link.
  useLayoutEffect(() => registerPanel(value), [registerPanel, value]);
  if (value !== active) return null;
  // Without its tab (an app that hides the list when one tab is left) nothing names it, and it is a
  // plain box. The same element either way: what it holds stays mounted as the tabs come and go.
  const hasTab = tabs === null || tabs.includes(value);
  return (
    <div
      role={hasTab ? 'tabpanel' : undefined}
      id={panelId(baseId, value)}
      aria-labelledby={hasTab ? tabId(baseId, value) : undefined}
      tabIndex={hasTab ? 0 : undefined}
      className={clsx(
        'focus-visible:focus-indicator focus-visible:ring-inset',
        PANEL_CLASSES[variant][orientation],
        className
      )}
    >
      {children}
    </div>
  );
};

export const Tabs = Object.assign(Root, { List, Trigger, Panel });
