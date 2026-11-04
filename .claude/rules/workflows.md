---
paths:
  - ".github/workflows/**"
  - ".github/actions/**"
---

# GitHub Actions

- After changing a workflow or action, run `GH_TOKEN=$(gh auth token) uvx zizmor --persona=auditor .github/` and fix every finding. Suppress one only inline (`# zizmor: ignore[<audit>]`) with the reason next to it. zizmor runs locally, not in CI, to save Actions minutes.
- Pin every third-party action to a full commit SHA with the version as a comment. Call actions from this repo as `./.github/actions/<name>` with `# zizmor: ignore[self-repository]`: the `$/` syntax makes the runner unpack the repo archive, which fails on the dangling `.claude/skills/prisma-8` symlink.
- Set `permissions: {}` (or read-only) at the workflow level and grant write scopes on the job that needs them, each with a comment saying why.
- Check out with `persist-credentials: false`.
- Never put `${{ }}` expressions inside `run:`; pass them through `env:`.
