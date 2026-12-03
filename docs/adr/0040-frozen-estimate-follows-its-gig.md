---
status: accepted
date: 2026-12-03
supersedes:
superseded-by:
paths:
  [
    "src/lib/gig/server/frozenEstimate.service.ts",
    "src/lib/gig/server/estimateAction.ts",
    "src/lib/mcp/server/tool.ts",
    "src/routes/gigs/[id]/sections.server.ts",
    "src/routes/gigs/[id]/actions.server.ts",
    "src/routes/tours/[id]/+page.server.ts",
  ]
---

# A frozen estimate follows edits to its own gig

## Context

ADR-0032 freezes a played gig's estimate (`Gig.planned*`) so that later changes to fuel prices, cars or routes don't rewrite what was expected. A deal, travel or line-up filled in after the gig was played didn't reach the estimate either, unless someone with finance pressed "Planung neu berechnen". Nobody thinks of that button, so the Abrechnung compared the entries against a stale or empty plan. This replaces the refresh by editors in ADR-0032 and finance's "recalculating a frozen estimate" in ADR-0033; the rest of both stands.

## Options

- **Keep the button**: explicit, but in practice never pressed.
- **Refresh on every save of a frozen gig**: simple, but an unrelated edit (a checklist tick) would pull in today's fuel prices.
- **Refresh when the save changes the gig's own plan**: compare the plan before and after the save, both with today's settings, and stamp the new one only if it moved.
- **Freeze the settings instead of the figures**: compute the plan live from a stored copy of the fuel prices; cars and routes are global and would still drift, and every reader would change.

## Decision

A save that can change a gig's plan runs through `keepingEstimateCurrent()`: it works out the plan before and after with the current settings and, on a frozen gig whose books are not locked, stamps only the figures that moved. A travel cost that became unknown (a route cleared and not back yet) keeps the frozen one. This covers the gig page's basics, deal, travel, line-up, tech, hospitality, seats and answers, the MCP tools that change them (`plannedGig` on the tool), and the tour page's travel, which reaches every gig of the tour that inherits it (`keepingTourEstimatesCurrent()`). The button and `?/refreshEstimate` are gone. Settings, car and route changes on their own still leave a frozen estimate alone, and a settled gig or tour keeps its estimate.

## Consequences

- Good: a deal or fee entered after the gig shows up in the plan at once, with nothing to press.
- Good: unrelated edits and changed settings don't move a frozen plan.
- Bad: a figure that moves is worked out with today's fuel prices and car data, not those from when the gig was played; figures the save didn't move keep theirs.
- Bad: every save on those actions loads the gig twice more.
