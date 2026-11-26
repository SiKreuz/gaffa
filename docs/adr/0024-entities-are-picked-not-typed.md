---
status: accepted
date: 2026-11-26
supersedes: ADR-0023
superseded-by:
paths:
  [
    "packages/ui/src/Combobox.svelte",
    "packages/ui/src/combobox.ts",
    "src/lib/components/EntityPicker.svelte",
    "src/lib/components/QuickCreateForm.svelte",
    "src/lib/quickCreate.ts",
    "src/lib/actions.ts",
    "src/lib/*/components/*Picker.svelte",
    "src/routes/venues/+page.server.ts",
    "src/routes/acts/+page.server.ts",
    "src/routes/tours/+page.server.ts",
  ]
---

# Venues, bands and tours are picked, never created from typed text

## Context

The new-gig form, the request dialog and the line-up took a free-text name with a `<datalist>` of suggestions. Saving looked the name up and created a venue or act when none matched (ADR-0023: "a new name creates the act"). A typo or a slightly different spelling left a stray record to clean up on `/venues` or `/acts`, and the hint saying "new band" was easy to miss. The Basics form used plain `<select>`s without search for the same entities.

## Options

- **Keep find-or-create**: quick to type, but strays keep appearing.
- **Picker, create with the outer form**: the form posts an id or a pending new entity; no orphans, but every schema and service handles two shapes, and two line-up rows could create the same band.
- **Picker, create at once**: a searchable picker whose last option creates the missing entry in a small form and saves it immediately; forms only ever post ids.

## Decision

We pick, and create only on purpose, at once. `Combobox` in `@gaffa/ui` (ADR-0007) is the searchable single picker; below `sm` it fills the screen. `EntityPicker` adds the create step and posts to a `quickCreate` action on `/venues`, `/acts` or `/tours`, which returns the new `{ id, name, city }`. Forms post `venueId`, `actId`, `headlinerId`, `tourId`; services check that the id exists and never create the entity. Everything else of ADR-0023 stands: every line-up row is an act with only its stage time and the shared-backline flag, deleting an act removes its rows, and an act may play twice on one gig.

## Consequences

- Good: no stray records from typos; one picker everywhere, with search, keyboard use and a phone layout.
- Good: schemas and services shrink to ids; the find-by-name helpers go.
- Bad: an entity created in the picker stays when the user then cancels the outer form. It was created explicitly, so that is acceptable.
- Bad: the picker needs JavaScript; without it the trigger does nothing.
