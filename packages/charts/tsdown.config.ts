import { readFileSync } from 'node:fs';
import { defineConfig, type Rolldown, type UserConfig } from 'tsdown';
import { declarations, library } from '../../config/tsdown/options.ts';

// The modules src/index.ts re-exports, minus types.ts, which holds no code. Each is an entry, so
// each wrapper is a file of its own in dist/, which index re-exports.
const modules = [...readFileSync('src/index.ts', 'utf8').matchAll(/from '\.\/(\w+)'/g)]
  .map(([, name]) => name)
  .filter((name) => name !== 'types');

// index re-exports the built files of those modules rather than reaching the modules themselves:
// shared by two entries, a wrapper would move to a chunk and leave its own file as a stub.
const reexportBuiltModules = (extension: string): Rolldown.Plugin => ({
  name: 'reexport-built-modules',
  resolveId: (source, importer) =>
    importer?.endsWith('/src/index.ts') && modules.includes(source.slice(2))
      ? { id: `${source}.${extension}`, external: true }
      : null,
});

// `@sckyzo/cosmos-charts/locales/fr`, the French dictionary, is an entry of its own
// (dist/locales/fr/index.*): an app loads it when it shows French, with `import()`, and ships it to
// no one else.
const LOCALES = { 'locales/fr/index': 'src/locales/fr/index.ts' };

// d3-geo ships ES modules only. The ESM build imports it like any dependency; the CJS build bundles
// it, with the d3-array it pulls, so a `require` of the package never needs Node to load ESM from CJS
// (20.19 and 22.12 onwards). THIRD_PARTY_NOTICES.md carries their ISC licences: one more package in
// the bundle fails the build.
const bundledInCjs = { alwaysBundle: ['d3-geo'], onlyBundle: ['d3-geo', 'd3-array'] };

// The code the wrappers share (the frame, the colours, the legend…) goes in chunks, once. With
// `sideEffects: false` in package.json, a bundler leaves out the wrappers an app doesn't import.
export default defineConfig([
  ...(['esm', 'cjs'] as const).map((format): UserConfig => ({
    ...library,
    name: format,
    entry: [
      'src/index.ts',
      ...modules.map((name) => `src/${name}.{ts,tsx}`),
      ...Object.values(LOCALES),
    ],
    format,
    deps: format === 'cjs' ? bundledInCjs : library.deps,
    plugins: [reexportBuiltModules(format === 'esm' ? 'js' : 'cjs')],
    outputOptions: {
      ...library.outputOptions,
      chunkFileNames: `chunk-[hash].${format === 'esm' ? 'js' : 'cjs'}`,
    },
  })),
  ...declarations({ index: 'src/index.ts', ...LOCALES }),
]);
