import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { expectNoEscapedClass, expectNoEsModuleDefault, expectStrictCommonJs } from './built-files';
import { expectOwnTypesPerFormat, expectSubpathOwnTypes } from './package-exports';

// @sckyzo/cosmos-charts ships each wrapper as a file of its own and declares no
// side effects: a consumer's bundler leaves out the wrappers it doesn't import.
// Merged into one file, or without the flag, every consumer ships every
// wrapper, and nothing else fails. Recharts is a dependency the consumer's
// bundler resolves: no file of the package may carry a copy of it.

const pkgDir = fileURLToPath(new URL('../../../packages/charts/', import.meta.url));
const dist = `${pkgDir}dist/`;

test.skip(
  !existsSync(`${dist}index.js`) && !process.env.CI,
  'needs the build (`make build`); CI always builds first'
);

const read = (path: string) => readFileSync(path, 'utf8');

/** The modules a file imports from `name`, ESM or CJS. */
const importsOf = (code: string, name: string) =>
  [...code.matchAll(/(?:import |from |require\()['"]([^'"]+)['"]/g)]
    .map(([, module]) => module)
    .filter((module) => module === name || module.startsWith(`${name}/`));

/** The modules src/index.ts re-exports, as the build config lists them. */
const modules = [...read(`${pkgDir}src/index.ts`).matchAll(/from '\.\/(\w+)'/g)]
  .map(([, name]) => name)
  .filter((name) => name !== 'types');

test('the package declares no side effects', () => {
  expect(JSON.parse(read(`${pkgDir}package.json`)).sideEffects).toBe(false);
});

test('each wrapper is a file of its own, and index re-exports them', () => {
  expect(modules).toContain('DonutChart');
  for (const format of ['js', 'cjs']) {
    const index = read(`${dist}index.${format}`);
    // The wrappers are not bundled into index: it points at their files.
    expect(importsOf(index, 'recharts'), `index.${format}`).toEqual([]);
    for (const name of modules) {
      expect(index, `index.${format}`).toContain(`./${name}.${format}`);
      expect(existsSync(`${dist}${name}.${format}`), `${name}.${format}`).toBe(true);
    }
  }
});

test('Recharts stays external: imported by name, never bundled', () => {
  for (const format of ['js', 'cjs']) {
    const files = readdirSync(dist).filter((name) => name.endsWith(`.${format}`));
    const drawing = files.filter((name) => importsOf(read(`${dist}${name}`), 'recharts').length);
    expect(drawing, format).toContain(`LineAreaChart.${format}`);
    for (const name of files) {
      // A bundled Recharts is hundreds of kB and carries its own context.
      expect(read(`${dist}${name}`).length, name).toBeLessThan(150_000);
      expect(importsOf(read(`${dist}${name}`), 'apexcharts'), name).toEqual([]);
      expect(read(`${dist}${name}`), name).not.toMatch(/apexcharts/i);
    }
  }
});

test('the CommonJS files run in strict mode and read their dependencies right', () => {
  expectStrictCommonJs(pkgDir);
  expectNoEsModuleDefault(pkgDir, 'WorldMap.cjs: topojson-client');
});

test('no class name is escaped in the built files, where Tailwind reads them', () => {
  expectNoEscapedClass(pkgDir);
});

test('the third-party notices name the packages the CommonJS build carries', () => {
  // The build writes the path of each module it bundles above its code.
  const bundled = readdirSync(dist)
    .filter((name) => name.endsWith('.cjs'))
    .flatMap((name) => [
      ...read(`${dist}${name}`).matchAll(/^\/\/ .*\/\.pnpm\/([^/@]+)@([^/_]+)[^/]*\//gm),
    ])
    .map(([, name, version]) => `${name} ${version}`);
  const notices = [...read(`${pkgDir}THIRD_PARTY_NOTICES.md`).matchAll(/^## (.+)$/gm)];
  expect(bundled).not.toEqual([]);
  expect(notices.map(([, title]) => title).sort()).toEqual([...new Set(bundled)].sort());
});

test('the map libraries load with WorldMap alone', () => {
  // d3-geo and topojson-client are dependencies only WorldMap needs: any other
  // file importing them, or a chunk shared with the other wrappers, would load
  // them for every consumer of the package.
  const mapImports = (code: string) => [
    ...importsOf(code, 'd3-geo'),
    ...importsOf(code, 'topojson-client'),
  ];
  for (const name of readdirSync(dist).filter((file) => file.endsWith('.js'))) {
    const imported = mapImports(read(`${dist}${name}`));
    if (name === 'WorldMap.js') expect(imported, name).toEqual(['d3-geo', 'topojson-client']);
    else expect(imported, name).toEqual([]);
  }
  // d3-geo ships ES modules only: the CJS build carries it inside WorldMap.cjs
  // rather than requiring it, so a `require` of the package never depends on
  // Node loading ESM from CJS. Nothing else holds its code.
  for (const name of readdirSync(dist).filter((file) => file.endsWith('.cjs'))) {
    const code = read(`${dist}${name}`);
    const imported = mapImports(code);
    if (name === 'WorldMap.cjs') expect(imported, name).toEqual(['topojson-client']);
    else expect(imported, name).toEqual([]);
    expect(code.includes('naturalEarth1Raw'), name).toBe(name === 'WorldMap.cjs');
  }
});

test('every wrapper and chunk starts with the "use client" directive, the entry does not', () => {
  // React Server Components bundlers read it to treat the charts as client
  // modules. The build writes it as a banner (config/tsdown/use-client.ts).
  // The entry only re-exports the wrappers' files, and Next.js refuses
  // `export *` in a client boundary: it goes without, and each file it names
  // carries the directive.
  const directive = '"use client";\n';
  const files = readdirSync(dist).filter((name) => /\.c?js$/.test(name));
  expect(files).toEqual(
    expect.arrayContaining(modules.flatMap((name) => [`${name}.js`, `${name}.cjs`]))
  );
  expect(files.filter((name) => name.startsWith('chunk-')).length).toBeGreaterThan(0);
  for (const name of files) {
    const starts = read(`${dist}${name}`).startsWith(directive);
    expect(starts, name).toBe(!/^index\.c?js$/.test(name));
  }
  expect(
    read(`${dist}index.js`)
      .split('\n')
      .filter((line) => line.trim() && !/^export \* from "\.\/\w+\.js";$/.test(line))
  ).toEqual([]);
});

test('the labels context is one file, which the provider and every wrapper import', () => {
  // `ChartLabelsProvider` and the wrappers read one React context. A copy of it in two files (the
  // provider's own, or one per wrapper) would leave the provider talking to nobody, with the
  // charts still drawing in English and nothing failing.
  for (const format of ['js', 'cjs']) {
    const files = readdirSync(dist).filter((name) => name.endsWith(`.${format}`));
    const defining = files.filter((name) =>
      /\bChartLabelsContext = (?:\/\* @__PURE__ \*\/ )?(?:\(0, react\.createContext\)|createContext)\(/.test(
        read(`${dist}${name}`)
      )
    );
    expect(defining, format).toHaveLength(1);
    expect(defining[0], format).toMatch(/^chunk-/);
    for (const name of modules.filter((module) => module !== 'theme')) {
      expect(read(`${dist}${name}.${format}`), `${name}.${format}`).toContain(`./${defining[0]}`);
    }
  }
});

test('import and require each resolve their own type declarations', () => {
  expectOwnTypesPerFormat(pkgDir);
});

test('the CJS and ESM entries expose the same exports', () => {
  const script = `
    const cjs = Object.keys(require(${JSON.stringify(`${dist}index.cjs`)})).sort();
    import(${JSON.stringify(`${dist}index.js`)}).then((esm) => {
      console.log(JSON.stringify({ cjs, esm: Object.keys(esm).sort() }));
    });
  `;
  const out = execFileSync(process.execPath, ['-e', script], { encoding: 'utf8' });
  const { cjs, esm } = JSON.parse(out);
  expect(cjs).toEqual(esm);
  expect(esm).toEqual(
    expect.arrayContaining(['DonutChart', 'Sparkline', 'LineAreaChart', 'seriesColor'])
  );
  // What went with ApexCharts.
  for (const name of ['useChartTheme', 'useDarkMode', 'escapeHtml', 'tooltipHtml']) {
    expect(esm).not.toContain(name);
  }
});

// `@sckyzo/cosmos-charts/locales/fr`: the French dictionary, an entry of its own, so `import()`
// makes it a file of the app that only a French page downloads.

test('the French entry has its own types, and no file of the root entry imports it', () => {
  expectSubpathOwnTypes(pkgDir, 'locales/fr');
  for (const name of readdirSync(dist).filter((file) => /\.c?js$/.test(file))) {
    expect(read(`${dist}${name}`), name).not.toMatch(/['"]\.\/locales\//);
  }
});

test('the French entry loads as ESM and as CJS, with a key for every chart', () => {
  const script = `
    const root = require(${JSON.stringify(`${dist}index.cjs`)});
    const cjs = require(${JSON.stringify(`${dist}locales/fr/index.cjs`)});
    import(${JSON.stringify(`${dist}locales/fr/index.js`)}).then((esm) => {
      console.log(JSON.stringify({
        names: Object.keys(esm).sort(),
        esm: Object.keys(esm.frenchChartLabels).sort(),
        cjs: Object.keys(cjs.frenchChartLabels).sort(),
        english: Object.keys(root.englishChartLabels).sort(),
        bar: esm.frenchChartLabels.barChart.name('CPU'),
      }));
    });
  `;
  const out = JSON.parse(execFileSync(process.execPath, ['-e', script], { encoding: 'utf8' }));
  expect(out.names).toEqual(['frenchChartLabels']);
  expect(out.esm).toEqual(out.english);
  expect(out.cjs).toEqual(out.english);
  expect(out.bar).toBe('Histogramme\u202f: CPU');
});
