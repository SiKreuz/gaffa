---
status: accepted
date: 2026-11-15
supersedes:
superseded-by:
paths: ["src/lib/attachment/**", "src/routes/**/files/**", "vite.config.ts"]
---

# Uploaded files on disk under `DATA_DIR`, one upload per request

## Context

Gigs get attachments (contracts, riders, stage plots, invoices; #17), later venues and band-wide documents too (#226, #227). Files reach up to 25 MB. The database is a single SQLite file under `DATA_DIR` (ADR-0004), mutations are form actions, and `+server.ts` was reserved for the health check, the OIDC callback and the iCal feed.

## Options

- **Blobs in SQLite**: one file to back up, but a 25 MB row bloats the DB, the WAL and every backup.
- **Object storage (S3 and alike)**: another service to run and pay for, for a band's handful of files.
- **Files on disk under `DATA_DIR`, metadata in SQLite**: no new service; backup covers a folder as well.
- **Upload all chosen files in one request** vs. **one request per file**: one request needs a body limit of N × 25 MB and loses the batch on one failure.

## Decision

Files live on disk under `DATA_DIR/attachments/<gigId>/<attachmentId>` (a venue's under `attachments/venues/<venueId>/`, band documents under `band-documents/<fileId>`, where only the current version is kept), and a row in SQLite holds its owner (exactly one gig or venue), name, kind, MIME type, size and uploader. Only `attachmentStore.ts` touches the disk, and every path segment is an id, never user input. A file is written before its row inside `transaction()` and removed when the insert fails; a delete removes the row, then the file.

The client posts one file per request to a form action, so the server body limit stays at 26 MB (`serverOptions.maxRequestBodySize`, overridable with `BODY_SIZE_LIMIT`) and SvelteKit never buffers more than one file.

Downloads are GET-only `+server.ts` routes behind the session (`/gigs/[id]/files/[fileId]`, `/venues/[id]/files/[fileId]`, `/settings/band-documents/[id]`). They serve the stored MIME type from an allow-list, `inline` only for PDF and raster images, with `X-Content-Type-Options: nosniff`.

## Consequences

- Good: no new service; the DB stays small; the upload limit and memory use are bounded per file.
- Good: one failing file doesn't sink the others, and each gets its own error.
- Bad: a backup must copy `attachments/` as well as the database, and the two can drift (a missing file answers 404).
- Bad: `+server.ts` gains a fourth kind of use, so the "form actions only" rule has an exception.
