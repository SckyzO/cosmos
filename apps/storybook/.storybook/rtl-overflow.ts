const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

const scrollsSideways = (root: HTMLElement) => root.scrollWidth > root.clientWidth;

/** Whether `root`, under `dir="rtl"`, scrolls sideways now and does not once put in left to right. */
const scrollsOnlyInRtl = (root: HTMLElement) => {
  if (!scrollsSideways(root)) return false;
  root.dir = 'ltr';
  const alsoInLtr = scrollsSideways(root);
  root.dir = 'rtl';
  return !alsoInLtr;
};

/** As long as a `waitFor` of the story tests (`asyncUtilTimeout` in `vitest.setup.ts`). */
const SETTLE_MS = 3000;

/**
 * Whether `root`, under `dir="rtl"`, scrolls sideways where left to right does not, and still
 * does after `settleMs`. After a resize, a component that measures itself is drawn from its old
 * size until its `ResizeObserver` has fired and React has rendered: a chart's left legend passes
 * the edge of the page for a frame (#861). So an overflow is measured again on each frame, and
 * one that goes away is none. A page that does not scroll waits for nothing.
 */
export const keepsScrollingInRtl = async (root: HTMLElement, settleMs = SETTLE_MS) => {
  const end = performance.now() + settleMs;
  while (scrollsOnlyInRtl(root)) {
    if (performance.now() >= end) return true;
    await nextFrame();
  }
  return false;
};
