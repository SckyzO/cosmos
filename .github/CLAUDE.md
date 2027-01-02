# .github

Read with the root `CLAUDE.md` once a file under `.github` is open: the workflows and Dependabot's
configuration.

## CI

`make ci` runs every step one after the other (root `CLAUDE.md`, Commands). This
mirrors `.github/workflows/ci.yml`, which runs the same steps as parallel jobs (`static`,
`build-e2e`, `stories`, `contrast` once per theme, `direction`) plus an aggregator job, `ci`, named "Lint + typecheck + test + build": that name is the
required check, so keep it when touching the workflow. The three story jobs are matrices split
with Vitest's `--shard=<i>/<n>` (3 shards for `stories` and `direction`, 2 per theme for
`contrast`; the reasons are at the top of the workflow): a matrix stays one entry of the
aggregator's `needs`, failed when any shard fails, and `repo-policy.spec.ts` checks every shard
from 1/n to n/n is listed. Add a shard when a job's longest shard goes past about 6 minutes. The jobs that open a browser run in
Playwright's image, pinned by digest, at the version the dev image's `install-deps` uses: CI runs
no apt. A Playwright bump moves the Dockerfile and the image together (`repo-policy.spec.ts`).

`make ci` stays the sequential, authoritative pipeline. GitHub's CI stays the merge gate: its
first job, `changes`, lists the files of a pull request with `docs-only.sh` and skips `static`,
`build-e2e`, `stories`, `contrast` and `direction` when only documentation changed (never by a
`paths` filter on the workflow, which would leave the required check missing). The `ci` aggregator
accepts `skipped` for those jobs only then, and fails on `changes` failing and on any other
result; `repo-policy.spec.ts` runs its script against each case. A push to `main` always runs
everything.

- CI pins pnpm via `packageManager` in `package.json` only — `pnpm/action-setup` deliberately has no
  `version:` input, since specifying both errors out.

## Release

Publishing is **npm OIDC trusted publishing** — tokenless, no `NPM_TOKEN`. `publish.yml` runs only by
manual dispatch on `main` (the `npm-publish` environment accepts nothing else): a `build` job installs,
builds and packs with read-only permissions, then a `publish` job, the only one with `id-token: write`,
unpacks the tarball and publishes the directory. Constraints that are easy to break:

- Node **24** in that workflow (not 22) — OIDC needs npm ≥ 11.5.1.
- `registry-url` must stay set; npm reads the empty `${NODE_AUTH_TOKEN}` and falls through to OIDC.
- `npm publish` runs from the **package directory** — OIDC does not engage on tarball publish.
- npm can't read pnpm's `workspace:*`, so react's theme dep is rewritten to a real range at publish.

The run for `cosmos-charts`, the last of a release, ends with a `context7` job that asks Context7 to
read the docs again. What Context7 reads is set by the root `context7.json`: `docs/` without
`docs/specs/`, the package READMEs, the Storybook guides, and the root README, always. It ignores an
entry it finds invalid and drops every rule when it refuses one, and says so only in its own logs:
`repo-policy.spec.ts` checks the file.

Over 1,000,000 tokens, Context7 refuses every refresh of a library. `tests/e2e/checks/context7-size.mjs`
holds the docs it reads under a budget in bytes: `repo-hygiene.yml` runs it on every pull request (a
required check, which also runs when only documentation changed), and `make check-quick` when a
Markdown file did. The same job of `publish.yml` then waits for the refresh and says how many tokens
the docs really hold, with a warning over 950,000.

Version bumps go through release-please (`release.yml`, `release-please-config.json`,
`.release-please-manifest.json`): it maintains a release PR on every push to `main`. The three
packages share one version number (`linked-versions` plugin): a release of one releases the three.
`bump-minor-pre-major` keeps breaking changes on minor bumps while the packages are below 1.0;
going 1.0 is a deliberate decision. The release PR is opened with `GITHUB_TOKEN`, so no workflow
runs on it and the required checks never appear: close and reopen it to trigger CI. Tags pushed by
its `GITHUB_TOKEN` don't re-trigger `publish.yml` either, so after merging the release PR run
`gh workflow run publish.yml -f package=cosmos-theme` (then `cosmos-react`, `cosmos-charts`) on `main`.
