---
status: accepted
date: 2026-11-02
supersedes:
superseded-by:
paths: ["CLAUDE.md", ".claude/**", "docs/adr/**"]
---

# Record architecture decisions

## Context

CLAUDE.md, `.claude/rules/` and the skills say what to do, but not why or what was rejected. The reasoning lives in commit messages, PR threads and personal notes, which neither contributors nor Claude see when they work. As a result, settled questions get reopened, and nobody can tell whether a rule still holds when circumstances change.

## Options

- **No records**: keep the reasoning in git and PRs. It is hard to find and not loaded when needed.
- **Longer rules and skills**: mixes the why into instructions that load on every edit and should stay short.
- **ADRs in the repo (MADR-lite)**: one short markdown file per decision, linked from the rules.
- **A community ADR plugin** (for example `zircote/adr`): a full lifecycle tool, more than this project needs, and it does not connect to our rules.

## Decision

We record significant decisions as ADRs in `docs/adr/`, using a trimmed MADR template with an index in `docs/adr/README.md`. Rules stay short and cite their ADR as `(ADR-NNNN)`. An accepted ADR is never edited; a new ADR supersedes it. The `adr` skill describes when to consult, write and supersede them.

## Consequences

- Good: the why sits one click away from each rule, and reversing a decision becomes an explicit, reviewable step.
- Good: Claude checks existing decisions before choosing a tool or pattern, instead of reopening them.
- Bad: one more file per significant decision, and the index has to be kept up to date by hand.
