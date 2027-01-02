---
name: review-changes
description: "Use when checking changes in Gaffa before they merge: a PR, a stack, a branch or uncommitted work, also when /code-review runs. Covers reading the change without disturbing other sessions, this repo's typical risks and the report format. Not for writing or fixing code."
---

# Reviewing changes

This skill adds Gaffa's own questions and report format to whatever runs the review. Where other review preferences are loaded too, the questions and the format here take precedence.

## Reading the change

- Review read-only. Other sessions work in the main checkout, so never switch its branch or stash there.
- For a PR, get its base and head with `gh pr view <n> --json baseRefName,headRefOid`, run `git fetch origin <base> pull/<n>/head`, and read the diff without the generated files, which can be most of it:

  ```sh
  git diff origin/<base>...<head sha> -- . ':!prisma/contract.json' ':!prisma/contract.d.ts' ':!prisma/migrations/snapshots' ':!bun.lock'
  ```

- Read surrounding code at the PR's head with `git show "<head sha>:<path>"`, not from whatever is checked out. If that isn't enough, give the PR its own worktree with `wt switch --create chore/review-<n> --base pr:<n> --no-cd`, and remove it afterwards.
- A stacked PR has the layer below as its base. Name problems that belong to a lower layer as such.
- For a local review, compare with the merge base of `origin/main` and include uncommitted and untracked files (`git status --short` lists them, `git diff` leaves untracked ones out). If some don't seem to belong to the branch, ask before starting.
- Of the generated files, read only `ops.json`, to confirm it does what `migration.ts` and `contract.prisma` say.
- Read the PR description and its issue first. A change that works but misses an acceptance criterion is a finding.
- CI already runs format, lint, types, knip, build and tests. Read its result with `gh pr checks <n>` instead of running them again, and report what is red or pending. It skips draft PRs, checks only the formatting when a PR touches nothing but docs, skills or Docker files, and builds and starts the image (amd64) only when a file in the `image` filter of `pull-request.yml` changes. Without a PR nothing has run.

## What to look for

Four questions apply to every change. For a small diff, work through them yourself. For a large one, or one that crosses domains, give each question to its own subagent in parallel, with the diff command, the head SHA and its section below. If the running review already splits the work, hand it the questions instead of starting more agents.

A finding needs a file, a line and a concrete case: this input or state leads to that wrong result. For a convention, the case is the rule it breaks. Without one, it isn't a finding.

### 1. Does it follow the repo's rules and decisions?

- Read the `.claude/rules/` files whose `paths` match a changed file and the domain rules in `CLAUDE.md`. Open them yourself: `git show` doesn't trigger their loading. Open a skill's `SKILL.md` where you need its detail. Cite the rule or ADR a finding breaks.
- Use the rules as they stand at the PR's head. If its base has gained a rule since, report a breach as "needs a rebase", not as a broken convention.
- Look up the area in `docs/adr/README.md`. A change that contradicts an ADR in force needs a superseding one in the same PR.
- A changed rule, route, tool or convention also changes its description in `CLAUDE.md`, the rules or the skills. A new or changed MCP tool updates `instructions.ts` and the `gaffa-import` skill.
- Don't report what `bun lint`, `bun fmt` or `svelte-check` would catch.

### 2. Is this the simplest shape?

- Search for an existing helper, primitive or domain function before accepting a new one, and name it in the finding.
- Rules belong in `<domain>.ts`, not in a component, a route or a second copy inside an MCP tool.
- Types come from a schema and ids are branded. Suggest a union for states that exclude each other in new pure logic, not for database columns.
- Flag code nobody asked for: options, abstractions and fallbacks without a caller.

### 3. What breaks after the deploy?

Assume the change runs on the band's real data, which is one SQLite file plus the uploads under `DATA_DIR`. The image applies migrations on start, so a bad migration keeps the app down, and the previous image may not run on the new schema.

- **Existing rows.** What do gigs, entries and settings from before this change look like to the new code? Check nullable columns, defaults, backfills, frozen estimates (`Gig.planned*`) and settled gigs.
- **Meaning of empty.** For each `null`, `undefined`, `""` or `false` the diff reads or returns, find everything that can write it, also outside the diff, and check that each reader means the same by it. Gaffa gives empty values meanings: `heldById` empty is the band account, `plannedSupport` null is no plan, and an empty fuel price on a gig falls back to the settings while an empty electricity price on a car means free.
- **Other readers.** One field often feeds the gig page, the crew view, the calendar and iCal feed, Discord posts, the year CSV, tasks and badges, and the MCP tools. Follow it to each one it reaches. When the diff adds a case to a function or wraps it, check every caller of both the old and the new one.
- **Text that is no longer true.** Reread the labels, hints, messages and MCP tool descriptions around the change, also those it doesn't touch. Do they still hold in the new state?
- **Other writers.** A rule enforced in the form must also hold for `/mcp`, quick-create and the daily schedule (`src/lib/server/schedule.ts`), unless an ADR says otherwise.
- **Converted values.** Run each parser, rounding, truncation, escape and sort over ordinary data: umlauts and emoji in names, `1.234,50`, an empty list, a time after midnight, a gig on a clock change, a tour across New Year.
- **Deleted and concurrent rows.** Soft-deleted rows are hidden from reads. `deleteFirst()` removes a single row, so several need `deleteAll()`. Writes go through `transaction()`, and a check that guards a write belongs in the same transaction.
- **Outside the code.** Check for new environment variables, `DATA_DIR` folders that backups must include, manual deploy steps, and browser APIs newer than the supported floor. The PR description and a `major` changeset must name any step the person deploying has to take, and every changeset must match what the diff does (`.changeset/README.md`).

### 4. Who can see or do this now?

- **Access.** Unless its path or name says otherwise, `requiredAction` asks `edit` for a form action (`manageUsers` on `/settings`) and `band` for a page, and anything directly under `/calendar/` is public. Is that right here, does it agree with what the UI hides, and is the entry in `permissions.routes.test.ts` the intended access rather than a copy of what the test printed?
- **Ownership.** Where any member may post (own answers, seats, sleeping spots, entries, invoices), the service must check whose record it is. An id from the form proves nothing.
- **Crew.** They see the gigs they mix and open offers, upcoming gigs nobody mixes yet. An offer reaches them only as the reduced `CrewOfferDetail` DTO (title, date, venue, times, status, own answer, expected pay as one amount). The gate lets through only the page, and `?/crewAnswer` for every crew account, where the service decides (ADR-0056). On the gigs they mix they read the deal, planned and actual and, once it is over, the profit and the band cut, but never others' entries, receipts, shares or invoices, contract files, a car's consumption or rates, or the tour's other gigs (ADR-0055). `crewGigSchema` takes over whole sections, so a new field inside one reaches crew unless it is left out there, and `daySheetGigSchema` must stay free of notes and money.
- **Claude's access.** A tool declares the permission action of its form and parses through the domain's input schema (`create_gig` is looser on purpose, ADR-0044). `update_*` changes only the fields it gets; `delete_*` removes one record and is marked destructive.
- **Public paths.** Nothing new may answer without a session by accident. Look at `isPublicPath()`, the iCal feed, the OAuth endpoints and the upload links.
- **Files and output.** Look at path segments from user input, content types and CSP on downloads, `{@html}`, formula escaping in CSVs, redirect targets, and tokens or personal data in logs and errors.

### Extra questions, when the diff calls for them

| The diff touches             | Also check                                                                                                                                                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Money, shares, estimates     | Ledger sums and shares in integer cents (estimates round euros, which is fine), the parts add up to the whole, no plan counted as actual, and gig, tour and year views agree                                                                           |
| `prisma/`                    | No column dropped where a rename was meant, a default or backfill that is right for old rows on every new required column, no migration that only moves data (`db migrate` skips it), merged migrations untouched. `recreateTable` is normal on SQLite |
| Components                   | Keyboard and screen reader use, a narrow phone, dark mode, long German words, state after a failed save, and both languages                                                                                                                            |
| Tests                        | The test would fail without the change, expected values aren't computed by the code under test, and the unhappy paths are covered                                                                                                                      |
| Queries and `load` functions | No query per row and no waiting on an outside service without a limit                                                                                                                                                                                  |
| Dependencies                 | The `dependency-updates` skill. For a new package: is it needed, maintained, compatible with AGPL-3.0, pinned exactly, and does its choice need an ADR                                                                                                 |
| `.github/`, `Dockerfile`     | The rules in `.claude/rules/workflows.md`, and the Actions minutes a new job costs                                                                                                                                                                     |

## Before reporting

- Try to refute each finding: read the caller, the schema or the existing test that would make it harmless. Drop what doesn't survive, and say so where you are still unsure.
- Merge duplicates from different questions into one finding.
- Open every cited line again at the reviewed commit. Line numbers taken from a diff or a search are often off.
- Keep apart what this change introduces and what was already there.

## The report

Start with one or two sentences: whether it can be merged, and the main reason. Then these sections, leaving out empty ones:

- **Blockers** (`B1`, `B2`, …): loses or leaks data, miscounts money, breaks a page or the deploy, or goes against an ADR in force.
- **Should fix** (`S1`, …): a real problem with a smaller reach, or a broken convention.
- **Nits** (`N1`, …): optional, one line each.
- **Already there** (`A1`, …): found on the way, not caused by this change.
- **Not checked** (`C1`, …): paths you didn't follow and anything CI didn't cover, so the user can decide whether it matters.

Put the worst finding first in each section and keep findings in the same file together where that allows it. Each one gives its ref, `file:line`, what goes wrong and in which case, then the fix:

```markdown
- **S1** `src/lib/<domain>/<domain>.ts:88`: a gig without a fuel price counts its travel as 0 €, because `null` is read as "free" instead of "use the settings". Fall back to the settings price first.
```

Refs let the user answer "fix B1 and S2, skip the nits", so they stay fixed for the conversation. A follow-up review starts with what became of the earlier findings (`S1: fixed in <sha>`, `N2: dropped`) and continues the numbering.

Report only. Change code, commit or comment on the PR only when the user asks, and then load the skills for the files you touch.
