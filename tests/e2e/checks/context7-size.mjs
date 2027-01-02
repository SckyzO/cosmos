// The size of the documentation Context7 reads, against a budget.
//
//   node tests/e2e/checks/context7-size.mjs [folder]    exits 1 when it is over the budget
//
// Over 1,000,000 tokens Context7 refuses every refresh of a library, the one a release asks for
// included, until someone asks for one in an issue of theirs. The size in tokens is only known once
// they have read the docs, so this counts the bytes before the merge. On 2027-01-02, 1,357,512 gave
// 965,808 tokens, 0.711 each, and 1,223,212 gave 899,872, 0.736 each. What they store is not the
// files but extracts a model writes from them, and a forecast made that way was 40,000 tokens off:
// the budget stays well under the limit.
//
// It needs no dependency: repo-hygiene.yml runs it on every pull request, the ones that only change
// documentation included.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** In bytes. Before raising it, read `totalTokens` on https://context7.com/sckyzo/cosmos. */
const BUDGET = 1_280_000;
const TOKENS_PER_BYTE = 0.736;

const DOCS = /\.(md|mdx|markdown|rst|txt|adoc|html|ipynb)$/;
/** Never in the repository, but on the disk of who works on it. */
const LOCAL = /(^|\/)(node_modules|dist)\//;

const root = resolve(process.argv[2] ?? join(import.meta.dirname, '../../..'));
const { folders, excludeFolders, excludeFiles } = JSON.parse(
  readFileSync(join(root, 'context7.json'), 'utf8')
);

const inFolder = (folder) =>
  readdirSync(join(root, folder), { recursive: true }).map((file) => `${folder}/${file}`);
/** The root README, always, and the documentation of the folders. */
const files = ['README.md', ...folders.flatMap(inFolder)]
  .filter(
    (file) =>
      DOCS.test(file) &&
      !LOCAL.test(file) &&
      !excludeFolders.some((folder) => file.startsWith(`${folder}/`)) &&
      !excludeFiles.includes(file.split('/').at(-1))
  )
  .map((file) => ({ file, bytes: statSync(join(root, file)).size }))
  .sort((a, b) => b.bytes - a.bytes);

const total = files.reduce((sum, { bytes }) => sum + bytes, 0);
const count = (number) => number.toLocaleString('en-US');
const size =
  `Context7 reads ${count(total)} bytes of documentation in ${files.length} files, about ` +
  `${count(Math.round(total * TOKENS_PER_BYTE))} tokens. The budget is ${count(BUDGET)} bytes.`;

if (total <= BUDGET) console.log(size);
else {
  const largest = files.slice(0, 5).map(({ file, bytes }) => `  ${count(bytes)}  ${file}`);
  console.error(
    [
      `::error::${size}`,
      `${count(total - BUDGET)} bytes too many. Over 1,000,000 tokens Context7 refuses to read the docs again.`,
      'Shorten what the change adds, or a text the docs say twice. The largest files:',
      ...largest,
    ].join('\n')
  );
  process.exitCode = 1;
}
