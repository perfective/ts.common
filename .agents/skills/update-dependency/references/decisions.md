# Dependency decisions for `@perfective/common`

Use this guide to decide how a dependency update changes the package.

First, look for earlier decisions:

- `git log --format='%h %s%n%b' -- package.json`
- `git log -S'<package>'`

If this guide and the history do not decide a question, report it as **NEEDS HUMAN**.

This repository is a library.
It has no ESLint rule configuration of its own, no rule audit, and no migration guide.
Do not make up a rule audit, a metadata snapshot, or a migration guide.

## Manifest and lockfile

- All dependencies are `devDependencies`.
  This package has no `dependencies` and no `peerDependencies`.
  Do not add one, unless the maintainer asks (**NEEDS HUMAN**).
- Update the `package.json` entry for the package and `package-lock.json` together.
- Keep the range operator of each entry:
    - `typescript`, `prettier`, `eslint-plugin-jest`,
      and the 0.x packages (`@perfective/build` and `@perfective/eslint-config`) use `~`.
    - The other packages use `^`.
- If the update of a package changes only the lockfile, and the range stays on an older minor or patch version,
  the update has a defect.
- Do not add a dependency, remove a dependency, or change the `package.json` scripts,
  unless the maintainer asks.
  These changes are **NEEDS HUMAN**.
- Do not use `npm install --save-exact` or `--legacy-peer-deps`.
  Edit the ranges, and then run `npm install` to make the lockfile agree.
- `npm install --force` is for a `@perfective/build` update that raises its peer ranges
  (refer to "Dependency updates" in `AGENTS.md`).
  The committed lockfile must install with a plain `npm ci`.

## Peer ranges of the Perfective packages

`@perfective/build` sets the peer ranges of `typescript`, `jest`, `ts-jest`, `@types/jest`, `gulp`, and `prettier`.
`@perfective/eslint-config` sets the peer ranges of ESLint and its plugins, `eslint-plugin-jest` included.

- An update must stay in these peer ranges.
- An update of another package that needs a version outside a peer range is **NEEDS HUMAN**.
  Name the Perfective release that must be updated with it.
- `@perfective/build` is updated last (see "Dependency updates" in `AGENTS.md`).
  Its update can need a new version of `typescript` or of a preset peer.
  When the current peer range allows that version, update the tool in its own commit first.
  Otherwise, raise the range of the tool in the `@perfective/build` commit,
  and make the lockfile with `npm install --force`.
  For example, `@perfective/build` v0.23.1 raised `typescript` to `~6.0.3` and `prettier` to `~3.10.1` (#69).

## TypeScript

- Read the release notes of each TypeScript version between the two versions, at all SemVer levels.
- Fix `src/**` when a new type check fails.
  Do not weaken a type of the public API to make the check pass:
  a change of the public API is **NEEDS HUMAN**.
- Do not change `target`, `module`, `moduleResolution`, `lib`, or `types`
  in `tsconfig.json` or `tsconfig.build.json` as a side effect of an update.
  The maintainer decides these settings (**NEEDS HUMAN**).
- Gulp sets its own `module` for each emit task (ESM and CommonJS).
  Thus, the `module` in the TypeScript config is not necessarily the emit target.
- If an update stops support for a TypeScript version or a Node.js version that consumers use,
  it is **NEEDS HUMAN**.

## ESLint

- `@perfective/eslint-config` configures the rules.
  `eslint.config.js` only adds the Jest configs and a few local overrides.
- When an update reports new problems in `src/**`, fix the source.
  Turn off a rule in `eslint.config.js` only with a reason in a comment,
  and only when the fix would change the public API or the target (**NEEDS HUMAN**).
- Run `npm run lint`, then examine `git diff`: ESLint `--fix` can change many files.

## Jest

- `jest.config.js` uses the Jest preset of `@perfective/build` (`ts-jest`, 100% coverage).
- A new failure in a spec is a bug in the code, in the spec, or in the update.
  Find which one, and report a change of behavior as **NEEDS HUMAN**.
- Do not lower the coverage threshold.

## Configuration section of the report

For TypeScript, `@perfective/eslint-config`, Jest, Gulp, Prettier, and `@perfective/build`,
the report has a **Configuration** section with these items:

- The option changes and the behavior changes from the notes.
- The files in this repository that the changes affect:
  `tsconfig.json`, `tsconfig.build.json`, `eslint.config.js`, `jest.config.js`, `babel.config.js`, `gulpfile.js`,
  and `src/**`.
- For each change, whether this update applied it, or what work remains.

If a tool has no configuration in this repository, the report does not need this section.

## The `help wanted` label

Add `help wanted` when the verdict is **NEEDS HUMAN**.

Remove `help wanted` only if both of these conditions are true:

- The verdict is not **NEEDS HUMAN**.
- Every outstanding maintainer decision on the PR is settled.
  Read the open review threads before you remove the label
  (the pull request page with WebFetch, and `gh pr view <number> --comments`).
  A Cursor finding still waits when its thread is open
  and the newest trusted comment has **NEEDS HUMAN**,
  or when the finding has no reply that settles it.
  If you cannot confirm that those threads are settled, keep the label.

Renovate does not add this label in this repository.

## Commit message

Select the verb in the title from the SemVer level of the version change: `Patch`, `Update`, or `Upgrade`.
Do not use backticks in the title, for example `Update @perfective/eslint-config to v0.34.0`.

Add a body only for a source change or a behavior change.
Write one list item for each change.
In the body, put backticks around package, function, and option names.

## CHANGELOG phrasing (for `prepare-release`)

`CHANGELOG.adoc` describes the changes that consumers can see.
A dev dependency update gets a bullet only when it changes the published package,
for example the compiled output, the declarations, or the supported TypeScript version:

```asciidoc
* Updated the build to TypeScript `5.9`.
```

Write the bullets in the past tense.
Do not include changes to CI, workflows, Renovate, `AGENTS.md`, `ROADMAP.adoc`, or the lint and test setup.

## What not to change in a dependency update

`README.adoc`, `README.md`, and `CHANGELOG.adoc` change only in the Publish commit.
Do not change `.github/`, `.claude/`, or `.mcp.json` in a dependency update.
`AGENTS.md` and `renovate.json` can change when the update changes the process that they describe.
`ROADMAP.adoc` does not change in a dependency update: deferred work goes into a GitHub issue.
