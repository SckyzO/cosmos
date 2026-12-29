/**
 * The `data-*` attributes a component hands on to the element it names: `data-testid`, or the
 * attribute an app's own code looks a field or a table up by.
 */
export type DataAttributes = {
  [key: `data-${string}`]: string | number | boolean | undefined;
};

/**
 * The `data-*` entries of `source` alone: what a component hands on from an object that also holds
 * props or fields of its own.
 */
export const dataAttributesOf = (source: object): DataAttributes =>
  Object.fromEntries(Object.entries(source).filter(([key]) => key.startsWith('data-')));
