---
status: accepted
date: 2026-12-26
supersedes:
superseded-by:
paths: ["vite.config.ts", ".github/workflows/pull-request.yml"]
---

# Format with bun fmt

## Context

This replaces only the Oxfmt choice in ADR-0005; its lint decision stays binding. Since 1.5, Bun has a formatter. It reads the `fmt` block of `vite.config.ts` and formats Svelte, sorts imports and sorts Tailwind classes like Oxfmt does.

Both formatters ran on every file of the repo, on copies without indentation and with reversed imports, and on about 7,200 files from `node_modules`. Of our own files `FileUpload.svelte` came out differently (a line break) and, with reversed imports, `prisma.config.ts`; of the third-party files 45 did.

## Options

- **`bun fmt`**: about 0.3 s for the repo, part of the runtime we already pin.
- **Oxfmt through `vp fmt`**: about 1.4 s, stays installed with Vite+ either way.

## Decision

We choose `bun fmt`. The options stay in the `fmt` block of `vite.config.ts`.

## Consequences

- Good: formatting is faster and needs nothing beyond Bun.
- Neutral: `vp fmt` and a bare `vp check` still format with Oxfmt. Use `bun fmt` or the `check` and `fix` tasks.
- Bad: a Bun update can change the formatting, so it may need a reformat in the same PR.
- Bad: `bun fmt` has no language server. An editor that formats on save needs to run it as a command.
