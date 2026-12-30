/** The narrowest a card of a `KpiGrid` may get, in whole rem from 8 to 14. */
export const KPI_GRID_MIN_CARD_WIDTHS = [
  '8rem',
  '9rem',
  '10rem',
  '11rem',
  '12rem',
  '13rem',
  '14rem',
] as const;

export type KpiGridMinCardWidth = (typeof KPI_GRID_MIN_CARD_WIDTHS)[number];

/** The most cards a row of a `KpiGrid` may hold. */
export type KpiGridMaxColumns = 1 | 2 | 3 | 4 | 5 | 6;

/** The column counts past one that a KPI grid steps through, six being the most a row holds. */
export const KPI_GRID_COLUMNS: readonly number[] = [2, 3, 4, 5, 6];

/**
 * The grid's own width from which `columns` cards of `minCardWidth` fit: a card and a 1rem gap
 * each, so 30rem for two cards of 14rem, then one more every 15rem.
 */
export const kpiGridStepRem = (minCardWidth: KpiGridMinCardWidth, columns: number): number =>
  columns * (Number.parseInt(minCardWidth, 10) + 1);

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

// The classes are written out in full so Tailwind finds them: one column below the first step,
// then each step reads the variables the grid and its cells set inline, one list per card width,
// in the order of `KPI_GRID_COLUMNS`. `kpiGridModel.test.ts` keeps them in step with
// `kpiGridStepRem`.
export const KPI_GRID_CLASSES: Record<KpiGridMinCardWidth, readonly string[]> = {
  '8rem': [
    '@min-[18rem]:grid-cols-(--kpi-grid-cols-2)',
    '@min-[27rem]:grid-cols-(--kpi-grid-cols-3)',
    '@min-[36rem]:grid-cols-(--kpi-grid-cols-4)',
    '@min-[45rem]:grid-cols-(--kpi-grid-cols-5)',
    '@min-[54rem]:grid-cols-(--kpi-grid-cols-6)',
  ],
  '9rem': [
    '@min-[20rem]:grid-cols-(--kpi-grid-cols-2)',
    '@min-[30rem]:grid-cols-(--kpi-grid-cols-3)',
    '@min-[40rem]:grid-cols-(--kpi-grid-cols-4)',
    '@min-[50rem]:grid-cols-(--kpi-grid-cols-5)',
    '@min-[60rem]:grid-cols-(--kpi-grid-cols-6)',
  ],
  '10rem': [
    '@min-[22rem]:grid-cols-(--kpi-grid-cols-2)',
    '@min-[33rem]:grid-cols-(--kpi-grid-cols-3)',
    '@min-[44rem]:grid-cols-(--kpi-grid-cols-4)',
    '@min-[55rem]:grid-cols-(--kpi-grid-cols-5)',
    '@min-[66rem]:grid-cols-(--kpi-grid-cols-6)',
  ],
  '11rem': [
    '@min-[24rem]:grid-cols-(--kpi-grid-cols-2)',
    '@min-[36rem]:grid-cols-(--kpi-grid-cols-3)',
    '@min-[48rem]:grid-cols-(--kpi-grid-cols-4)',
    '@min-[60rem]:grid-cols-(--kpi-grid-cols-5)',
    '@min-[72rem]:grid-cols-(--kpi-grid-cols-6)',
  ],
  '12rem': [
    '@min-[26rem]:grid-cols-(--kpi-grid-cols-2)',
    '@min-[39rem]:grid-cols-(--kpi-grid-cols-3)',
    '@min-[52rem]:grid-cols-(--kpi-grid-cols-4)',
    '@min-[65rem]:grid-cols-(--kpi-grid-cols-5)',
    '@min-[78rem]:grid-cols-(--kpi-grid-cols-6)',
  ],
  '13rem': [
    '@min-[28rem]:grid-cols-(--kpi-grid-cols-2)',
    '@min-[42rem]:grid-cols-(--kpi-grid-cols-3)',
    '@min-[56rem]:grid-cols-(--kpi-grid-cols-4)',
    '@min-[70rem]:grid-cols-(--kpi-grid-cols-5)',
    '@min-[84rem]:grid-cols-(--kpi-grid-cols-6)',
  ],
  '14rem': [
    '@min-[30rem]:grid-cols-(--kpi-grid-cols-2)',
    '@min-[45rem]:grid-cols-(--kpi-grid-cols-3)',
    '@min-[60rem]:grid-cols-(--kpi-grid-cols-4)',
    '@min-[75rem]:grid-cols-(--kpi-grid-cols-5)',
    '@min-[90rem]:grid-cols-(--kpi-grid-cols-6)',
  ],
};
export const KPI_CELL_CLASSES: Record<KpiGridMinCardWidth, readonly string[]> = {
  '8rem': [
    '@min-[18rem]:col-span-(--kpi-cell-span-2)',
    '@min-[27rem]:col-span-(--kpi-cell-span-3)',
    '@min-[36rem]:col-span-(--kpi-cell-span-4)',
    '@min-[45rem]:col-span-(--kpi-cell-span-5)',
    '@min-[54rem]:col-span-(--kpi-cell-span-6)',
  ],
  '9rem': [
    '@min-[20rem]:col-span-(--kpi-cell-span-2)',
    '@min-[30rem]:col-span-(--kpi-cell-span-3)',
    '@min-[40rem]:col-span-(--kpi-cell-span-4)',
    '@min-[50rem]:col-span-(--kpi-cell-span-5)',
    '@min-[60rem]:col-span-(--kpi-cell-span-6)',
  ],
  '10rem': [
    '@min-[22rem]:col-span-(--kpi-cell-span-2)',
    '@min-[33rem]:col-span-(--kpi-cell-span-3)',
    '@min-[44rem]:col-span-(--kpi-cell-span-4)',
    '@min-[55rem]:col-span-(--kpi-cell-span-5)',
    '@min-[66rem]:col-span-(--kpi-cell-span-6)',
  ],
  '11rem': [
    '@min-[24rem]:col-span-(--kpi-cell-span-2)',
    '@min-[36rem]:col-span-(--kpi-cell-span-3)',
    '@min-[48rem]:col-span-(--kpi-cell-span-4)',
    '@min-[60rem]:col-span-(--kpi-cell-span-5)',
    '@min-[72rem]:col-span-(--kpi-cell-span-6)',
  ],
  '12rem': [
    '@min-[26rem]:col-span-(--kpi-cell-span-2)',
    '@min-[39rem]:col-span-(--kpi-cell-span-3)',
    '@min-[52rem]:col-span-(--kpi-cell-span-4)',
    '@min-[65rem]:col-span-(--kpi-cell-span-5)',
    '@min-[78rem]:col-span-(--kpi-cell-span-6)',
  ],
  '13rem': [
    '@min-[28rem]:col-span-(--kpi-cell-span-2)',
    '@min-[42rem]:col-span-(--kpi-cell-span-3)',
    '@min-[56rem]:col-span-(--kpi-cell-span-4)',
    '@min-[70rem]:col-span-(--kpi-cell-span-5)',
    '@min-[84rem]:col-span-(--kpi-cell-span-6)',
  ],
  '14rem': [
    '@min-[30rem]:col-span-(--kpi-cell-span-2)',
    '@min-[45rem]:col-span-(--kpi-cell-span-3)',
    '@min-[60rem]:col-span-(--kpi-cell-span-4)',
    '@min-[75rem]:col-span-(--kpi-cell-span-5)',
    '@min-[90rem]:col-span-(--kpi-cell-span-6)',
  ],
};
