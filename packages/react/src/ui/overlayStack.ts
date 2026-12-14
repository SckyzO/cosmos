/**
 * An open overlay (a dialog, a drawer, a floating panel) in the stack `useOverlayLayer`
 * (`overlayA11y.tsx`) keeps: Escape calls `escape` of the top one only. `parent` is the
 * overlay it was opened from, if any. `modal` is whether the page behind it is out of
 * reach (a dialog, a drawer with a backdrop), so the page's shortcuts are silent.
 * `gatesShortcuts` is whether the shortcuts registered inside it run only while it is open: true
 * for an overlay that renders its content while closed (a drawer) or while it leaves (a dialog),
 * false for a layer that wraps content that is always on screen (the sidebar's).
 */
export type OverlayLayer = {
  readonly parent: OverlayLayer | null;
  readonly modal: boolean;
  readonly gatesShortcuts: boolean;
  readonly escape: () => void;
};

const isWithin = (layer: OverlayLayer, ancestor: OverlayLayer) => {
  for (let p = layer.parent; p; p = p.parent) if (p === ancestor) return true;
  return false;
};

/**
 * `stack`, bottom first, with `layer` on top, but under the layers opened from it: React runs
 * a child's effects before its parent's, so a panel open on mount inside a dialog open on
 * mount joins the stack before the dialog does.
 */
export function pushLayer(
  stack: readonly OverlayLayer[],
  layer: OverlayLayer
): readonly OverlayLayer[] {
  const at = stack.findIndex((other) => isWithin(other, layer));
  return at === -1 ? [...stack, layer] : [...stack.slice(0, at), layer, ...stack.slice(at)];
}

/**
 * Whether `stack` holds a modal layer that is neither `own` nor one of its ancestors: the
 * layer `own` sits in is under a modal it was not opened from. `own` is `null` for the page.
 */
export function modalAbove(stack: readonly OverlayLayer[], own: OverlayLayer | null): boolean {
  return stack.some((layer) => layer.modal && layer !== own && !(own && isWithin(own, layer)));
}

/**
 * Whether `own`, the layer a shortcut is registered in, or one of its ancestors that gates
 * shortcuts is not in `stack`: the overlay is closed, or leaving, and its content is not live.
 * `own` is `null` for the page.
 */
export function isLayerClosed(stack: readonly OverlayLayer[], own: OverlayLayer | null): boolean {
  for (let layer = own; layer; layer = layer.parent) {
    if (layer.gatesShortcuts && !stack.includes(layer)) return true;
  }
  return false;
}
