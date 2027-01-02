/** A toast of sonner's list, and the card on the page that draws it. */
export type ToastMatch<Toast, Card> = { toast: Toast; card: Card };

/**
 * Finds the card of each toast. Sonner writes nothing on a card that names its toast, but it keeps
 * both in the same order, the newest first: what is left unmatched on each side is paired from the
 * oldest, which also holds while the toasts come in one at a time in front of cards already drawn.
 *
 * A match lasts as long as its card. A toast that leaves keeps its own until the card is gone, so a
 * new one never takes it. Returns `known` itself when nothing changed.
 */
export function matchCards<Toast extends { id: number | string }, Card>(
  known: readonly ToastMatch<Toast, Card>[],
  toasts: readonly Toast[],
  cards: readonly Card[],
  sameStack: (toast: Toast, card: Card) => boolean
): readonly ToastMatch<Toast, Card>[] {
  const byId = new Map(toasts.map((toast) => [toast.id, toast]));
  const onPage = new Set(cards);
  const matches = known
    .filter(({ card }) => onPage.has(card))
    .map((match) => {
      const toast = byId.get(match.toast.id);
      return toast && toast !== match.toast ? { toast, card: match.card } : match;
    });

  const matched = new Set(matches.map(({ toast }) => toast.id));
  const taken = new Set(matches.map(({ card }) => card));
  const free = cards.filter((card) => !taken.has(card)).reverse();
  for (const toast of toasts.filter(({ id }) => !matched.has(id)).reverse()) {
    const at = free.findIndex((card) => sameStack(toast, card));
    if (at !== -1) matches.push({ toast, card: free.splice(at, 1)[0] });
  }

  const unchanged =
    matches.length === known.length && matches.every((match, i) => match === known[i]);
  return unchanged ? known : matches;
}
