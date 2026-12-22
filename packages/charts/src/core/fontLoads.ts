import { useSyncExternalStore } from 'react';

// Counted for the page, not per chart: Recharts keeps the label sizes it
// measured in a cache of the page, so a chart that mounts after a web font has
// loaded has to know that an earlier one may have measured without it.
let loads = 0;
let listening = false;
const charts = new Set<() => void>();

// Nothing runs where `document.fonts` is missing (SSR, old browsers).
const listen = () => {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.fonts?.addEventListener?.('loadingdone', () => {
    loads += 1;
    charts.forEach((onLoad) => onLoad());
  });
};

const subscribe = (onLoad: () => void) => {
  charts.add(onLoad);
  return () => void charts.delete(onLoad);
};

// Both snapshots listen, from the first chart's first render on (hydration
// reads the second one), so before anything is measured: from an effect, a font
// that loads in between would go unseen.
const getLoads = () => {
  listen();
  return loads;
};
const getServerLoads = () => {
  listen();
  return 0;
};

/**
 * How many times web fonts have finished loading since the page drew its first
 * chart. A page that goes back to a font it had already loaded loads nothing,
 * so it doesn't count.
 */
export const useFontLoads = () => useSyncExternalStore(subscribe, getLoads, getServerLoads);
