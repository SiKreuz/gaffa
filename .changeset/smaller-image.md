---
"gaffa": patch
---

**Hosting:** the Docker image is much smaller

The container still migrates the database on every start, but no longer includes the `prisma` command.
