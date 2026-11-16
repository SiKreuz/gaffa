---
status: accepted
date: 2026-11-16
supersedes:
superseded-by:
paths:
  [
    "package.json",
    "packages/ui/package.json",
    "src/lib/server/context.ts",
    "prisma.config.ts",
    "src/lib/ical/**",
  ]
---

# Product name Gaffa

## Context

"GigOrga" was a working title: generic and half German. The repo is going public (#163), so the app needs a real name. It stays a self-hosted tool for one band; nobody hosts it for other bands. Since ADR-0013 the band's name, logo and color are settings, so the product name has to be independent of the band's.

## Options

- **GigOrga**: no work, but generic and hard to say in English.
- **Gigbag**: already used by three musician apps.
- **Roadcase, Daysheet**: existing tour-management apps.
- **Gaffer**: crowded in software.
- **Gaffa**: gaffa tape holds every show together; short, the same in German and English.

## Decision

We choose **Gaffa**, with the tagline "hält jeden Gig zusammen" / "holds every gig together" (#257). Name check (Nov 2026): no live "Gaffa" trademark for software was found. The Danish music magazine GAFFA and the browser-automation API gaffa.dev use the name, both outside band tools. Since the app is never offered as a service, that risk counts as low.

The rename covers visible text, the workspace package (`@gaffa/ui`), the repo, the Docker volume and the database file (`gaffa.db`), and the iCal `PRODID` and UIDs (`@gaffa`). The database is not renamed in code: migrations run before the app starts, so the one existing install is moved once by hand. Earlier ADRs keep the old name (ADR-0001).

## Consequences

- Good: one name everywhere, separate from the band's; the mark (a roll of tape as an eighth note) replaces a generic icon.
- Bad: the existing install needs a one-time volume and file rename, and subscribed calendars swap every event's UID on their next refresh. A one-off `.ics` import gets duplicates when imported again.
- Bad: the name is shared with a music magazine, so search results are crowded.
