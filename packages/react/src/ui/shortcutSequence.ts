/** How long the next key of a sequence is awaited after the one before it, in ms. */
export const SEQUENCE_WINDOW_MS = 1500;

/**
 * A sequence under way: the sequences still possible, how many of their combinations were
 * pressed, and when the last one was. `null` when none is.
 */
export type SequenceState = {
  candidates: readonly (readonly string[])[];
  matched: number;
  at: number;
} | null;

export type SequenceStep = {
  state: SequenceState;
  /** The sequence this key completed, if any. */
  completed: readonly string[] | null;
  /** The key belongs to a sequence under way: no single-key shortcut runs on it. */
  consumed: boolean;
};

const sameKeys = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((key, i) => key === b[i]);

/**
 * One key press through the sequences. `matches` tells whether the press is a combination,
 * `at` is its time in ms and `sequences` the ones that can run now.
 *
 * A first key opens a window of `SEQUENCE_WINDOW_MS` for the next and is not consumed: it is
 * also a key of the page. While the window is open the next key is the sequence's, whatever it
 * is: it completes the sequence or ends the wait, and either way it is consumed. A key that
 * arrives after the window, or when no sequence of the window can run any more, is a first key
 * again. With two sequences that share their start, the shorter completes first and ends the wait.
 */
export function stepSequence(
  state: SequenceState,
  matches: (combo: string) => boolean,
  at: number,
  sequences: readonly (readonly string[])[]
): SequenceStep {
  // The candidates that can still run: a sequence whose hook unmounted, or went under a modal
  // while the window was open, is out, and its key is a first key again.
  const live = state?.candidates.filter((c) => sequences.some((s) => sameKeys(s, c))) ?? [];
  if (state && live.length > 0 && at - state.at <= SEQUENCE_WINDOW_MS) {
    const candidates = live.filter((sequence) => matches(sequence[state.matched]));
    const matched = state.matched + 1;
    const completed = candidates.find((sequence) => sequence.length === matched) ?? null;
    if (completed || candidates.length === 0) return { state: null, completed, consumed: true };
    return { state: { candidates, matched, at }, completed: null, consumed: true };
  }

  const candidates = sequences.filter((sequence) => matches(sequence[0]));
  return {
    state: candidates.length > 0 ? { candidates, matched: 1, at } : null,
    completed: null,
    consumed: false,
  };
}
