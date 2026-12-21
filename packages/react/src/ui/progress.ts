export type FittedSegment = {
  /** Index of the segment in the list the host passed. */
  index: number;
  /** Its value once the sum is held to `max`. */
  value: number;
};

export type FittedSegments = {
  segments: FittedSegment[];
  /** What is left on the track: `max` minus the clamped sum. */
  rest: number;
  /** The clamped sum as a percentage of `max`, 0 to 100. */
  percent: number;
};

/** A value as a percentage of `max`, held between 0 and 100. */
export const toPercent = (value: number, max: number) =>
  max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;

/**
 * Lays segments out in order on a track of `max`: a negative or non-finite
 * value counts for nothing, and each segment gets what is left of the track
 * once the ones before it are placed, so the sum never goes over `max`.
 */
export const fitSegments = (values: readonly number[], max: number): FittedSegments => {
  const total = max > 0 ? max : 0;
  let left = total;
  const segments: FittedSegment[] = [];
  values.forEach((raw, index) => {
    const wanted = Number.isFinite(raw) ? Math.max(0, raw) : 0;
    const value = Math.min(wanted, left);
    left -= value;
    segments.push({ index, value });
  });
  return { segments, rest: left, percent: toPercent(total - left, total) };
};

/**
 * A run of whole steps: `total` of them, and `done` held between 0 and `total`. A part of a step is
 * not a step done, so both are rounded down.
 */
export const fitSteps = (value: number, steps: number): { done: number; total: number } => {
  const total = Number.isFinite(steps) ? Math.max(0, Math.floor(steps)) : 0;
  const done = Number.isNaN(value) ? 0 : Math.max(0, Math.min(total, Math.floor(value)));
  return { done, total };
};

export type RingGeometry = {
  radius: number;
  circumference: number;
  /** `stroke-dasharray` that draws the whole circle as one dash. */
  dashArray: string;
  /** `stroke-dashoffset` that hides the part of the dash past `percent`. */
  dashOffset: number;
};

/**
 * Circle of a ring drawn with a stroke of `thickness` inside a square of
 * `size`: the stroke is centred on the radius, so it stays inside the box.
 * One full-circle dash, offset to show `percent` of it, lets the offset
 * animate with a CSS transition.
 */
export const ringGeometry = (size: number, thickness: number, percent: number): RingGeometry => {
  const radius = Math.max(0, (size - thickness) / 2);
  const circumference = 2 * Math.PI * radius;
  const shown = Math.max(0, Math.min(100, percent));
  return {
    radius,
    circumference,
    dashArray: `${circumference} ${circumference}`,
    dashOffset: circumference * (1 - shown / 100),
  };
};
