import { describe, expect, it } from 'vitest';
import { SEQUENCE_WINDOW_MS, stepSequence, type SequenceState } from './shortcutSequence';

const GO = ['g', 'o'] as const;
const sequences = [GO];
const pressing = (key: string) => (combo: string) => combo === key;

// `g` pressed at 0 ms: the window is open.
const afterG = (): SequenceState => {
  const step = stepSequence(null, pressing('g'), 0, sequences);
  return step.state;
};

describe('stepSequence', () => {
  it('opens a window on the first key of a sequence, and leaves that key to the page', () => {
    const step = stepSequence(null, pressing('g'), 0, sequences);
    expect(step.state).not.toBeNull();
    expect(step.completed).toBeNull();
    expect(step.consumed).toBe(false);
  });

  it("completes ['g', 'o'] when o follows g", () => {
    const step = stepSequence(afterG(), pressing('o'), 200, sequences);
    expect(step.completed).toEqual(['g', 'o']);
    expect(step.consumed).toBe(true);
    expect(step.state).toBeNull();
  });

  it('consumes a key that completes nothing, and ends the wait', () => {
    const step = stepSequence(afterG(), pressing('x'), 200, sequences);
    expect(step.completed).toBeNull();
    expect(step.consumed).toBe(true);
    expect(step.state).toBeNull();
    // The wait is over: an `o` after the `x` is nobody's.
    const next = stepSequence(step.state, pressing('o'), 300, sequences);
    expect(next.completed).toBeNull();
    expect(next.consumed).toBe(false);
  });

  it('does not consume a key that arrives after the window', () => {
    const step = stepSequence(afterG(), pressing('o'), SEQUENCE_WINDOW_MS + 1, sequences);
    expect(step.completed).toBeNull();
    expect(step.consumed).toBe(false);
    expect(step.state).toBeNull();
  });

  it('completes on the last millisecond of the window', () => {
    const step = stepSequence(afterG(), pressing('o'), SEQUENCE_WINDOW_MS, sequences);
    expect(step.completed).toEqual(['g', 'o']);
    expect(step.consumed).toBe(true);
  });

  it('does not consume a key that starts no sequence', () => {
    const step = stepSequence(null, pressing('o'), 0, sequences);
    expect(step.completed).toBeNull();
    expect(step.consumed).toBe(false);
    expect(step.state).toBeNull();
  });

  it('opens a new window on a first key that comes after the old one ended', () => {
    const step = stepSequence(afterG(), pressing('g'), SEQUENCE_WINDOW_MS + 1, sequences);
    expect(step.state).not.toBeNull();
    expect(step.consumed).toBe(false);
  });

  it('follows a sequence of three keys', () => {
    const abc = [['a', 'b', 'c']];
    const first = stepSequence(null, pressing('a'), 0, abc);
    const second = stepSequence(first.state, pressing('b'), 100, abc);
    expect(second.completed).toBeNull();
    expect(second.consumed).toBe(true);
    const third = stepSequence(second.state, pressing('c'), 200, abc);
    expect(third.completed).toEqual(['a', 'b', 'c']);
  });

  it('keeps the window of the key before, not of the first one', () => {
    const abc = [['a', 'b', 'c']];
    const first = stepSequence(null, pressing('a'), 0, abc);
    const second = stepSequence(first.state, pressing('b'), 1000, abc);
    const third = stepSequence(second.state, pressing('c'), 2000, abc);
    expect(third.completed).toEqual(['a', 'b', 'c']);
  });

  it('tells two sequences that share a first key by their second', () => {
    const both = [
      ['g', 'o'],
      ['g', 'h'],
    ];
    const first = stepSequence(null, pressing('g'), 0, both);
    expect(stepSequence(first.state, pressing('h'), 100, both).completed).toEqual(['g', 'h']);
    expect(stepSequence(first.state, pressing('o'), 100, both).completed).toEqual(['g', 'o']);
  });

  it('forgets a sequence that cannot run any more, and takes the key as a first one', () => {
    // `g` opened the window, then a Modal opened: the page's sequence is out, the Modal's own
    // `o` is a key of its own and is not lost.
    const step = stepSequence(afterG(), pressing('o'), 200, []);
    expect(step.completed).toBeNull();
    expect(step.consumed).toBe(false);
    expect(step.state).toBeNull();
  });

  it('keeps the candidates that still run', () => {
    const both = [
      ['g', 'o'],
      ['g', 'h'],
    ];
    const first = stepSequence(null, pressing('g'), 0, both);
    // One of the two is gone; the other one, a new array with the same keys, still completes.
    const step = stepSequence(first.state, pressing('h'), 100, [['g', 'h']]);
    expect(step.completed).toEqual(['g', 'h']);
    // The window is still open for the one that remains: any other key ends the wait.
    const other = stepSequence(first.state, pressing('o'), 100, [['g', 'h']]);
    expect(other.completed).toBeNull();
    expect(other.consumed).toBe(true);
  });
});
