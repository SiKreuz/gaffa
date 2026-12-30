---
status: accepted
date: 2026-12-30
supersedes:
superseded-by:
paths: ["Dockerfile", "package.json", "packages/ui/package.json", "scripts/migrate.ts"]
---

# The image migrates on start without the Prisma CLI

## Context

The container ran `prisma db migrate` before starting the server. For that one command the image carried the whole Prisma CLI, which brings Postgres, Vite and cloud tooling with it: about 540 of the 765 MB in the production `node_modules`. The `@prisma/orm-*` packages the server needs anyway already contain the code that applies migrations, and the unit tests use it.

## Options

- **A script on the control client of `@prisma/orm-sqlite`**: no extra package, the same code the CLI calls.
- **Keep the CLI in the image**: nothing to maintain, but by far the largest part of the image.
- **Migrate inside the server at startup**: no second process, but the server would load the migration code for good.

## Decision

We choose the script `scripts/migrate.ts`. The image runs it before the server and starts the server only if it succeeds. The unit tests migrate their databases through the same function.

`dependencies` holds only what the built server or that script loads, plus the peers those packages require. What Vite bundles into the build, and the Prisma CLI, are `devDependencies`.

## Consequences

- Good: the production `node_modules` shrinks from 765 to 123 MB.
- Good: every unit test run exercises the migration path of the image.
- Bad: no `prisma` command in the container. A release that needs `db sign` has to ship it as a script.
- Bad: `bun audit --prod` no longer sees the packages Vite bundles into the build. Dependabot still reports on the ones `package.json` names.
