/**
 * The React keys of `length` rows, from the keys the rows had: kept in place, cut when rows went,
 * and, for rows that came in, `fallback(index)`, made unique among the others. The repeater keeps
 * the keys of the rows it adds and removes itself; rows the host brings in take one from their
 * position.
 */
export const reconcileKeys = (
  keys: readonly string[],
  length: number,
  fallback: (index: number) => string
): string[] => {
  const kept = keys.slice(0, length);
  while (kept.length < length) {
    const base = fallback(kept.length);
    let key = base;
    for (let n = 1; kept.includes(key); n++) key = `${base}-${n}`;
    kept.push(key);
  }
  return kept;
};

/** Whether one more row may be added: always without `max`, below it with one. */
export const canAddRow = (count: number, max?: number) => max === undefined || count < max;

/**
 * The first control of a row a user fills in: its first field or button that takes the focus,
 * leaving out the remove button.
 */
export const FIRST_FIELD = [
  'input:not([type="hidden"]):not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'button:not(:disabled):not([data-repeater-remove])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',');
