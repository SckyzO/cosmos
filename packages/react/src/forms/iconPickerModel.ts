// The pure part of IconPicker: the search, the list once the rest is loaded, the arrow keys.

/**
 * The most icons the grid draws at once. Past it the picker counts the matches and asks for a
 * longer search, so a set of 1,600 icons never draws whole.
 */
export const ICON_GRID_CAP = 240;

/** The columns of the grid: the arrow keys move a row by this many cells. */
export const ICON_GRID_COLUMNS = 8;

/** A search as names are written: lower case, trimmed, a run of spaces read as one hyphen. */
export const iconQuery = (search: string) => search.trim().toLowerCase().replace(/\s+/g, '-');

/** A name and the form a search is matched against, worked out once per list. */
export type IconSearchEntry = { name: string; key: string };

export const iconSearchList = (names: readonly string[]): readonly IconSearchEntry[] =>
  names.map((name) => ({ name, key: iconQuery(name) }));

/**
 * The names a search finds, in the order given: `shown`, at most `cap` of them, for the grid, and
 * `count`, how many match in all.
 */
export const filterIconNames = (
  entries: readonly IconSearchEntry[],
  search: string,
  cap: number = ICON_GRID_CAP
): { shown: readonly string[]; count: number } => {
  const query = iconQuery(search);
  const matches = query === '' ? entries : entries.filter(({ key }) => key.includes(query));
  return { shown: matches.slice(0, cap).map(({ name }) => name), count: matches.length };
};

/** The short list, then the names of the rest it does not hold already. */
export const mergeIconNames = (
  short: readonly string[],
  rest: readonly string[] | undefined
): readonly string[] => {
  if (!rest) return short;
  const seen = new Set(short);
  return [...short, ...rest.filter((name) => !seen.has(name))];
};

/**
 * The cell a key moves to from `index`, in a grid of `count` cells in rows of `columns`. Left and
 * right follow the reading direction, and run on into the next or the previous row; up and down
 * stay put where there is no cell; Home and End go to the first and the last cell. `undefined` for
 * a key that does not move.
 */
export const moveInIconGrid = (
  index: number,
  key: string,
  { count, columns, rtl }: { count: number; columns: number; rtl: boolean }
): number | undefined => {
  if (count === 0) return undefined;
  const last = count - 1;
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
  switch (key) {
    case forward:
      return Math.min(index + 1, last);
    case backward:
      return Math.max(index - 1, 0);
    case 'ArrowDown':
      return index + columns <= last ? index + columns : index;
    case 'ArrowUp':
      return index - columns >= 0 ? index - columns : index;
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return undefined;
  }
};
