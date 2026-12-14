import { describe, expect, it } from 'vitest';
import { isLayerClosed, modalAbove, pushLayer, type OverlayLayer } from './overlayStack';

const layer = (
  parent: OverlayLayer | null = null,
  modal = false,
  gatesShortcuts = true
): OverlayLayer => ({
  parent,
  modal,
  gatesShortcuts,
  escape: () => {},
});

describe('pushLayer', () => {
  it('puts the overlay opened last on top', () => {
    const modal = layer();
    const menu = layer(modal);
    expect(pushLayer(pushLayer([], modal), menu)).toEqual([modal, menu]);
  });

  it('puts an overlay under the ones opened from it that joined first', () => {
    // Both open on mount: the menu's effect runs before the modal's.
    const modal = layer();
    const popover = layer(modal);
    const menu = layer(popover);
    expect(pushLayer([menu], modal)).toEqual([modal, menu]);
    expect(pushLayer([popover, menu], modal)).toEqual([modal, popover, menu]);
    expect(pushLayer(pushLayer([menu], modal), popover)).toEqual([modal, popover, menu]);
  });

  it('leaves the order of unrelated overlays alone', () => {
    const tooltip = layer();
    const drawer = layer();
    const select = layer(drawer);
    expect(pushLayer([tooltip, select], drawer)).toEqual([tooltip, drawer, select]);
    expect(pushLayer([select], tooltip)).toEqual([select, tooltip]);
  });

  it('returns a new stack', () => {
    const stack: OverlayLayer[] = [layer()];
    expect(pushLayer(stack, layer())).not.toBe(stack);
    expect(stack).toHaveLength(1);
  });
});

describe('modalAbove', () => {
  it('is true for a modal opened above the page', () => {
    expect(modalAbove([layer(null, true)], null)).toBe(true);
  });

  it('is true for a modal that is not the layer or one of its ancestors', () => {
    const page = layer();
    const modal = layer(null, true);
    expect(modalAbove([page, modal], page)).toBe(true);
    // A modal opened from a sibling overlay is not an ancestor either.
    expect(modalAbove([modal], layer())).toBe(true);
  });

  it('is false when the modal is the layer itself', () => {
    const modal = layer(null, true);
    expect(modalAbove([modal], modal)).toBe(false);
  });

  it('is false when the modal is an ancestor of the layer', () => {
    const modal = layer(null, true);
    const panel = layer(modal);
    const menu = layer(panel);
    expect(modalAbove([modal, panel], panel)).toBe(false);
    expect(modalAbove([modal, panel, menu], menu)).toBe(false);
  });

  it('is true for a modal opened from the layer', () => {
    const drawer = layer();
    const modal = layer(drawer, true);
    expect(modalAbove([drawer, modal], drawer)).toBe(true);
  });

  it('is false for floating panels only', () => {
    const popover = layer();
    const menu = layer(popover);
    expect(modalAbove([popover, menu], null)).toBe(false);
    expect(modalAbove([popover, menu], popover)).toBe(false);
    expect(modalAbove([], null)).toBe(false);
  });
});

describe('isLayerClosed', () => {
  it('is false on the page', () => {
    expect(isLayerClosed([], null)).toBe(false);
    expect(isLayerClosed([layer()], null)).toBe(false);
  });

  it('is false for a layer that is open', () => {
    const drawer = layer();
    expect(isLayerClosed([drawer], drawer)).toBe(false);
  });

  it('is true for a layer that is not in the stack', () => {
    expect(isLayerClosed([], layer())).toBe(true);
    expect(isLayerClosed([layer()], layer())).toBe(true);
  });

  it('is true when an ancestor is not in the stack', () => {
    const dialog = layer();
    const popover = layer(dialog);
    expect(isLayerClosed([popover], popover)).toBe(true);
    expect(isLayerClosed([dialog, popover], popover)).toBe(false);
  });

  it('skips a layer that does not gate shortcuts', () => {
    // The sidebar's layer is open only while it is expanded on hover, its content is always live.
    const sidebar = layer(null, false, false);
    const inside = layer(sidebar);
    expect(isLayerClosed([], sidebar)).toBe(false);
    expect(isLayerClosed([inside], inside)).toBe(false);
    expect(isLayerClosed([], inside)).toBe(true);
  });
});
