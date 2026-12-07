# apps/storybook

Read with the root `CLAUDE.md` once a file of the Storybook app is open. The rules for writing a
story stay in the root file, since stories live next to their component in `packages/*/src`.

## Toolbar

The toolbar has a **Theme** menu (a `theme` global put on `<html>` by the `withThemeClass` decorator
before the story renders: light, sand, dark, deep-blue; default
`dark` via `initialGlobals`). The manager and the docs pages follow it too: `manager.ts` re-themes
the UI on SET_GLOBALS/GLOBALS_UPDATED, `CosmosDocsContainer.tsx` does the same for docs, both from
the palettes in `cosmos-theme.ts`. There are also **Accent**, **Font**, **Text size**, **Density**, **Radius** and **Motion** menus
(`globalTypes`, all derived from `COSMOS_THEMES`/`ACCENTS`/`FONTS`/`TEXT_SIZES`/`DENSITIES`/`RADII`/`MOTIONS` in
`packages/react/src/settings/appearance.ts`; `check-contrast.mjs` fails if that file drifts from the
theme CSS), applied by the `withAppearanceAttributes` decorator as `data-accent`,
`data-font`, `data-text-size`, `data-density`, `data-radius` and `data-motion` before the story renders. In URLs:
`&globals=theme:sand;accent:teal;font:inter;textSize:lg;density:compact;radius:lg;motion:reduced`. A story that needs the current values reads them from the render
context (`(_args, { globals }) => …`); `Foundations/Appearance` and the Welcome page apply a picked
combination with `applyAppearance` and remount when the toolbar changes. The **Direction** menu
(`direction` global, `ltr` | `rtl`, `&globals=direction:rtl`) is Storybook's own: the `withDirection`
decorator sets the native `dir` attribute on `<html>` (none for `ltr`). The **Language** menu
(`language` global, `en` | `fr`, `&globals=language:fr`) shows the stories in French: the
`withLanguage` decorator wraps the story in `LabelsProvider` with `frenchLabels` and `fr-FR`, and in
`ChartLabelsProvider` with `frenchChartLabels`; `en` renders it with no provider.

## Docs pages without stories

Docs pages without stories (`apps/storybook/stories/*.mdx`, e.g. `Foundations/Fonts`) run no
decorators: `<html>` gets no theme class nor `data-*`, so the Cosmos vars stay on light under a
themed docs chrome. Take colors from the docs theme (`useTheme()` from `storybook/theming`) and keep
the JSX in a `.tsx` beside the MDX so it is typed and linted. Their e2e checks go in
`tests/e2e/specs/` (vitest only runs stories).

## Counts

**Counts.** `figuresOf` (`catalog.ts`) is the one rule for the number of components the Welcome
page, the README and the GitHub description give: one sidebar entry per React component, outside
Examples, Foundations and Charts; a variant is a story of its component, not an entry. An entry that
documents no component of its own (a guide, one feature of a component with its own page such as
the DataTable pages, a provider) takes the `not-a-component` tag in its meta (`<Meta tags>` in
MDX). The chart wrappers are the modules `packages/charts/src/index.ts` re-exports, minus types,
theme and providers (`chartWrappersOf`). `make counts` builds Storybook, rewrites the README's
sentence ("has the N React components and the N chart wrappers", `tests/e2e/checks/counts.mjs`)
and the repository description (`SKIP_BUILD=1` reuses the build); `component-counts.spec.ts` fails
in CI when the README is behind.

## Load-bearing config — do not "clean up"

Several settings look removable but are not. They carry explanatory comments; read them before touching:

- `main.ts` — `reactDocgen: 'react-docgen'` (Babel-based). `react-docgen-typescript` is pinned at an
  unmaintained 2.4.0 that predates TS 6 and **silently drops every optional prop** from autodocs.
- `main.ts` — `core.allowedHosts: ['storybook', '127.0.0.1']` lets Playwright reach the manager over
  the compose network.
- `apps/storybook/package.json` — `dev` passes `--host 0.0.0.0`: since 10.6 Storybook listens on
  127.0.0.1, unreachable from outside its container. The host side publishes 6006 on `127.0.0.1`
  only (`docker-compose.yml`, `devctl`), and Vite keeps its default localhost-only CORS (no
  `server.cors`). `tests/e2e/specs/dev-server-config.spec.ts` checks all three.
- `.storybook/vitest.setup.ts` — the manual `setProjectAnnotations([...])` is needed for
  `renderToCanvas`, but it also turns off addon-vitest's automatic provisioning, which drops the
  addons' preview annotations: addon-a11y's is listed by hand, wrapped by `a11y-gate.ts`, and
  **before** `preview` (the other order lets the addon's default `a11y.test: 'todo'` win and nothing
  fails). Drop it and axe stops running. The gate runs the stories listed in `a11y-todo.json` (story
  id → axe rule ids; empty since #279, kept as the escape hatch) in `todo` mode and every other
  story in `error` mode, and fails a listed story whose violations differ from its entry, so the
  list only shrinks. `contrastPassAnnotations` comes last in that array: with `A11Y_THEME` set it
  renders every story in that theme and runs `color-contrast` alone, with no todo list.
  The same file raises `asyncUtilTimeout` to 3 s and injects a style, per story, that sets
  transition and animation durations to 0 s (`parameters: { settleMotion: false }` opts out): a
  0 s transition never fires `transitionend` nor shows in `getAnimations()`, so a story about the
  Drawer's slide or a sidebar width transition opts out. Never give a story a `timeout` of its own
  for a slow machine.
  It also wraps Storybook's `eventWrapper` so a dispatch that arrives inside another one (user-event's
  `change` on the `blur` of a focused, edited input removed by a commit) runs without a nested
  `act()`: drop it and every such story logs "not wrapped in act(...)" again.
  `./devctl run pnpm --filter '@cosmos/storybook' a11y:todo` rewrites it from a full run (a filtered
  run writes nothing); its diff must only remove lines. `vitest.config.ts` pre-bundles
  `@storybook/addon-a11y/preview` (`optimizeDeps`), or Vite reloads mid-run.
- `vitest.config.ts` — `onUnhandledError` drops only the HMR "WebSocket closed without opened"
  rejection. Do **not** go back to `dangerouslyIgnoreUnhandledErrors`: it also swallowed the
  browser launch failure, so CI ran zero story tests and stayed green (#133).
