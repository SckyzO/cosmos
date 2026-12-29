import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from 'react';
import { OVERLAY_ROOT_SELECTOR, returnCandidates, type FocusRecord } from './focusReturn';
import { pushLayer, type OverlayLayer } from './overlayStack';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

// The open overlays, bottom first.
let openLayers: readonly OverlayLayer[] = [];

// One document listener for every overlay, so one Escape closes one overlay. In the bubble
// phase, and an Escape whose default was prevented is left alone: it was handled already,
// by a component that closes something on Escape itself, or by a third-party layer (Radix
// dismisses in the capture phase and prevents the default, so the CommandPalette dialog,
// built on cmdk, closes alone and the overlays under it stay open).
const onEscapeKeyDown = (e: KeyboardEvent) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  const top = openLayers[openLayers.length - 1];
  if (!top) return;
  e.preventDefault();
  top.escape();
};

/** The open overlays, bottom first: what a page shortcut checks for a modal above it. */
export const openOverlayLayers = (): readonly OverlayLayer[] => openLayers;

// Told of each overlay as it joins the stack.
const openListeners = new Set<(layer: OverlayLayer) => void>();

/**
 * Calls `listener` with each overlay that opens from now on, as it joins the stack (a layout
 * effect): a tooltip hides when a modal opens over it. Returns the function that stops it.
 */
export const onOverlayOpen = (listener: (layer: OverlayLayer) => void): (() => void) => {
  openListeners.add(listener);
  return () => {
    openListeners.delete(listener);
  };
};

const OverlayLayerContext = createContext<OverlayLayer | null>(null);
/** Wraps an overlay's content, so the overlays opened from it stack above it. */
export const OverlayLayerProvider = OverlayLayerContext.Provider;

/** The layer of the overlay the caller sits in (`OverlayLayerProvider`), `null` on the page. */
export const useParentOverlayLayer = (): OverlayLayer | null => useContext(OverlayLayerContext);

export type OverlayLayerOptions = {
  /**
   * The overlay shuts the page behind it out (a dialog, a drawer with a backdrop): the page's
   * shortcuts are silent while it is open. Default `false`, a panel next to its trigger.
   */
  modal?: boolean;
  /**
   * The shortcuts registered inside the overlay run only while it is open. Default `true`; `false`
   * for a layer around content that is always on screen (the sidebar's).
   */
  gatesShortcuts?: boolean;
};

/**
 * Puts an overlay (a dialog, a drawer, a floating panel) in the stack of open overlays while
 * `open`. Escape, wherever focus is, calls the `onEscape` of the top one only: a menu open
 * in a modal closes, the modal stays until the next Escape.
 *
 * The overlay opened last is on top, and above the overlay it was opened from even when
 * both open on mount: give the returned layer to the overlay's content with
 * `OverlayLayerProvider`.
 *
 * The layer joins the stack in a layout effect, as the overlay is committed: an Escape pressed
 * before the passive effects have run (a slow commit) already reaches it.
 *
 * `modal` is read when a shortcut is pressed, so a drawer that gains or loses its backdrop
 * while open changes with it.
 */
export function useOverlayLayer(
  open: boolean,
  onEscape: () => void,
  { modal = false, gatesShortcuts = true }: OverlayLayerOptions = {}
): OverlayLayer {
  const parent = useParentOverlayLayer();
  // The latest callback, so a new inline `onEscape` doesn't move the layer to the top.
  const latest = useRef({ onEscape, modal });
  useInsertionEffect(() => {
    latest.current = { onEscape, modal };
  });
  const [layer] = useState<OverlayLayer>(() => ({
    parent,
    get modal() {
      return latest.current.modal;
    },
    gatesShortcuts,
    escape: () => latest.current.onEscape(),
  }));

  useLayoutEffect(() => {
    if (!open) return;
    openLayers = pushLayer(openLayers, layer);
    document.addEventListener('keydown', onEscapeKeyDown);
    for (const listener of [...openListeners]) listener(layer);
    return () => {
      openLayers = openLayers.filter((other) => other !== layer);
      if (openLayers.length === 0) document.removeEventListener('keydown', onEscapeKeyDown);
    };
  }, [open, layer]);

  return layer;
}

const PortalContainerContext = createContext<HTMLElement | null | undefined>(undefined);

/**
 * Gives the floating panels opened inside a modal dialog (Dialog, Drawer) the element to
 * render into: the dialog itself, so `aria-modal` doesn't hide them from assistive technology.
 * `null` while the dialog's element isn't mounted yet.
 *
 * The element must be the box the panels' fixed position is relative to, as
 * `useAnchorPosition` places them against its origin: either the viewport itself, an element
 * fixed at `inset-0` (Dialog), or an element with a transform (the Drawer panel, which slides
 * with `translate`).
 */
export const PortalContainerProvider = PortalContainerContext.Provider;

/**
 * Where a floating panel renders: the element of the modal dialog it was opened in,
 * `undefined` outside any (`useTopLayerHost` then), `null` while that dialog isn't mounted yet
 * (render nothing until it is).
 */
export const usePortalContainer = () => useContext(PortalContainerContext);

export type OutsideClickOptions = {
  /** Panel is open: listen while true. */
  open: boolean;
  /** Called on a mousedown outside the panel and `insideRefs`. */
  onOutsideClick: () => void;
  /**
   * The parts of the widget outside the panel, its trigger first: a mousedown on them is not
   * outside, so the trigger's own click can toggle the panel.
   */
  insideRefs: ReadonlyArray<RefObject<HTMLElement | null>>;
};

/**
 * Outside click for floating panels: calls `onOutsideClick` on a mousedown anywhere but the
 * panel and `insideRefs`. A document listener, not a click-catching backdrop, so the click
 * still reaches what is under the pointer, and the panel needs no layer of its own.
 *
 * Spread the returned `onMouseDownCapture` on the panel. It marks the events that start in
 * the panel's React tree, which the document listener then skips: a panel nested in this one
 * and portaled elsewhere (a menu opened from a popover) counts as inside, as React events do.
 */
export function useOutsideClick<T extends HTMLElement>({
  open,
  onOutsideClick,
  insideRefs,
}: OutsideClickOptions): { onMouseDownCapture: (e: ReactMouseEvent<T>) => void } {
  // The last mousedown seen inside the React tree: compared, never reset, so an event a
  // handler stopped before the document can't leave a stale flag behind.
  const inside = useRef<Event | null>(null);
  const latest = useRef({ onOutsideClick, insideRefs });
  useEffect(() => {
    latest.current = { onOutsideClick, insideRefs };
  });

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (e === inside.current) return;
      const target = e.target as Node;
      if (latest.current.insideRefs.some((ref) => ref.current?.contains(target))) return;
      latest.current.onOutsideClick();
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [open]);

  const onMouseDownCapture = useCallback((e: ReactMouseEvent<T>) => {
    inside.current = e.nativeEvent;
  }, []);
  return { onMouseDownCapture };
}

const isVisible = (el: HTMLElement) => el.getClientRects().length > 0;

const isGroupedRadio = (el: HTMLElement): el is HTMLInputElement =>
  el instanceof HTMLInputElement && el.type === 'radio' && el.name !== '';

/**
 * The Tab stops among `elements`, in their order: the browser skips a control with
 * `tabindex="-1"` (a menu item, a roving segment), and every radio of a named group but one, the
 * checked one (the first when none is).
 */
const tabStops = (elements: HTMLElement[]): HTMLElement[] => {
  const groupStop = new Map<string, HTMLInputElement>();
  for (const el of elements) {
    if (!isGroupedRadio(el)) continue;
    const kept = groupStop.get(el.name);
    if (!kept || (el.checked && !kept.checked)) groupStop.set(el.name, el);
  }
  return elements.filter(
    (el) => el.tabIndex >= 0 && (!isGroupedRadio(el) || groupStop.get(el.name) === el)
  );
};

// What each open overlay noted as it opened, by its root element, so an overlay opened from
// inside it can pass the focus on to where it came from.
const focusRecords = new WeakMap<Element, FocusRecord>();

/** Notes the element that has the focus now, and the overlay it is in. */
export const noteFocusOpener = (): FocusRecord => {
  const active = document.activeElement;
  const opener = active && active !== document.body ? active : null;
  return { opener, openerOverlay: opener?.closest(OVERLAY_ROOT_SELECTOR) ?? null };
};

/** Keeps `record` for the overlay whose root is `root`, for the overlays opened from it. */
export const keepFocusRecord = (root: Element, record: FocusRecord) => {
  focusRecords.set(root, record);
};

// The element a closing overlay's own focus trap (Radix's, under CommandPalette) took the focus back
// from, in the commit that closes the overlay and opens or closes a dialog.
let heldBack: Element | null = null;

/**
 * Notes that `element` was given the focus and had it taken back by an overlay that is closing,
 * which gives it the focus once its trap is off: a dialog that opens or closes in the same commit
 * counts it as focused, and looks for nothing else to focus. `null` once the trap is off.
 */
export const noteHeldBackFocus = (element: Element | null) => {
  heldBack = element;
};

// A candidate that is connected but inert or hidden (a field in a closed drawer) refuses `focus()`
// without a word: it counts once it has the focus, or once a closing overlay took it back.
const takesFocus = (candidate: Element) => {
  if (!(candidate instanceof HTMLElement || candidate instanceof SVGElement)) return false;
  candidate.focus({ preventScroll: true });
  return document.activeElement === candidate || heldBack === candidate;
};

/**
 * Gives the focus back: to `preferred` if it takes it, else to the first of the `record`'s
 * candidates that does (the opener, then the opener of the overlay it sat in, and so on).
 */
export function returnFocusTo(record: FocusRecord, preferred?: RefObject<HTMLElement | null>) {
  if (preferred?.current && takesFocus(preferred.current)) return;
  for (const candidate of returnCandidates(record, (overlay) => focusRecords.get(overlay))) {
    if (takesFocus(candidate)) return;
  }
}

export type FocusTrapOptions = {
  /**
   * The element to focus on open, over the one `autoFocus` already focused, the first focusable
   * element and the container.
   */
  initialFocus?: RefObject<HTMLElement | null>;
  /**
   * The element to give the focus back to on close, over the opener and, when the opener is
   * gone, the opener of the overlay it sat in.
   */
  returnFocus?: RefObject<HTMLElement | null>;
  /**
   * Keep Tab inside the container. Default `true`. `false` for a non-modal overlay (a drawer with
   * no backdrop): the focus still moves in and back, and Tab leaves it at either end. Read when Tab
   * is pressed, so an overlay that gains or loses its backdrop while open follows.
   */
  modal?: boolean;
};

/**
 * Focus management for modal overlays. While `active`:
 * - moves focus in, first match wins: `initialFocus`, an element inside that already has the
 *   focus (`autoFocus`), the first focusable element inside, the container itself,
 * - traps Tab / Shift+Tab so focus cannot leave the container into the inert
 *   background, unless `modal` is `false`,
 * - on close/unmount, gives focus back, first match wins: `returnFocus`, whatever was focused
 *   before opening, then, when that is gone (a menu item whose menu closed) or inert, the opener
 *   of the overlay it sat in.
 *
 * What had the focus is kept for the overlays opened from inside the container, which they pass
 * the focus on to when their own opener is gone. It is found by `data-overlay-root` (or
 * `cmdk-dialog`): put the attribute on the container.
 *
 * `aria-modal="true"` only promises AT that the background is inert; it does
 * not keep keyboard focus in. This hook is what makes that promise real.
 *
 * Attach the returned ref to the container and give it `tabIndex={-1}` so the
 * container is focusable as a fallback when it holds no focusable children.
 */
export function useFocusTrap<T extends HTMLElement>(
  active: boolean,
  options: FocusTrapOptions = {}
): RefObject<T | null> {
  const ref = useRef<T>(null);
  // The options of the latest render, for the return: an insertion effect runs before the layout
  // cleanup of the same commit, so a dialog that closes returns to the `returnFocus` of that render.
  const latest = useRef(options);
  useInsertionEffect(() => {
    latest.current = options;
  });

  // What had the focus as the overlay opens, noted before the commit's layout phase: React focuses
  // a child with `autoFocus` there, ahead of the effect below, and the opener would be that field.
  const opened = useRef<FocusRecord | null>(null);
  useInsertionEffect(() => {
    opened.current = active ? noteFocusOpener() : null;
  }, [active]);

  // A layout effect: focus moves in as the overlay is committed, not a frame later.
  useLayoutEffect(() => {
    if (!active) return;
    const node = ref.current;
    if (!node) return;

    const record = opened.current ?? noteFocusOpener();
    keepFocusRecord(node, record);
    // A control drawn with `display: none` (a strip hidden below a breakpoint) takes no focus:
    // as the first or the last item it would let Tab leave the container, or go nowhere.
    const focusables = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isVisible);

    // The `initialFocus` of the render that opened it: read here, not from `latest`, which a later
    // render may have moved on.
    const wanted = options.initialFocus?.current;
    // The focus as this dialog sees it: an overlay that closes in this very commit may still hold it,
    // and gives it to the last element noted (`noteHeldBackFocus`) once it is gone.
    const focused = heldBack ?? document.activeElement;
    const kept = node.contains(focused) && focused !== node;
    // A target that takes no focus (disabled, hidden) leaves the focus to the default: aria-modal
    // promises the focus is in the dialog.
    if (!(wanted && takesFocus(wanted)) && !kept) {
      (focusables()[0] ?? node).focus({ preventScroll: true });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      // A floating panel open in the container renders inside it and moves focus out of
      // itself on Tab (`usePortalFocus`): leave a Tab it handled alone.
      if (e.key !== 'Tab' || e.defaultPrevented || latest.current.modal === false) return;
      const items = tabStops(focusables());
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      // The browser moves on from where the focus is in the document, which may be no Tab stop (a
      // heading given the focus, the container itself): it leaves the container when no Tab stop
      // lies that way, and the focus wraps to the other end instead.
      const current = document.activeElement;
      const side = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
      const leaving = !current || !items.some((el) => current.compareDocumentPosition(el) & side);
      if (!leaving) return;
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0]).focus();
    };

    node.addEventListener('keydown', onKeyDown);
    return () => {
      node.removeEventListener('keydown', onKeyDown);
      returnFocusTo(record, latest.current.returnFocus);
    };
    // Only `active` re-runs it: a new `initialFocus` or `returnFocus` ref must not move the focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  return ref;
}

export type PortalFocusOptions = {
  /** Panel is open. Focus moves in once the panel element is mounted. */
  open: boolean;
  /** Closes the panel (Tab out, focus moved elsewhere). */
  onClose: () => void;
  /** The button that opened the panel: focus returns to it on close. */
  triggerRef: RefObject<HTMLElement | null>;
  /** Element to focus on open. Default: first focusable element, else the panel. */
  initialFocus?: (panel: HTMLElement) => HTMLElement | null | undefined;
};

export type PortalFocusProps<T extends HTMLElement> = {
  ref: (node: T | null) => void;
  onFocusCapture: (e: ReactFocusEvent<T>) => void;
  /** Marks the panel as an overlay root: it keeps its trigger for the dialogs opened from it. */
  'data-overlay-root': '';
};

/**
 * Focus management for non-modal panels portaled out of their trigger's place
 * (popovers, menus, pickers). Without it, keyboard users would Tab through the
 * whole page before reaching the panel. While open:
 * - moves focus into the panel when it opens (not when it is open on mount,
 *   so `defaultOpen` panels don't steal focus from the page),
 * - Tab past the last element moves on to the element after the trigger, and
 *   Shift+Tab before the first one goes back to the trigger: the panel sits
 *   in the tab order right after its trigger, and closes on the way out,
 * - closes when focus moves from the panel to anywhere else but the trigger,
 * - on close, puts focus back on the trigger if it was left inside the panel.
 *
 * Escape is not handled here: the panel takes part in the overlay stack
 * (`useOverlayLayer`), and closing it on Escape puts focus back on the trigger.
 *
 * Spread the returned props on the panel and give it `tabIndex={-1}` so it can
 * take focus when it holds no focusable children. `onFocusCapture` tells focus
 * moving within the panel's React tree, a nested panel portaled elsewhere
 * included, from focus leaving it.
 */
export function usePortalFocus<T extends HTMLElement>({
  open,
  onClose,
  triggerRef,
  initialFocus,
}: PortalFocusOptions): PortalFocusProps<T> {
  // A callback ref held in state: the panel can mount a render after `open`
  // turns true (it waits for the trigger's rect), and the effect must see it.
  const [panel, setPanel] = useState<T | null>(null);
  const openOnMount = useRef(open);
  // Latest callbacks, so a new inline `onClose` doesn't re-run the effect
  // (which would move focus back to the first item on every render).
  const latest = useRef({ onClose, initialFocus });
  useEffect(() => {
    latest.current = { onClose, initialFocus };
  });
  // The last focus event seen in the panel's React tree, the element it was on,
  // and whether focus is in that tree: set by `onFocusCapture`, which runs
  // before the document's focusin listener.
  const focus = useRef<{ event: Event | null; target: Element | null; inside: boolean }>({
    event: null,
    target: null,
    inside: false,
  });
  const onFocusCapture = useCallback((e: ReactFocusEvent<T>) => {
    focus.current = { event: e.nativeEvent, target: e.target, inside: true };
  }, []);

  useEffect(() => {
    if (!open) {
      openOnMount.current = false;
      return;
    }
    if (!panel) return;
    // A dialog opened from an item of this panel, which then closes, gives the focus back to the
    // panel's trigger: the panel (`data-overlay-root`) keeps its trigger as its opener.
    const trigger = triggerRef.current;
    keepFocusRecord(panel, {
      opener: trigger,
      openerOverlay: trigger?.closest(OVERLAY_ROOT_SELECTOR) ?? null,
    });
    const close = () => latest.current.onClose();
    const focusables = () =>
      Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isVisible);

    if (!openOnMount.current) {
      const target = latest.current.initialFocus?.(panel) ?? focusables()[0] ?? panel;
      target.focus();
    }
    openOnMount.current = false;
    const focusedNow = document.activeElement;
    if (panel.contains(focusedNow)) {
      focus.current = { ...focus.current, target: focusedNow, inside: true };
    }

    // Next tabbable element after the trigger, outside the panel. For a trigger in another panel, in
    // that panel only: what follows it in the document is the page the panel is drawn over.
    const afterTrigger = (): HTMLElement | null => {
      const trigger = triggerRef.current;
      if (!trigger) return null;
      const layerOf = (el: Element) => el.closest('[data-cosmos-top-layer]');
      const layer = layerOf(trigger);
      const all = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !panel.contains(el) && layerOf(el) === layer && isVisible(el)
      );
      return all[all.indexOf(trigger) + 1] ?? null;
    };

    const onPanelKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      // Only elements Tab can reach: menu items with tabIndex -1 are focused
      // with the arrow keys, and Tab from one of them goes to the next
      // tabbable element after it, or leaves the panel when there is none.
      const tabbable = focusables().filter((el) => el.tabIndex >= 0);
      const current = document.activeElement;
      const side = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
      const leaving =
        !current || !tabbable.some((el) => current.compareDocumentPosition(el) & side);
      if (!leaving) return;
      e.preventDefault();
      const trigger = triggerRef.current;
      const next = e.shiftKey ? trigger : (afterTrigger() ?? trigger);
      // Focusing the trigger doesn't count as leaving (see onFocusIn), so
      // close explicitly; any other target closes through focusin.
      if (next === trigger) close();
      next?.focus();
    };
    const onFocusIn = (e: FocusEvent) => {
      const state = focus.current;
      if (e === state.event) return;
      // Back where it was, with no event of React's: it gives the focus back itself when the
      // landmark the panel is drawn in moves. In a panel opened from this one, too.
      if (state.inside && e.target === state.target) return;
      const wasInside = state.inside;
      state.inside = false;
      // Focus came from outside the panel: not ours to close. It went to the
      // trigger: its own click handler toggles the panel. Focus going to
      // nothing (window blur, click on a non-focusable spot) fires no focusin.
      if (!wasInside || e.target === triggerRef.current) return;
      close();
    };

    document.addEventListener('focusin', onFocusIn);
    panel.addEventListener('keydown', onPanelKeyDown);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      panel.removeEventListener('keydown', onPanelKeyDown);
      focus.current.inside = false;
      // By now the panel is unmounted: focus left inside it fell back to <body>.
      const focused = document.activeElement;
      if (!focused || focused === document.body || panel.contains(focused)) {
        // eslint-disable-next-line react-hooks/exhaustive-deps -- the trigger as it is now, not at open
        triggerRef.current?.focus();
      }
    };
  }, [open, panel, triggerRef]);

  return { ref: setPanel, onFocusCapture, 'data-overlay-root': '' };
}

/**
 * Carries the generated title id from a compound dialog's Root down to its
 * Header, so Root can point `aria-labelledby` at the heading Header renders.
 */
const DialogTitleContext = createContext<string | undefined>(undefined);
export const DialogTitleProvider = DialogTitleContext.Provider;
export const useDialogTitleId = () => useContext(DialogTitleContext);

/** What names a dialog: its own label, or the id of the title its header rendered. */
export type DialogName = { label?: string; titleId?: string };

/** Carries the name of a dialog down to its body, a region of that name while it scrolls. */
const DialogNameContext = createContext<DialogName>({});
export const DialogNameProvider = DialogNameContext.Provider;
export const useDialogName = () => useContext(DialogNameContext);

/** The id of the description a dialog's header writes under its title, from the title's id. */
export const dialogDescriptionId = (titleId: string) => `${titleId}-description`;
