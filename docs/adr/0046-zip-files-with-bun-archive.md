---
status: accepted
date: 2026-12-26
supersedes:
superseded-by:
paths: ["src/lib/finance/server/receiptZip.service.ts"]
---

# Build ZIP files with Bun.Archive

## Context

ADR-0041 builds the receipt ZIP with `fflate`, because Bun could not write ZIP files. Since 1.5 it can: `Bun.Archive` writes and reads them, stores entries without compressing them and takes each entry's date from its `File`. That is all the receipt ZIP needs.

## Options

- **`Bun.Archive`**: built into the runtime, one dependency less.
- **Keep `fflate`**: works, but it is a package to update and audit for something Bun does itself.

## Decision

We choose `Bun.Archive` with `format: "zip"` and `compress: "store"`. The rest of ADR-0041 stays as it was, including what the ZIP holds and that downloading ticks nothing.

## Consequences

- Good: `fflate` is no longer a dependency of ours, and the code that copied its output into its own buffer is gone.
- Bad: the receipt ZIP needs Bun 1.5 or newer. The image and `packageManager` pin it.
