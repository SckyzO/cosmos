// Internal to the package. Not exported from the barrel.

type Claim = { value: string };
type Entry = { original: string; claims: Claim[] };

// Per scroll container: the inline `scroll-padding-bottom` it had before the first footer, and the
// footers that hold it now, in the order they mounted.
const entries = new WeakMap<HTMLElement, Entry>();

const apply = (container: HTMLElement, entry: Entry) => {
  const last = entry.claims[entry.claims.length - 1];
  container.style.scrollPaddingBottom = last?.value || entry.original;
};

/**
 * A sticky footer's hold on its scroll container's `scroll-padding-bottom`, so a field that takes
 * the focus is scrolled clear of the bar. Two footers in one container: the last one mounted
 * wins, and when it goes the one before it gets the value back. The value the container had
 * inline before the first footer comes back when the last one goes, in whatever order they leave.
 */
export const claimScrollPaddingBottom = (container: HTMLElement) => {
  let entry = entries.get(container);
  if (!entry) {
    entry = { original: container.style.scrollPaddingBottom, claims: [] };
    entries.set(container, entry);
  }
  const held = entry;
  const claim: Claim = { value: '' };
  held.claims.push(claim);
  return {
    /** Sets the padding this footer asks for, in px. */
    set: (px: number) => {
      claim.value = `${px}px`;
      apply(container, held);
    },
    /** Lets go: the next footer's value, or the container's own once none is left. */
    release: () => {
      held.claims.splice(held.claims.indexOf(claim), 1);
      apply(container, held);
      if (held.claims.length === 0) entries.delete(container);
    },
  };
};
