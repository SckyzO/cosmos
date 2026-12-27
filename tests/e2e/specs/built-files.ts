import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect } from '@playwright/test';

// What the build can break in the files of a published package while every story passes. Checked on
// both packages (react-dist.spec.ts, charts-dist.spec.ts).

const filesOf = (pkgDir: string, extension: RegExp) =>
  readdirSync(`${pkgDir}dist`, { recursive: true, encoding: 'utf8' })
    .filter((name) => extension.test(name))
    .map((name) => ({ name, code: readFileSync(`${pkgDir}dist/${name}`, 'utf8') }));

/**
 * The packages are `"type": "module"`, so the build reads a default import in the CommonJS files the
 * way Node does from an ES module: it is `module.exports`, even when the dependency marks itself
 * `__esModule` and puts its default in `exports.default`. Such a default would be an object where
 * the code expects a function or an extension: import the dependency's named export instead.
 *
 * `seen` is a file and a package it requires: without them, the check no longer reads the files.
 */
export const expectNoEsModuleDefault = (pkgDir: string, seen: string) => {
  const require = createRequire(pkgDir);
  const required: string[] = [];
  const wrong: string[] = [];
  for (const { name, code } of filesOf(pkgDir, /\.cjs$/)) {
    for (const [, variable, dependency] of code.matchAll(
      /^(?:let|const|var) ([\w$]+) = require\("([^".][^"]*)"\);$/gm
    )) {
      required.push(`${name}: ${dependency}`);
      if (!code.includes(`${variable}.default`)) continue;
      const loaded = require(dependency);
      if (loaded.__esModule && 'default' in loaded) wrong.push(`${name}: ${dependency}`);
    }
  }
  expect(required).toContain(seen);
  expect(wrong).toEqual([]);
};

/**
 * An app's Tailwind reads these files as text (`@source` in docs/getting-started.md). The build
 * writes strings in double quotes, so a class holding one (`before:content-[""]`) comes out escaped,
 * and Tailwind makes a rule no element matches. Write `before:content-['']`.
 */
export const expectNoEscapedClass = (pkgDir: string) => {
  const escaped = filesOf(pkgDir, /\.c?js$/).flatMap(({ name, code }) =>
    // `content-[…]`, `data-[…]:flex` and `[&_…]:flex`, not a selector such as `[role="tab"]`.
    [...code.matchAll(/[^\s"'`]*(?:[\w)]-\[|\[&)[^\s]*\\["'][^\s]*\]/g)].map(
      ([text]) => `${name}: ${text}`
    )
  );
  expect(escaped).toEqual([]);
};

/** Every CommonJS file runs in strict mode, as the ES modules do. */
export const expectStrictCommonJs = (pkgDir: string) => {
  const sloppy = filesOf(pkgDir, /\.cjs$/).filter(
    ({ code }) => !/^(?:"use client";\n)?"use strict";\n/.test(code)
  );
  expect(sloppy.map(({ name }) => name)).toEqual([]);
};
