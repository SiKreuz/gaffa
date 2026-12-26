---
status: accepted
date: 2026-12-26
supersedes: ADR-0005
superseded-by:
paths: ["vite.config.ts", "package.json"]
---

# Lint with bun lint, no ESLint

## Context

ADR-0005 chose Oxlint as the only linter. Since 1.5, Bun has one too. It reads the `lint` block of `vite.config.ts`, checks types and the scripts in `.svelte` files, and honours our `oxlint-disable` comments.

Both linters ran with our config on about 6,000 third-party files and on copies of our own files with injected faults. They agreed on about 99 % of some 530,000 findings. Of what only Oxlint found, about 5,300 were missing blank lines in tests and about 900 something else; another enabled rule flags the same line for close to half of those. Bun alone reported about 800, over half of them from `unicorn/no-array-callback-reference`.

## Options

- **`bun lint`**: about 0.6 s for the repo, part of the runtime we already pin; lacks seven of the about 515 rules we enable.
- **Oxlint through `vp lint`**: about 1.9 s, every rule, stays installed with Vite+ either way.
- **ESLint next to either**: rules for Svelte markup, but a second linter, a second config and a slower `check`.

## Decision

We choose `bun lint`. The rules stay in the `lint` block of `vite.config.ts`. ESLint, an `eslint.config.js` or an ESLint step are never added. A rule that needs ESLint (for example Svelte template linting) is skipped, and the gap is mentioned instead.

## Consequences

- Good: linting is faster and needs nothing beyond Bun.
- Good: `--fix` leaves disable comments alone. Oxlint deleted needed ones when the generated types were missing.
- Neutral: `vitest/no-conditional-in-test` now also covers tests that use our own `test` fixture, which Oxlint skipped. Tests narrow with one `assert` per value instead of `??` and `&&`.
- Neutral: `vp lint` and a bare `vp check` still run Oxlint. Use `bun lint` or the `check` and `fix` tasks.
- Bad: Bun lacks six `vitest/padding-around-*` rules (blank lines in tests) and `typescript/no-unsafe-class-instance-assignment`. It skips them without a warning, since we enable them through categories, and fails when one is named in the config.
- Bad: Bun may have a rule without enabling it for its category. `unicorn/no-useless-error-capture-stack-trace` and `typescript/no-unsafe-enum-assignment` are such rules, so the config names them. After a Bun update, look in `bun lint --rules` for the seven missing ones and name those it has.
- Bad: some rules catch a little less than in Oxlint, for example `eslint/no-implicit-coercion` behind extra parentheses.
- Bad: a Bun update can change what lint reports, so it may need fixes in the same PR.
- Bad: no lint rules for Svelte markup, as before. `svelte-check`, the stories' axe checks and review cover it.
- Bad: `bun lint` has no language server.
