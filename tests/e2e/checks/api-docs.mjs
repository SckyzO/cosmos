// `make api-docs`: the reference of the props in docs/api/, one page per Storybook group, from the
// TypeScript sources of cosmos-react and cosmos-charts (api-docs/read.ts, api-docs/render.ts), with
// the examples of apps/storybook/examples/ (api-docs/examples.ts).
//
//   node tests/e2e/checks/api-docs.mjs            writes the pages, and removes the ones left over
//   node tests/e2e/checks/api-docs.mjs --check    exits 1 when they differ from the sources
//
// Both exit 1 on a prop with no description or a component no example shows, and name it.
//
// It needs the dependencies installed and no build. api-docs.spec.ts makes the same comparison in
// CI, `make check-quick` before a push. Node runs the .ts files as they are: it strips the types.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { repoExamples, withoutExample } from './api-docs/examples.ts';
import { repoApi, undescribedProps } from './api-docs/read.ts';
import { renderApi } from './api-docs/render.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const folder = `${root}docs/api/`;
const components = repoApi(root);
const examples = repoExamples(root);
const pages = renderApi(components, examples);

const written = existsSync(folder)
  ? readdirSync(folder, { recursive: true }).filter((name) => name.endsWith('.md'))
  : [];
const extra = written.filter((name) => !(name in pages));
const behind = Object.keys(pages).filter(
  (name) => !written.includes(name) || readFileSync(folder + name, 'utf8') !== pages[name]
);

if (process.argv.includes('--check')) {
  if (extra.length + behind.length > 0) {
    console.error(`docs/api is behind the sources: ${[...behind, ...extra].join(', ')}`);
    console.error('Run `make api-docs` and commit the pages.');
    process.exitCode = 1;
  } else console.log('docs/api is up to date.');
} else {
  mkdirSync(`${folder}labels`, { recursive: true });
  for (const name of extra) rmSync(folder + name);
  for (const name of behind) writeFileSync(folder + name, pages[name]);
  console.log(
    behind.length + extra.length > 0
      ? `docs/api: ${behind.length} pages written, ${extra.length} removed.`
      : 'docs/api already up to date.'
  );
}

const undescribed = undescribedProps(components);
if (undescribed.length > 0) {
  console.error(
    `Props with no description, write a comment above each:\n${undescribed.join('\n')}`
  );
  process.exitCode = 1;
}

const bare = withoutExample(components, examples);
if (bare.length > 0) {
  console.error(
    `Components no example shows, write one named after each in apps/storybook/examples/:\n${bare.join('\n')}`
  );
  process.exitCode = 1;
}
