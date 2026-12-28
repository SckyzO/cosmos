export type Point = { x: number; y: number };
export type Size = { width: number; height: number };

/** Gap between the point and its tooltip, in pixels. */
export const POINT_GAP = 12;

/** Gap kept between a tooltip and the edge of the page, in pixels. */
export const PAGE_MARGIN = 8;

// Along one axis: after the point, before it when it does not fit there, and moved back inside the
// page when it fits on neither side.
const placeAlong = (point: number, size: number, page: number) => {
  const after = point + POINT_GAP;
  if (after + size <= page - PAGE_MARGIN) return after;
  const before = point - POINT_GAP - size;
  if (before >= PAGE_MARGIN) return before;
  return Math.max(PAGE_MARGIN, page - PAGE_MARGIN - size);
};

/**
 * The top left corner of a tooltip of `size` for a `point` of the page: on the right of the point
 * and under it, on its left or above it where the page ends too soon.
 */
export const placeTooltip = (point: Point, size: Size, page: Size): Point => ({
  x: placeAlong(point.x, size.width, page.width),
  y: placeAlong(point.y, size.height, page.height),
});
