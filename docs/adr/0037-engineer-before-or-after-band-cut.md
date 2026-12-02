---
status: accepted
date: 2026-12-02
supersedes:
superseded-by:
paths:
  [
    "src/lib/finance/split.ts",
    "src/lib/finance/server/settle.service.ts",
    "src/lib/finance/components/SettleDialog.svelte",
    "src/lib/settings/settings.schema.ts",
    "prisma/contract.prisma",
  ]
---

# The sound engineer is paid before or after the band cut

## Context

ADR-0032 takes the band cut (`Settings.bandCutPercent`) off the profit first and shares the rest, so the sound engineer's unit, minimum and fixed share (ADR-0036) all come out of what is left after the cut. The engineer is not a band member, and some gigs are agreed so that the band cut applies only to the band's part.

## Options

- **A default in the settings plus a switch in the settle dialog**: the band picks its usual way and changes it for one settlement.
- **Only a setting**: changing it for one gig would change every open preview.
- **A field per gig or tour**: stored ahead of settling, but more UI and state than was asked.

## Decision

`Settings.engineerBeforeCut` (default off, today's order) sets the default. "Abrechnen" shows a switch, preset from it, whenever an engineer is ticked as played; the posted value decides, and a settle without one falls back to the setting. Engineer first means: the engineer's amount is worked out on the whole profit (one unit out of all units, at least the minimum per gig mixed, or exactly the fixed share), the band cut is then taken from what remains, and the members share the rest. Leftover cents, shortfall and "keep in the band" work as before. The chosen order is not stored: the shares and `bandCut` already record the outcome. The live preview uses the default and says when the cut comes after the engineer.

## Consequences

- Good: both ways of dealing with an engineer can be settled without fixing their share by hand.
- Good: with the default off, every split stays as it was.
- Bad: the preview before settling may differ from the result when the order is switched in the dialog; the dialog's summary shows the result.
