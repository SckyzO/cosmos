# tests/e2e

Read with the root `CLAUDE.md` once a file under `tests/e2e` is open: the e2e specs, the scripts of
`checks/` and the capture tooling of `captures/`. How to run each check is in `CONTRIBUTING.md`.

## `make check-changed`

`make check-changed` (`tests/e2e/checks/check-changed.sh`; `BASE`, default `origin/main`;
uncommitted and untracked files count) runs the steps of `make ci` the changed files can break, on
them:

- **Documentation only** (`docs-only.sh`: Markdown, `docs/`, pictures outside `packages/`, `apps/`
  and `tests/`): Prettier on those files, nothing else.
- **Sources of `packages/{react,charts}/src` and the stories of `apps/storybook/stories`**
  (`*.ts`, `*.tsx`): Prettier and ESLint on those files, the typecheck, the unit tests, and the
  story files that use what changed in the default pass, the three contrast passes and the
  direction pass. `select-stories.mjs` picks them: the names the changed files export, followed
  through every source file that names one (not after a dot: `Intl.DateTimeFormat` is no use of
  `DateTimeFormat`), barrels and the labels registry (`labels/cosmosLabels.ts`,
  `englishLabels.ts`) skipped; a change to a widely used helper selects most of the suite. A
  changed package source also selects the stories of the Storybook app that use it; the names of an
  app file, changed or reached that way, are followed inside the app only.
- **Anything else** (theme CSS, `.storybook/`, the Vitest config, dependencies, workflows, e2e
  specs, Docker, MDX): what reaches a story through CSS, config or a dependency isn't followed, so
  every step runs. Lint, format, typecheck, the builds and `CI=true pnpm test` run one after the
  other, as in `make ci`. Then, with at least 13 GB of `MemAvailable` in `/proc/meminfo`
  (`CHECK_MIN_MEM_GB` changes the threshold), the three contrast passes and the direction pass run
  side by side, one `cosmos-dev` container each with a quarter of the cores
  (`VITEST_MAX_WORKERS`: one Vitest run per core on four runs starves them, and stories time out;
  logs in `.cache/check-changed/`; a failure names its pass and keeps the log). Below it they are skipped, the check says so and exits 0: push, and
  the PR's CI runs them. Each pass gets its own Vite and Storybook caches through
  `VITEST_CACHE_DIR` (`apps/storybook/vitest.config.ts`): two runs sharing a dependency cache
  re-optimise it under each other ("optimized dependencies changed. reloading"). Keep any new
  parallel run on its own folder.

## Captures

`make screenshots` writes raw captures to
`screenshots/<theme>/`. Captures use a fixed clock, a seeded `Math.random`, a stable-frame check, and
cut every request to another origin than Storybook's (images in stories: `storybook-avatars.ts`);
a story whose picture depends on elapsed time takes the `no-capture` tag. `make audit-captures`
(#494) builds the working tree's Storybook and, for every visible story, left to right only: runs the
page checks at 375, 768, 1280 and 1440px in light (`captures/audit-checks.ts`: sideways scroll, text
cut off or overlapping, squeezed icons and columns, touch targets under 24px, console errors;
`checks.json`, `checks.md`); captures every story at 1280px in light, `MOBILE_STORIES` at 375 and
768px, `DESKTOP_STORIES` at 1440px, each flagged story at its flagged width, and one story per
component in the four themes (a story that pins a viewport, such as `globals: mobileViewport`, is
checked and captured at the check width nearest to it only); builds ImageMagick contact sheets per group (`captures/audit-sheets.mjs`,
`sheets/index.md`); and replaces the `cosmos/` folder of `../cosmos-references` (override with
`REFERENCES=`) with it all plus a `meta.json` naming the commit. `STORIES=<id substrings>` runs a
subset, `SKIP_BUILD=1` reuses the last build. The spec (`audit.spec.ts`) has its own config, `audit:stories`.
`CAPTURE_VIEWPORT=<w>x<h>` changes any capture's size.
