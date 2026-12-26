---
status: accepted
date: 2026-12-26
supersedes:
superseded-by:
paths:
  - ".changeset/**"
  - ".github/workflows/release.yml"
  - ".github/workflows/docker.yml"
  - "scripts/checkChangeset.ts"
---

# Release with changesets and semantic versions

## Context

Since v2.0.0 Gaffa is public and other people host it. Release Drafter built the notes from pull request titles, which are written for developers and can't explain what an upgrade needs. The version lived only in the git tag.

## Options

- **Changesets**: each change brings its own note and bump; a release pull request collects them.
- **Release Drafter**: no work per pull request, but the notes are commit subjects.
- **Semantic versions**: the major number can tell hosts that an upgrade needs action.
- **Year numbers (`2026.12.1`)**: show a release's age, but not whether an upgrade needs action.

## Decision

We choose changesets with semantic versions. A major version means that whoever hosts Gaffa has to act when upgrading. Going to year numbers later stays possible; going back would not, since `3.0.0` sorts below `2026.12.1`.

The app is the root package, and changesets only versions listed workspaces, so `workspaces` in `package.json` contains `"."`. `@gaffa/ui` has no version and is never released on its own: only this app uses it, straight from source, so a version would tell nobody anything. A visible change in it is a visible change of the app. This changes if another project starts using the package.

The workflow uses GitHub's own token instead of a personal token or an app, so no long-lived secret can write to the repository.

## Consequences

- Good: the notes are written by whoever knows the change, for the people who read them, and reviewed with it.
- Good: a release is one merge, and the image exists before the release is announced.
- Bad: every visible change costs a small file, and a CI check fails without one.
- Bad: GitHub holds the checks of the release pull request until someone approves them, and a tag set by hand no longer builds an image.
- Bad: dependency updates alone release nothing. One with a visible effect, such as a closed security hole, needs a changeset by hand.
