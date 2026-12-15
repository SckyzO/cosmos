/**
 * The `data-*` attributes a component hands on to the element it names: `data-testid`, or the
 * attribute an app's own code looks a field or a table up by.
 */
export type DataAttributes = {
  [key: `data-${string}`]: string | number | boolean | undefined;
};
