# Changesets

A changeset is a short note about one visible change, committed with the change itself. The notes since the last release decide the next version and become its section in `CHANGELOG.md` and the GitHub release (ADR-0048).

## When a pull request needs one

The `Changeset` check reads the pull request's title:

- `feat`, `fix`, `security` and `perf` need a changeset.
- A breaking change (`!`) needs a `major` one, and a `major` one needs the `!`.
- Every other type needs none. If part of such a change is visible after all, add one for that part.

Create it with `bunx changeset` and rename the file to say what changed (`encore-in-setlist.md`). Then run `bunx vp run fix`, since the CLI doesn't format it.

## What counts as visible

Only a visible change gets a changeset with text. If the check asks for one and nothing is visible, add an empty one: `bunx changeset --empty`.

A change is visible when someone who uses or hosts Gaffa can tell the difference from the last release:

- what a page, message, calendar feed, Discord post, download or Claude tool shows or does;
- who may see or do something, and which data is kept, changed or lost;
- a page that is noticeably faster;
- anything a host has to know or do: an environment variable, a manual step, a closed security hole.

Not visible:

- refactors, tests, stories, docs, CI and tooling;
- how a rule is enforced, how data is stored, and what is logged, as long as the result is the same;
- a dependency update, unless it changes one of the points above. Then the note describes that effect, not the package;
- code nobody can reach yet, as in the lower pull requests of a stack. The pull request that makes the feature usable describes all of it.

Compare with the last release, not with `main`. A follow-up or fix to something not released yet edits the changeset that is already there, or deletes it when the change is taken back. Editing a `major` one needs the `!` as well.

## Which bump

| Bump    | When                                                                                                                 |
| ------- | -------------------------------------------------------------------------------------------------------------------- |
| `major` | Whoever hosts Gaffa has to act when upgrading: a new required variable, a manual database step, a changed deployment |
| `minor` | Something new or intentionally different in the app                                                                  |
| `patch` | A fix, or the same thing faster                                                                                      |

## Writing it

```md
---
"gaffa": minor
---

**Setlists:** songs can be marked as encores

Encores show below the set and don't count toward its length. Existing setlists stay as they are.
```

- **First line:** the area as the app names it in English (Gigs, Booking, Travel, Finances, …; **Hosting** for whoever runs the server), then what is different now and for whom.
- **Paragraph below, optional:** what it was like before, who is affected, what to watch out for. A `major` changeset lists the upgrade steps here.
- **One changeset per visible change.** Two things joined with "and" are usually two.
- **Plain English, no internals:** no component, table, function or library names, and no pull request or issue numbers. The changelog links the pull request by itself.
- **Third person**, never "you".
- **Only what the final diff does.** Check each sentence against it before merging, above all who is affected.

## Releasing

1. While changesets with a bump are pending, every push to `main` opens or updates the pull request `chore(release): vX.Y.Z`, which turns the pending changesets into the version and the changelog.
2. Its checks wait for a click on **Approve workflows to run**, because the workflow's own token opened it. Do this once the release should go out: each push to `main` updates the pull request and asks again.
3. Merging it builds the Docker image and then publishes the GitHub release. If a step fails, rerun the newest run of the workflow; the next push to `main` also picks the release up again.

If publishing fails because a workflow file changed on `main` after the release was merged, GitHub refuses that commit to the workflow's token. The image is already there, so create the release by hand, with the version's section of `CHANGELOG.md` as notes:

```sh
gh release create vX.Y.Z --target <release commit> --title vX.Y.Z --notes-file notes.md
```
