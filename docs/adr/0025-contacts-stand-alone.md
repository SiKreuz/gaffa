---
status: accepted
date: 2026-11-27
supersedes:
superseded-by:
paths:
  [
    "prisma/contract.prisma",
    "src/lib/contact/**",
    "src/lib/gig/server/gigContact.service.ts",
    "src/routes/contacts/**",
  ]
---

# Contacts stand alone and are assigned to owners

## Context

This replaces the contact-ownership part of ADR-0022, which ADR-0023 carried forward unchanged. Since ADR-0022 a contact belongs to exactly one venue or one band (`Contact.venueId` or `Contact.actId`), and ADR-0023 kept that. The same person often books for a venue and a festival, or manages a band and runs a club; they had to be entered twice, and deleting a venue deleted its people. Festivals are about to become a third owner (one entry per year), so every year would have duplicated its contacts again.

## Options

- **Keep one owner, add a third column per new owner**: no migration of the model, but duplicates stay and each owner kind adds another nullable column.
- **Standalone contacts with one join table per owner kind** (`venue_contacts`, `act_contacts`, …): real foreign keys and cascades on both sides; each new owner adds a table.
- **Standalone contacts with one polymorphic link table** (`owner_kind`, `owner_id`): one table, but no foreign keys, so deletes need manual cleanup.

## Decision

A `Contact` is its own entry. It is assigned to any number of venues and bands through `VenueContact` and `ActContact` (composite id, cascade on both sides); further owners get their own join table. Deleting an owner removes only its assignments; the contact stays. The DTO lists the assignments as `owners: { kind, id }[]`, and `belongsTo(contact, owner)` answers whether one owner has it. Services assign and unassign idempotently and refuse unknown contacts or owners. A gig's selectable contacts are still those of its venue and headliner, each listed once; changing the venue or headliner unlinks only contacts no remaining owner of the gig has; a contact that stays on a gig after its owner dropped it can still have its gig roles edited, and contacts joining a gig without a booker bring at most one booker. The migration turned each former owner into the first assignment.

## Consequences

- Good: one person, one entry, whichever venues, bands and festivals they work for.
- Good: an owner page assigns existing contacts instead of retyping them.
- Bad: reading a contact's owners needs a join; every new owner kind needs a table and a branch in the contact service.
- Bad: contacts whose last owner is gone remain and need their own list to be found.
