import { describe, expect, it } from 'vitest';
import { flattenLines, submitTaken } from './commentComposerModel';

describe('flattenLines', () => {
  it('turns each run of line breaks into one space', () => {
    expect(flattenLines('first\nsecond')).toBe('first second');
    expect(flattenLines('first\r\nsecond\rthird')).toBe('first second third');
    expect(flattenLines('first\n\n\nsecond')).toBe('first second');
  });

  it('leaves a single line as it is', () => {
    expect(flattenLines('  one line  ')).toBe('  one line  ');
    expect(flattenLines('')).toBe('');
  });
});

describe('submitTaken', () => {
  it('takes a comment when onSubmit returns nothing or anything but false', () => {
    expect(submitTaken(undefined)).toBe(true);
    expect(submitTaken(true)).toBe(true);
    expect(submitTaken(0)).toBe(true);
    expect(submitTaken(null)).toBe(true);
  });

  it('refuses it when onSubmit returns false', () => {
    expect(submitTaken(false)).toBe(false);
  });

  it('waits for a promise: taken once it resolves, refused if it rejects or resolves to false', async () => {
    await expect(submitTaken(Promise.resolve())).resolves.toBe(true);
    await expect(submitTaken(Promise.resolve('saved'))).resolves.toBe(true);
    await expect(submitTaken(Promise.resolve(false))).resolves.toBe(false);
    await expect(submitTaken(Promise.reject(new Error('Too long')))).resolves.toBe(false);
  });

  it('accepts any thenable', async () => {
    const thenable = { then: (resolve: (v: unknown) => void) => resolve(false) };
    await expect(submitTaken(thenable)).resolves.toBe(false);
  });
});
