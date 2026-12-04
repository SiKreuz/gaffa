---
status: accepted
date: 2026-12-04
supersedes:
superseded-by:
paths:
  [
    "src/lib/gig/newGig.ts",
    "src/lib/gig/newGig.schema.ts",
    "src/lib/gig/server/gigCreation.service.ts",
    "src/lib/gig/server/festivalGigCreation.service.ts",
    "src/lib/gig/server/gigInsert.service.ts",
    "src/lib/gig/components/NewGig*.svelte",
    "src/routes/gigs/new/**",
  ]
---

# One flow creates every new gig

## Context

Two forms created gigs. `/gigs/new` took a date, an optional venue, a name and a stage, and made gigs without a type, headliner or festival, and requests without a counterpart, contact or follow-up choice. Booking's "Neue Anfrage" dialog made only requests, with all of that. Each had its own schema and service, and their rules drifted apart.

## Options

- **Keep both and align them**: two forms and two schemas to keep in step.
- **Grow `/gigs/new`'s schema**: still no counterpart, so the type and contacts stay unknown at creation.
- **One schema and one service for every stage, shown on one page**: the request rules carry over to offers and fixed gigs, and the page shows only what a stage allows.

## Decision

We create every new gig through `newGigInputSchema` and `createGigs()` on the page `/gigs/new`, because one set of rules can't drift and every gig then starts with a counterpart and a type. Booking's "Neue Anfrage" opens the page with `?stage=requested`; the dialog is gone. The form names a stage (`requested`, `pending`, `confirmed`) and a counterpart (venue, band or festival); the schema derives the type (club, support or festival), headliner and festival and drops what the stage doesn't offer:

- A request takes 1–20 dates from today and a follow-up; a festival request leaves the day open (ADR-0026). No tour, no answer-by date.
- An offer takes 1–20 dates or festival days from today, each its own gig, an optional answer-by date from today to the earliest date, and an optional tour.
- A fixed gig takes exactly one date or festival day, also in the past, and an optional tour; a past one posts nothing to Discord.
- A venue gig always names a picked venue and starts as a club gig: headliner and private change nothing but the label, so they are set later in the basics if wanted. A contact must belong to the counterpart; an unknown or settled tour is refused; deal terms keep only what the deal type uses (`usedTerms()`).

## Consequences

- Good: gigs made from the gig list always have a counterpart and a type, and offers get the contact, deal and several dates that only requests had.
- Good: a played gig can be recorded for the books without a Discord post.
- Bad: requests and offers refuse a past date, which `/gigs/new` accepted for offers before.
- Bad: the MCP `create_gig` keeps its own looser input (`importGigInputSchema`, a title is enough) for importing old gigs, so it doesn't follow these rules yet.
