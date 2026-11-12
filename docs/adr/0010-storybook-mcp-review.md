---
status: accepted
date: 2026-11-12
supersedes:
superseded-by:
paths: [".storybook/main.ts", ".mcp.json"]
---

# Review UI changes through Storybook's MCP review page

## Context

UI changes are checked by hand in the running app (ADR-0006), which needs a login and seeded data and shows one page at a time. Every component already has stories for its states. Storybook 10.6 ships a review page: an agent publishes a curated set of stories for a change, grouped from the changed component out to the pages that use it, and the user spot-checks them in one place.

## Options

- **`@storybook/addon-mcp` with `features.experimentalReview`**: local MCP server in the running Storybook; the agent picks stories from change detection and the import graph and publishes a review.
- **Chromatic UI Review**: hosted visual review with snapshots and diffs; paid beyond the free tier and adds a CI job (CI minutes are tight).
- **Story links in the PR or chat**: no setup, but the agent guesses which stories matter and the user opens them one by one.

## Decision

We use `@storybook/addon-mcp` with `features.experimentalReview: true`, registered in `.mcp.json` as `storybook` (`http://localhost:6006/mcp`). After a visual change the agent publishes a review of the affected stories.

## Consequences

- Good: no login, server or database needed; every state from the stories, both locales and themes, in one page.
- Good: the agent also gets story tests and change detection over MCP.
- Bad: the flag is experimental and may change between Storybook releases; the addon must track the Storybook version.
- Bad: the tools only work while `bunx vp run storybook` runs on port 6006, and the review is local, not shareable.
