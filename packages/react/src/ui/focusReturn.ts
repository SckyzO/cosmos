// Internal to the package: where the focus goes back to when an overlay closes. Not exported
// from the barrel.

/**
 * What an overlay noted as it opened: the element that had the focus (`opener`), and the
 * overlay that element is in, if any (`openerOverlay`).
 */
export type FocusRecord = { opener: Element | null; openerOverlay: Element | null };

/** The element of an overlay that keeps a `FocusRecord`: a dialog, a drawer, the command palette. */
export const OVERLAY_ROOT_SELECTOR = '[data-overlay-root], [cmdk-dialog]';

/**
 * The elements to give the focus back to, best first: the opener, then, when the opener sat in an
 * overlay (a menu item that opened a dialog, closing the menu), that overlay's own opener, and so
 * on up. `recordOf` gives the record of an overlay, if it kept one. Stops at an overlay it has
 * seen already, and a record with no opener adds nothing.
 */
export function returnCandidates(
  first: FocusRecord,
  recordOf: (overlay: Element) => FocusRecord | undefined
): Element[] {
  const candidates: Element[] = [];
  const seen = new Set<Element>();
  let record: FocusRecord | undefined = first;
  while (record) {
    if (record.opener) candidates.push(record.opener);
    const overlay: Element | null = record.openerOverlay;
    if (!overlay || seen.has(overlay)) break;
    seen.add(overlay);
    record = recordOf(overlay);
  }
  return candidates;
}
