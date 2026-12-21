// The pure rules of `CommentComposer`: what `singleLine` does to the text, and what `onSubmit`'s
// result says about the comment.

/** The text on one line: each run of line breaks becomes one space. */
export const flattenLines = (text: string): string => text.replace(/[\r\n]+/g, ' ');

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { then?: unknown }).then === 'function';

/**
 * Whether the host took the comment, from what `onSubmit` returned: `false` refuses it, a promise
 * refuses it by rejecting or resolving to `false`, and anything else (nothing, as before) takes it.
 * A promise gives a promise, which never rejects: the rejection is the host's answer, and the host
 * says why with `error`.
 */
export function submitTaken(result: unknown): boolean | Promise<boolean> {
  if (isThenable(result)) {
    return Promise.resolve(result).then(
      (value) => value !== false,
      () => false
    );
  }
  return result !== false;
}
