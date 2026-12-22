import { useSyncExternalStore } from 'react';

// Counted for the page, not per chart: Recharts keeps the label widths it
// measured in a cache of the page, so a chart that mounts after a web font has
// loaded has to know that an earlier one may have measured without it.
let loads = 0;
let listening = false;
const charts = new Set<() => void>();

const subscribe = (onLoad: () => void) => {
  charts.add(onLoad);
  return () => void charts.delete(onLoad);
};

// Listens from the first chart's first render on, before anything is measured:
// from an effect, a font that loads in between would go unseen. Nothing runs
// where `document.fonts` is missing (old browsers).
const getLoads = () => {
  if (!listening) {
    listening = true;
    document.fonts?.addEventListener?.('loadingdone', () => {
      loads += 1;
      charts.forEach((onLoad) => onLoad());
    });
  }
  return loads;
};

/** How many times web fonts have finished loading since the page drew its first chart. */
export const useFontLoads = () => useSyncExternalStore(subscribe, getLoads, () => 0);
