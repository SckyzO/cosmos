/**
 * A series averaged into at most `buckets` consecutive groups, whose sizes differ by one at most.
 * A series that already fits is returned as it is, and so is any series when `buckets` is not a
 * number of 1 or more. A value that is not a finite number is left out of its group's average.
 */
export const averaged = (values: number[], buckets?: number): number[] => {
  const count = Math.floor(buckets ?? NaN);
  // Written so that NaN keeps the series too.
  if (!(count >= 1 && count < values.length)) return values;
  return Array.from({ length: count }, (_, i) => {
    const group = values
      .slice(Math.floor((i * values.length) / count), Math.floor(((i + 1) * values.length) / count))
      .filter(Number.isFinite);
    return group.reduce((sum, value) => sum + value, 0) / group.length;
  });
};
