---
status: superseded
date: 2026-10-24
supersedes:
superseded-by: ADR-0050
paths: ["vite.config.ts", "package.json"]
---

# Lint with Oxlint only, no ESLint

## Context

Recorded retroactively. The toolchain is Vite+ (`vp`), which bundles Oxlint (type-aware) and Oxfmt. Some rules, especially for Svelte template markup, only exist as ESLint plugins (`eslint-plugin-svelte`). An attempt to add ESLint next to Oxlint for those rules was rejected.

## Options

- **Oxlint only**, including its built-in plugins and `jsPlugins`.
- **Oxlint plus ESLint** for the rules Oxlint lacks: a second linter, a second config and a slower `check`.

## Decision

Linting uses only Oxlint and its plugins and `jsPlugins`; formatting uses Oxfmt. ESLint, an `eslint.config.js` or an ESLint step are never added. A rule that needs ESLint (for example Svelte template linting, which `jsPlugins` cannot do because custom parsers are not supported) is skipped, and the gap is mentioned instead.

## Consequences

- Good: one fast linter, configured in one place, run by `vp check`.
- Bad: no lint rules for Svelte markup. Conventions there are covered by `svelte-check`, the stories' axe checks and review.
