import type { UserConfig } from 'tsdown';
import { useClient } from './use-client.ts';

/** What every JS build of the packages shares. Their own `dependencies` and peers stay external. */
export const library = {
  root: 'src',
  // Neither Node's nor the browser's: `.js` and `.cjs` files, and no shim for `require`.
  platform: 'neutral',
  target: 'es2022',
  sourcemap: true,
  // The declarations are a build of their own: see `declarations`.
  dts: false,
  // A dependency in the bundle is an error, unless a config lists it.
  deps: { onlyBundle: [] },
  // `strict`: the CJS files run in strict mode, as the source does.
  outputOptions: { banner: useClient, comments: { jsdoc: false }, strict: true },
  // Hundreds of files, and callbacks of our own plugins: neither list says anything.
  report: false,
  checks: { bundlerTimings: false },
} satisfies UserConfig;

/**
 * One declaration file per entry, `.d.ts` for `import` and `.d.cts` for `require`, with the types
 * several entries share in chunks.
 *
 * Two builds, apart from the JS ones: `unbundle` would write a declaration file per module, and with
 * `format: 'cjs'` tsdown writes JS files next to the declarations. `typecheck`, because a type
 * TypeScript can't write down would otherwise be published as `any`.
 */
export const declarations = (entry: Record<string, string>): UserConfig[] =>
  (['.d.ts', '.d.cts'] as const).map((extension) => ({
    ...library,
    name: `types ${extension}`,
    entry,
    format: 'esm',
    sourcemap: false,
    outputOptions: {},
    outExtensions: () => ({ dts: extension }),
    dts: { dtsOnly: true, sourcemap: false, typecheck: true },
  }));
