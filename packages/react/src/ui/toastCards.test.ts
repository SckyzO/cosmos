import { describe, expect, it } from 'vitest';
import { matchCards } from './toastCards';

type Toast = { id: number; stack?: string; title?: string };
type Card = { name: string; stack?: string };

const sameStack = (toast: Toast, card: Card) => toast.stack === card.stack;
const match = (
  known: Parameters<typeof matchCards<Toast, Card>>[0],
  toasts: Toast[],
  cards: Card[]
) => matchCards(known, toasts, cards, sameStack);
const names = (matches: ReturnType<typeof match>) =>
  Object.fromEntries(matches.map(({ toast, card }) => [toast.id, card.name]));

const a = { name: 'a' };
const b = { name: 'b' };
const c = { name: 'c' };

// Both lists run from the newest to the oldest, as sonner keeps them.
describe('matchCards', () => {
  it('gives each toast the card at its place', () => {
    expect(names(match([], [{ id: 3 }, { id: 2 }, { id: 1 }], [c, b, a]))).toEqual({
      1: 'a',
      2: 'b',
      3: 'c',
    });
  });

  it('gives a new toast the card nobody has', () => {
    const before = match([], [{ id: 1 }], [a]);
    expect(names(match(before, [{ id: 2 }, { id: 1 }], [b, a]))).toEqual({ 1: 'a', 2: 'b' });
  });

  it('starts from the oldest while the toasts come in one at a time', () => {
    // A Toaster that mounts after the toasts has every card at once, and hears of each in turn.
    const first = match([], [{ id: 1 }], [c, b, a]);
    expect(names(first)).toEqual({ 1: 'a' });
    const second = match(first, [{ id: 2 }, { id: 1 }], [c, b, a]);
    expect(names(second)).toEqual({ 1: 'a', 2: 'b' });
  });

  it('keeps a toast that leaves until its card is gone', () => {
    const before = match([], [{ id: 2 }, { id: 1 }], [b, a]);
    const leaving = match(before, [{ id: 2 }], [b, a]);
    expect(names(leaving)).toEqual({ 1: 'a', 2: 'b' });
    expect(names(match(leaving, [{ id: 2 }], [b]))).toEqual({ 2: 'b' });
  });

  it('never gives the card of a toast that leaves to a new one', () => {
    const before = match([], [{ id: 1 }], [a]);
    expect(names(match(before, [{ id: 2 }], [b, a]))).toEqual({ 1: 'a', 2: 'b' });
  });

  it('takes the new version of a toast that was updated', () => {
    const before = match([], [{ id: 1, title: 'Uploading' }], [a]);
    const updated = { id: 1, title: 'Uploaded' };
    expect(match(before, [updated], [a])[0].toast).toBe(updated);
  });

  it('finds the cards again after the stack was drawn anew', () => {
    const before = match([], [{ id: 2 }, { id: 1 }], [b, a]);
    const again = [{ name: 'b2' }, { name: 'a2' }];
    expect(names(match(before, [{ id: 2 }, { id: 1 }], again))).toEqual({ 1: 'a2', 2: 'b2' });
  });

  it('keeps to the stack of each toast', () => {
    const top = { name: 'top', stack: 'top' };
    const bottom = { name: 'bottom', stack: 'bottom' };
    const toasts = [
      { id: 2, stack: 'top' },
      { id: 1, stack: 'bottom' },
    ];
    expect(names(match([], toasts, [bottom, top]))).toEqual({ 1: 'bottom', 2: 'top' });
  });

  it('returns the same list when nothing changed', () => {
    const toasts = [{ id: 2 }, { id: 1 }];
    const before = match([], toasts, [b, a]);
    expect(match(before, toasts, [b, a])).toBe(before);
  });
});
