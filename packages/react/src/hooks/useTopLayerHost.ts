import { useLayoutEffect, useState, type RefObject } from 'react';

// The landmarks an app draws its page in.
const LANDMARK = [
  ':is(main, nav, aside, header, footer, search):not([role])',
  '[role="main"]',
  '[role="navigation"]',
  '[role="complementary"]',
  '[role="banner"]',
  '[role="contentinfo"]',
  '[role="search"]',
  '[role="region"]',
  'section:is([aria-label], [aria-labelledby]):not([role])',
].join(',');

// The outermost one: the nearer to the page, the less there is around the panel to style it. Never
// one in a `<form>`: a button or a field of the panel would belong to the form, and submit it.
const landmarkOf = (anchor: Element): Element | null => {
  let found: Element | null = null;
  for (
    let landmark = anchor.closest(LANDMARK);
    landmark;
    landmark = landmark.parentElement?.closest(LANDMARK) ?? null
  ) {
    if (!landmark.closest('form')) found = landmark;
  }
  return found;
};

/**
 * Where a host goes in `landmark`: before its last child, so the first and the last ones stay so
 * while a panel is open, and `first:`, `last:`, `space-y-*` and `divide-y` give the page the same
 * layout. Before the whole `<Suspense>` or `<Activity>` boundary (a pair of React's comments) that
 * child is in, if any: React would take the host for a part of it while it hydrates.
 */
const placeIn = (landmark: Element): Node | null => {
  let place: Node | null = landmark.lastElementChild;
  let closed = 0;
  for (let node = place?.previousSibling; node; node = node.previousSibling) {
    if (!(node instanceof Comment)) continue;
    if (/^\/[$&]/.test(node.data)) closed += 1;
    else if (!/^[$&]/.test(node.data)) continue;
    else if (closed > 0) closed -= 1;
    else place = node;
  }
  return place;
};

const createHost = (zClassName: string) => {
  const host = document.createElement('div');
  host.className = zClassName;
  host.setAttribute('popover', 'manual');
  host.dataset.cosmosTopLayer = '';
  // Without the frame a browser gives a popover or a landmark its children, and with no size: only
  // the panel in it shows. Drawn even out of the top layer, where a browser hides a popover.
  Object.assign(host.style, {
    display: 'block',
    position: 'fixed',
    inset: '0 auto auto 0',
    width: '0',
    height: '0',
    minWidth: '0',
    minHeight: '0',
    margin: '0',
    padding: '0',
    border: '0',
    outline: 'none',
    boxShadow: 'none',
    opacity: '1',
    overflow: 'visible',
    color: 'inherit',
    background: 'none',
  });
  return host;
};

// What a panel would take from its landmark, a dark navigation bar or a small footer, set back to
// what the page gives it.
const COPIED = [
  'fontFamily',
  'fontSize',
  'fontStyle',
  'fontWeight',
  'letterSpacing',
  'textAlign',
  'textIndent',
  'textShadow',
  'textTransform',
  'whiteSpace',
  'wordSpacing',
  'overflowWrap',
  'wordBreak',
  'cursor',
  'userSelect',
] as const;

const takePageText = (host: HTMLElement) => {
  // At the end of `<body>`, it has it already.
  if (host.parentElement === document.body) return;
  const page = getComputedStyle(document.body);
  for (const property of COPIED) host.style[property] = page[property];
  // Read in pixels: as a ratio again, so a smaller text in the panel gets shorter lines.
  const lineHeight = parseFloat(page.lineHeight) / parseFloat(page.fontSize);
  host.style.lineHeight = lineHeight ? String(lineHeight) : page.lineHeight;
  Object.assign(host.style, {
    // A variable, so a panel that switches the theme follows it.
    color: 'var(--color-text-base)',
    pointerEvents: 'auto',
    visibility: 'visible',
  });
};

// The hosts of the panels on screen, in the order they opened, and how many overlays hold them down.
const shownHosts = new Set<HTMLElement>();
let holds = 0;

const isInLayer = (host: HTMLElement) => host.matches(':popover-open');

const placeInLayer = (host: HTMLElement) => {
  if (!('showPopover' in host) || !host.isConnected) return;
  if (isInLayer(host) === (holds === 0)) return;
  if (holds > 0) host.hidePopover();
  else host.showPopover();
};

// Follows the page while a panel is open. An app that moves the landmark (a sorted list of cards)
// takes the panel out of the top layer, and no event says so. The Font and Text size settings are
// attributes of `<html>`.
let following: MutationObserver | null = null;

const followPage = () => {
  if (shownHosts.size === 0) {
    following?.disconnect();
    following = null;
  } else if (!following && 'showPopover' in document.body) {
    following = new MutationObserver((records) => {
      if (records.some((record) => record.type === 'attributes')) shownHosts.forEach(takePageText);
      const hosts = [...shownHosts].filter((host) => host.isConnected);
      if (holds > 0 || hosts.every(isInLayer)) return;
      // All of them, in the order they opened: the last one shown is in front.
      for (const host of hosts) {
        if (isInLayer(host)) host.hidePopover();
        host.showPopover();
      }
    });
    following.observe(document, { childList: true, subtree: true });
    following.observe(document.documentElement, { attributes: true });
  }
};

/**
 * Takes the open panels out of the top layer, back to their z-index, until the function it returns
 * is called: for an overlay that covers them and is not in the top layer itself (the
 * `CommandPalette`). A landmark with a `transform` may cut or move a panel meanwhile.
 */
export const holdTopLayer = (): (() => void) => {
  holds += 1;
  if (holds === 1) shownHosts.forEach(placeInLayer);
  return () => {
    holds -= 1;
    if (holds === 0) shownHosts.forEach(placeInLayer);
  };
};

const show = (host: HTMLElement, anchor: Element) => {
  const landmark = 'showPopover' in host ? landmarkOf(anchor) : null;
  if (landmark) landmark.insertBefore(host, placeIn(landmark));
  else document.body.append(host);
  takePageText(host);
  shownHosts.add(host);
  placeInLayer(host);
  followPage();
};

const remove = (host: HTMLElement) => {
  shownHosts.delete(host);
  followPage();
  // Out of the document, a popover leaves the top layer too.
  host.remove();
};

export type TopLayerHostOptions = {
  /** What the panel opens next to: the host goes in its landmark. */
  anchorRef: RefObject<HTMLElement | null>;
  /** The panel is on screen, its exit included. */
  shown: boolean;
  /** The element of the modal dialog the panel opens in (`usePortalContainer`): it is the host. */
  container: HTMLElement | null | undefined;
  /** The z-index class, for a browser without popovers. */
  zClassName: string;
};

/**
 * The element an open floating panel is portaled to: a box of its own in the landmark of its anchor,
 * so the panel is part of a landmark as its trigger is, or at the end of `<body>` when the anchor is
 * in none. `null` while the panel is hidden, and until the box is on the page: what the panel holds
 * mounts in the document, where it can measure itself and take the focus.
 *
 * The box is a `popover="manual"`, shown in the browser's top layer: no `overflow`, `transform` or
 * `z-index` of the landmark cuts or covers the panel, and the browser never closes it by itself. A
 * browser without popovers gets the box at the end of `<body>`.
 *
 * In a modal dialog the panel renders in the dialog itself, a landmark for assistive technology.
 *
 * Internal to the package, not exported.
 */
export function useTopLayerHost({
  anchorRef,
  shown,
  container,
  zClassName,
}: TopLayerHostOptions): HTMLElement | null {
  const [host, setHost] = useState<HTMLElement | null>(null);
  // Set when the anchor wasn't attached yet, as in `useAnchorPosition`: re-runs the effect once.
  const [missed, setMissed] = useState(false);
  const ownHost = shown && container === undefined;

  // A layout effect: the panel is in place before it is measured and painted.
  useLayoutEffect(() => {
    if (!ownHost) return;
    const anchor = anchorRef.current;
    if (!anchor) {
      setMissed(true);
      return;
    }
    const next = createHost(zClassName);
    show(next, anchor);
    setHost(next);
    return () => {
      remove(next);
      setHost(null);
    };
  }, [ownHost, anchorRef, missed, zClassName]);

  if (container !== undefined) return container;
  return shown ? host : null;
}
