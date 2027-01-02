# tests/e2e

Read with the root `CLAUDE.md` once a file under `tests/e2e` is open: the e2e specs, the scripts of
`checks/` and the capture tooling of `captures/`. How to run each check is in `CONTRIBUTING.md`.

## `make check-changed`

`make check-changed` (`tests/e2e/checks/check-changed.sh`; `BASE`, default `origin/main`;
uncommitted and untracked files count) runs the steps of `make ci` the changed files can break, on
them:

- **Documentation only** (`docs-only.sh`: Markdown, `docs/`, pictures outside `packages/`, `apps/`
  and `tests/`): Prettier on those files, nothing else. `docs/api/` is not documentation there: a
  page changed by hand has to meet `api-docs.spec.ts`.
- **Sources of `packages/{react,charts}/src` and the stories of `apps/storybook/stories`**
  (`*.ts`, `*.tsx`): Prettier and ESLint on those files, the props reference (below) against the
  sources, the typecheck, the unit tests, and the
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

## Props reference

`make api-docs` (`checks/api-docs.mjs`; `--check` compares and writes nothing) writes `docs/api/`,
one page per Storybook group. `checks/api-docs/read.ts` reads the components with the type checker,
in about 3 s and with no build, and `render.ts` writes the Markdown. It does not use the manifest of
the Storybook build: that one has no props for `Drawer`, `Chatbot`, `WorldMap` and `ProgressBar`,
misses the ones that come from another file, and gives the parts of a compound component the props
of their root (#884).

- The types named `…Labels` go to `docs/api/labels/`, one page per group, which `context7.json` leaves
  out of the index: Context7 refuses to refresh a library over a million tokens (it held 1,002,480 on
  2027-01-01, most of them from `docs/api/`).
- It starts from the exports of the packages, so names and import lines are an app's. The stories
  only give the group (`title`, `component`, `subcomponents`): a component with no story goes with
  the ones of its file, else of its folder.
- Type texts are the ones of the source, never the checker's, whose wording and order change with
  TypeScript and with unrelated code. Only a native prop typed by a type parameter is printed by it.
- A default is read from the code: the destructuring of the props, a constant, the components that
  get `{...props}`; the comment ("Default `md`.") fills in when the code has none, with a `*`, so
  that a default taken out of the code changes the page even when its comment stays.
- Two props get a description from the code when they have no comment, and a comment always wins: a
  `className` that lands on the root element in every return (`classOnRoot`), and a key of the
  labels an app translates, with the components that take or read them (`textsOf`). Anywhere else
  the class goes (an inner element, a portal, the root in some cases only), the page says no more
  than its name: a comment has to say it.
- `children`, `className`, `ref` and `style` have no row when there is nothing to say of them but that:
  the sentence under the table names them (`isPlain` in `render.ts`).
- It fails on a component it can't place or whose props it can't read. Don't make it skip one.
- It fails on a type the props name and the package does not export: an app that wraps the component
  can't import it. Export it from the index of its folder.
- It fails on a prop of ours nothing describes (`undescribedProps`), with the file and the line to
  write a comment above. A native prop declared again counts as ours; one that is only passed on is
  documented where it comes from, and its row stays empty.
- The code under a component is a file of `apps/storybook/examples/`, named after it (`Modal.tsx`,
  then `Modal.form.tsx`; `checks/api-docs/examples.ts`): a component an app can copy, with its
  imports, its state and its data. The `//` comment that opens the file is the line above the code.
  The app's typecheck and lint cover these files, and `examples.test.ts` renders each one in the
  `node` project, all from the sources (`paths` in the app's `tsconfig.json`). The entry the example
  imports the component from counts: `CodeBlock.code.tsx` goes under the one of `/code`. A component
  with no file of its own links the examples that use it, and one that no example shows fails the
  check (`withoutExample`). The code indented in a comment stays as written.
- `api-docs.spec.ts` holds each rule on small sources compiled in memory, then compares the pages.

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
