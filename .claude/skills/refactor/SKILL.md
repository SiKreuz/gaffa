---
name: refactor
description: "Use when asked to clean up, restructure or refactor code without changing behaviour: moving code into domain folders, extracting logic out of components, removing duplication, hardening types."
---

# Refactor

Improve structure without changing behaviour.

## Golden rules

1. **Behaviour is preserved.** Change how, not what. If a test has to change its expectation, it isn't a refactor.
2. **Small steps, green after each.** Without tests you are editing, not refactoring, so add the missing test first.
3. **Checkpoint each green state** with a commit, or a `gh stack add` layer when stacked.
4. **One thing at a time.** Never mix a refactor with a feature or a bug fix. Note a bug you find and fix it in its own commit.
5. **Decisions hold.** A refactor never goes against an accepted ADR in `docs/adr/`. If the structure an ADR prescribes is the problem, propose a superseding ADR first (the `adr` skill).
6. **Move with `git mv`**, then edit in a separate step, so the review shows renames.

## Smells → fixes

| Smell                                               | Fix                                               |
| --------------------------------------------------- | ------------------------------------------------- |
| Logic in a `.svelte` file or route                  | A pure function in `<domain>.ts` plus a unit test |
| The same rule in several places                     | One function in the domain that owns it           |
| A hand-written type duplicating a schema            | `z.output<typeof schema>`                         |
| A row type or `ReturnType<…>` in a component        | A DTO schema, plus a mapper in `server/`          |
| `=== 1` on a flag in UI code                        | Map to a boolean in the mapper                    |
| `as` on external input                              | Parse with Zod                                    |
| A long function (> 20 statements)                   | Named steps                                       |
| More than 4 parameters                              | A parameter object                                |
| An inline `localeCompare` / delete+create list loop | `byName`, `positioned()`                          |
| Dead code, unused exports                           | Delete; `bunx vp run knip` finds them             |
| A comment restating the code                        | Delete it, or rename the thing it explains        |

## Process

1. Start from green: `bunx vp run test` and `bunx vp run check`.
2. Take one step, then run the narrow tests (`bun --bun vp test run --project unit <file>` or the story file) and the type check.
3. Commit when green, and repeat.
4. Finish with the full `test` and `check`, and update the skills or CLAUDE.md if a convention moved.
