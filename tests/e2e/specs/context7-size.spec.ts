import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

// Context7 refuses to refresh a library over a million tokens. checks/context7-size.mjs holds the
// docs under a budget, and repo-hygiene.yml runs it on every pull request.

const check = (...args: string[]) =>
  spawnSync(
    'node',
    [fileURLToPath(new URL('../checks/context7-size.mjs', import.meta.url)), ...args],
    { encoding: 'utf8' }
  );

/** A repository of files of the sizes given, in bytes. */
const repo = (folder: string, files: Record<string, number>) => {
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    writeFileSync(join(folder, file), text);
  };
  for (const [file, size] of Object.entries(files)) write(file, 'x'.repeat(size));
  write(
    'context7.json',
    JSON.stringify({
      folders: ['docs', 'packages'],
      excludeFolders: ['docs/specs'],
      excludeFiles: ['CHANGELOG.md'],
    })
  );
  return folder;
};

test('counts the files context7.json gives Context7, and no other', () => {
  const folder = repo(test.info().outputPath('repo'), {
    'README.md': 1,
    'docs/api/forms.md': 2,
    'docs/specs-of-a-theme.md': 4,
    'packages/react/src/Guide.mdx': 8,
    'CONTRIBUTING.md': 100,
    'docs/specs/themes.md': 100,
    'docs/picture.png': 100,
    'packages/react/CHANGELOG.md': 100,
    'packages/react/src/Button.tsx': 100,
    'packages/react/node_modules/clsx/readme.md': 100,
    'packages/react/dist/index.html': 100,
  });
  expect(check(folder).stdout).toContain('Context7 reads 15 bytes of documentation in 4 files');
});

test('fails over the budget, and names the largest files', () => {
  const folder = repo(test.info().outputPath('repo'), {
    'README.md': 1,
    'docs/api/forms.md': 1_400_000,
    'packages/react/README.md': 20,
  });
  const { status, stderr } = check(folder);
  expect(stderr).toMatch(/^::error::Context7 reads 1,400,021 bytes/);
  expect(stderr).toContain('The largest files:\n  1,400,000  docs/api/forms.md\n  20  packages/');
  expect(status).toBe(1);
});

test('the docs are under the budget, and the budget under the limit', () => {
  const { status, stdout, stderr } = check();
  expect(stderr).toBe('');
  expect(status).toBe(0);
  // At the 0.736 token per byte measured, with the 40,000 tokens a forecast was off by.
  const budget = Number(stdout.match(/The budget is ([\d,]+) bytes/)?.[1].replaceAll(',', ''));
  expect(budget * 0.736 + 40_000).toBeLessThan(1_000_000);
});
