---
name: adr
description: "Use when choosing between technical options (a dependency, tool, pattern or data model), when about to change or go against a rule in CLAUDE.md, .claude/rules or a skill, when the user asks why something is done a certain way, or when writing or superseding an Architecture Decision Record in docs/adr/."
paths:
  - "docs/adr/**"
---

# Architecture Decision Records

An ADR records one significant decision and the reasoning behind it: the context, the options considered, the choice and its consequences. Rules (CLAUDE.md, `.claude/rules/`, skills) say **what** to do; the ADR says **why**. A rule that comes from an ADR ends with its id, for example `(ADR-0003)`.

## Consulting decisions

Read `docs/adr/README.md` (the index) before you:

- pick or swap a dependency, tool, pattern or data model;
- change, weaken or work around a rule;
- answer "why do we …?".

Open every ADR whose title or `paths` matches the area. An ADR on `main` is binding unless its frontmatter names a `superseded-by` or says `deprecated: true`. To go against it, stop and propose a superseding ADR to the user. Never override an ADR silently, and never edit the decision of an ADR on `main`.

## Is it worth an ADR?

Write one when at least one applies:

- It is hard or expensive to reverse.
- It affects several domains or the whole stack.
- It picks or rejects a dependency, tool or service.
- Someone would plausibly question it later ("why don't we just …?").

Otherwise it is a plain rule in the right file, or nothing at all.

## Writing one

1. Copy `docs/adr/0000-template.md` to `docs/adr/NNNN-kebab-title.md`, where `NNNN` is the next free number. Numbers are never reused or renumbered.
2. Fill in the frontmatter. `paths` lists the globs of the code the decision governs.
3. Keep it short (roughly 20 to 40 lines). Write `Options` as one line each, and put the bad consequences next to the good ones.
4. There is no status to set: the PR is the proposal, and merging it is the agreement. Until it is on `main`, edit it freely.
5. Add a row to the index in `docs/adr/README.md`, with an empty status.
6. Put the resulting short "must" into CLAUDE.md, a rule or a skill, ending with `(ADR-NNNN)`.

A decision recorded after the fact keeps the original date and says "Recorded retroactively." at the top of `Context`.

## Superseding one

1. Write the new ADR, with `supersedes: ADR-NNNN` in its frontmatter.
2. In the old ADR, change only the frontmatter: `superseded-by: ADR-MMMM`. Leave its text as it was.
3. Add the new row to the index and set the old one's status to `superseded by MMMM`.
4. Point the rule text at the new ADR and adjust it.

A decision that no longer applies and has no replacement, for example because the feature is gone, gets `deprecated: true` in its frontmatter and `deprecated` as its status in the index.
