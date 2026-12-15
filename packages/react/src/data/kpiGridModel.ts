/**
 * The columns a KPI grid fits by its own width: a card needs 14rem, so two from 30rem, then one
 * more every 15rem, to six, the most a row holds.
 */
export const KPI_GRID_STEPS: readonly { minRem: number; columns: number }[] = [
  { minRem: 30, columns: 2 },
  { minRem: 45, columns: 3 },
  { minRem: 60, columns: 4 },
  { minRem: 75, columns: 5 },
  { minRem: 90, columns: 6 },
];

/**
 * The size of each row for `count` cards when `columns` fit: as few rows as hold them, the cards
 * spread as evenly as possible, the fuller rows first (7 cards in 6 columns make `[4, 3]`).
 */
export const kpiGridRows = (count: number, columns: number): number[] => {
  if (count <= 0) return [];
  const rows = Math.ceil(count / Math.max(1, columns));
  const base = Math.floor(count / rows);
  const fuller = count % rows;
  return Array.from({ length: rows }, (_, i) => (i < fuller ? base + 1 : base));
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * The grid's own column count and the span of each card, so every row is full to the edges: the
 * grid has the common multiple of the row sizes, and a card takes an equal share of its row.
 */
export const kpiGridLayout = (
  count: number,
  columns: number
): { gridColumns: number; spans: number[] } => {
  const rows = kpiGridRows(count, columns);
  const gridColumns = rows.reduce((lcm, size) => (lcm * size) / gcd(lcm, size), 1);
  return { gridColumns, spans: rows.flatMap((size) => Array(size).fill(gridColumns / size)) };
};
