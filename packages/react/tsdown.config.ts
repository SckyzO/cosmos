import { defineConfig, type UserConfig } from 'tsdown';
import { declarations, library } from '../../config/tsdown/options.ts';
import { importBuiltModules, leaveOutSubpaths } from '../../config/tsdown/subpaths.ts';

// Each sub-path entry of the package is a folder of src/ built next to the root one:
// `@sckyzo/cosmos-react/code` is dist/code/index.*. Its optional peers stay external: shiki for
// `code`, Tiptap for `editor`, maplibre-gl for `map`, qr for `qr`. `locales/fr`, the French
// dictionary, has none: it is an entry of its own so that an app loads it when it shows French,
// with `import()`, and ships it to no one else.
const SUBPATHS = ['code', 'editor', 'map', 'qr', 'locales/fr'];
const subpathEntry = (dir: string) => ({ [`${dir}/index`]: `src/${dir}/index.ts` });
const entry: Record<string, string> = Object.assign(
  { index: 'src/index.ts' },
  ...SUBPATHS.map(subpathEntry)
);

export default defineConfig([
  // Every module the entries reach is a file of dist (`dist/ui/Button.js`), so an app ships the
  // components it imports and what they import, not the whole library. Stories, tests and the
  // Storybook helpers are not reached, so they are not built.
  {
    ...library,
    name: 'modules',
    entry,
    format: ['esm', 'cjs'],
    unbundle: true,
    plugins: [leaveOutSubpaths(SUBPATHS)],
  },
  // One build per sub-path and format: its imports of the tree end in `.js` or `.cjs`, and without
  // code splitting it is one file.
  ...SUBPATHS.flatMap((dir) =>
    (['esm', 'cjs'] as const).map((format): UserConfig => ({
      ...library,
      name: dir,
      entry: subpathEntry(dir),
      format,
      plugins: [importBuiltModules(dir, format === 'esm' ? '.js' : '.cjs')],
      outputOptions: { ...library.outputOptions, codeSplitting: false },
    }))
  ),
  ...declarations(entry),
]);
