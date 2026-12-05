---
name: prepare-release
description: >-
    Prepare the `Publish vX.Y.Z` commit for @perfective/common
    from the commits since the last release:
    the version, CHANGELOG.adoc, the READMEs, and ROADMAP.adoc.
    Use this skill when the maintainer asks for a local release commit,
    and when the Publish PR workflow asks for the release files.
    On GitHub, a release issue starts publish-pr.yaml,
    which calls reusable-publish-pr.yaml, also for a later fix on the Publish branch.
    This skill does not tag, release, or publish.
---

# Prepare a release

Use this skill when the maintainer asks for a local release commit.
The Publish PR workflow also follows this skill for the release files.

On GitHub, the release process is different:

- A release issue is an open issue with the title `Release @perfective/common vX.Y.Z`.
- When the maintainer adds the `claude` label to that issue, `.github/workflows/publish-pr.yaml` runs.
  It calls `reusable-publish-pr.yaml` of `perfective/ts.build`.
- On that run, follow this skill for the changelog, the READMEs, the roadmap,
  and the other release files that the Release process in `AGENTS.md` permits.
  The workflow sets the version, and its prompt owns the commit and the pull request.
  Do not run `git commit` or `git push` there.
- To continue on an existing `publish-vX.Y.Z` branch, the maintainer does one of these steps:
    - Remove the `claude` label from the release issue, and then add it again.
      The workflow starts only when the label is added.
      If the label is already on the issue, the workflow does not start.
    - Post a Claude request on the Publish PR, as a PR conversation comment.

    Then the workflow adds a fix commit to that PR.

- The general Claude workflow skips the Publish PR,
  and it skips an issue that has the `release` label or a `Release @perfective/common v` title.

The maintainer does these steps, not the agent:

- Sign and push the tag.
  After the tag push, `publish.yaml` publishes the package to npm.
- Make the GitHub Release.

A local run makes one `Publish vX.Y.Z` commit on a `publish-vX.Y.Z` branch from `main`.
Do not use a `feature/` name for this branch.
The workflows find a Publish PR from the `publish-vX.Y.Z` name.
For more information, refer to "Branches" in `AGENTS.md`.

## Release files

The `Publish vX.Y.Z` commit changes only these files:

- `package.json` (the version)
- `package-lock.json` (the version)
- `CHANGELOG.adoc`
- `README.adoc`
- `README.md`
- `ROADMAP.adoc`

This repository has no `MIGRATION_GUIDE.adoc`.
A fix that needs any other file (source, `src/**/index.adoc`, configs, workflows, dependencies)
does not belong in the Publish commit: report it as **NEEDS HUMAN**.

## 1. Collect the changes

Find the last tag and the commits after it:

```bash
git describe --tags --abbrev=0 --match 'v*'
git log --reverse --format='%h %s%n%b' <last-tag>..HEAD
```

Put the commits into these groups:

- New functions, types, and sub-packages.
- Breaking changes: removed or renamed exports, narrower types, and changes of behavior.
- Deprecations.
- Fixes and other improvements.
- Dependency updates that change the published package
  (for example, the compiled output, the declarations, or the supported TypeScript version).

Do not include changes to CI, workflows, Renovate, `AGENTS.md`, `ROADMAP.adoc`, tests, or the lint setup.
Read a commit with `git show` when its title is not enough.
For a change with an issue number, read the issue with `gh issue view <number>`.

## 2. Select the version

While the package is at `v0`, use these rules:

- Use a minor version (`v0.X+1.0`) if a change can break the build or the behavior of a consumer.
  Examples:
    - An export is removed or renamed.
    - A parameter type is narrower, or a return type is wider.
    - A function changes its behavior for an input.
    - A TypeScript version or a Node.js version is no longer supported.
- Use a patch version (`v0.X.Y+1`) for all other changes.
- A prerelease (`vX.Y.Z-<id>`, for example `v0.10.0-rc`) gets the `next` dist-tag.

If the maintainer gave the version, use that version.
If you are not sure, use a minor version and give the reason in the report.

## 3. Update the version

Skip this step if `package.json` already has the new version.
`publish-pr.yaml` sets the version before Claude starts.
In that case, do not change `package.json` or `package-lock.json` again.

Otherwise, run this command:

```bash
npm version <version> --no-git-tag-version
```

This command sets the version in `package.json` and `package-lock.json`, and changes nothing else.
Do not run `npm update` or `npm install`:
the Publish commit ships the lockfile that was reviewed on `main`.

## 4. Write the changelog

Add a `== vX.Y.Z` section at the top of `CHANGELOG.adoc`, after the document attributes.
Use the same format as the existing sections:

- Write the bullets in the past tense.
- Put the name of a function or a type in backticks,
  and the main point of a bullet in bold (for example, `* *Added wrappers for most of the Math functions*`).
- Link an issue with `link:{github-issues}/<number>[#<number>]`.
- Link a sub-package with `` `link:{perfective-common}/src/<name>/index.adoc[@perfective/common/<name>]` ``.
- For a minor release, list the breaking changes and the deprecations in their own `===` subsections,
  with the replacement of each removed or deprecated export.
  This repository has no migration guide, so the changelog is the migration guide.
- Put two blank lines between versions.
- Obey "CHANGELOG phrasing" in `.agents/skills/update-dependency/references/decisions.md`
  for the dependency updates.

## 5. Update the READMEs

Apply the pending README changes from the open GitHub issues that the commits since the last tag address
(`gh issue list --state open --search 'README in:title,body'`),
and describe the new features that the README covers (for example, a new sub-package).
Update both `README.adoc` and `README.md`.

- Keep `README.adoc` and `README.md` in sync with each other.
  `README.md` is the Markdown version for npm: it has the same sections, with Markdown links.
- Use semantic line breaks.
- When nothing applies, leave a README as it is.
- Report the README issues that the release delivers, so the maintainer can close them.

## 6. Update the roadmap

Update the `ROADMAP.adoc` features that this release delivers, when the feature commits did not update them:
in the tables, set the Perfective column of each JavaScript feature that the release covers
to the new function (for example, replace `*TBD*`).

## 7. Verify and commit

Run these commands:

```bash
npm run lint
npm run lint:build
npm run test:build
npm run dist
```

All commands must pass.

Commit the changes with the title `Publish vX.Y.Z`.
The commit can change only the files in "Release files".

## 8. Report the next steps

Stop after the commit.
Do not make a tag, do not make a release, and do not publish to npm.

Report these next steps to the maintainer:

1.  Push the branch and open a pull request.
    Alternatively, let `publish-pr.yaml` do this from the release issue.
2.  After CI passes, squash-merge the Publish PR.
3.  Sign the tag with `git tag -s vX.Y.Z`, and push the tag.
4.  `publish.yaml` publishes `@perfective/common` to npm.
5.  Make the GitHub Release for the tag manually.
