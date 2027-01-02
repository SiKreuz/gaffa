---
name: gaffa-import
description: Enter many past or planned gigs, venues, bands, festivals, tours, contacts, who played, money, songs, setlists, timetables, tech, travel and accommodation into Gaffa through its MCP tools, from notes, spreadsheets, calendars or emails. Use when the user wants to import, back-fill or bulk-enter band data into Gaffa.
---

# Entering data into Gaffa

Gaffa is the band's gig planner. Its MCP server (`gaffa`) acts as the person who connected it, with their roles. It reads, creates, changes and deletes. If a tool is missing, the person lacks the role for it (booking for gigs, venues and bands; finance for others' money).

## Before you start

1. Call `whoami` and `list_members`. Keep the ids at hand: it lists the band members and the crew (`crew: true`, sound engineers without a Gaffa account included).
2. Read the whole source (spreadsheet, notes, calendar export) and sketch what it holds: how many gigs, which years, which venues, bands, festivals and tours, whether fees or costs are in it.
3. Tell the user the plan in a few lines and ask about anything ambiguous before writing: unclear dates, a venue name that could be two places, whether a row is a gig or a rehearsal.

## Order of work

Create what gigs point to first, then the gigs, then what hangs off them.

1. **Venues.** `find_venues` by name. If nothing fits, `search_address` with name and city ("Roxy Ulm") and create the venue from one result: pass its street as `address` and `postalCode`, `city`, `lat`, `lon` unchanged. Never type an address yourself. If the search finds nothing, create the venue with name and city only.
2. **Bands** we supported or that supported us: `find_acts`, else `create_act`. Names are unique.
3. **Festivals**: one entry per festival and year (`find_festivals`, else `create_festival` with first and last day; its site is a venue).
4. **Tours**: `find_tours`, else `create_tour`.
5. **Gigs**: check `find_gigs` for the date first (it lists at most 50, newest first; narrow the dates when `truncated` is true). Then `create_gig` with `date`, `venueId` (or a `title`), `type`, and `tourId`, `headlinerId` (type `support`) or `festivalId` (type `festival`). Past gigs that happened are `confirmed`. Without a venue or title, a support gig is named after its headliner and a festival gig after the festival. Unknown ids are refused, never dropped. Add `deal` (the agreed plan: fee, door deal, ticket prices) and `lineup` in the same call when known.
6. **Who played**: `set_answer` with `answer: "yes"` for every member who played, `"no"` for those who didn't. Crew never answer here: they say in the app whether they can do an open offer, which changes no share and is cleared when the gig gets another date. This decides shares when the gig is settled in Gaffa.
7. **Money that actually flowed**: `add_ledger_entry` per income or expense (`target`: `{scope: "gig", gigId}`, `{scope: "tour", tourId}` or `{scope: "band"}`). `heldById` empty means the band account; a member or crew person on an expense means they paid it themselves (an engineer's receipts are booked this way), on an income that they hold the cash. A band-account expense that is not paid yet (an invoice still to transfer) takes `payLater: true`, so it waits for the treasurer to tick it paid; leave it out for anything paid on the spot. The deal is the plan; only ledger entries count as actuals. Entries show the treasurer's checks `filedAt` (Abgelegt), `bookedAt` (In EÜR) and `settledAt` (Ausgeglichen), ticked in the app: once one is set, `update_ledger_entry`, `delete_ledger_entry` and `upload_receipt` refuse a member's entry; finance can still change it until Ausgeglichen is set. When finance changes amount, date, category or direction of a booked entry, the answer has `bookedCleared: true`; tell the user "In EÜR" was removed and needs booking again.
8. **Contacts**: `find_contacts`, else `create_contact` with its `owner` (venue, band or festival) and `roles` (booker, onSite, tech); `assign_contact` adds another owner.
9. **Songs and setlists**: `find_songs`, else `create_song` with `title` and `duration` as `m:ss`. `set_setlist` replaces a gig's whole setlist: items in playing order, each `{songId}` or `{transition: "…"}` for a note between songs (talk, tuning). Read it back with `get_setlist`; change one song with `update_song`.
10. **Tech and GEMA**: `set_gig_tech` with `soundEngineerIds` (the crew ids from `list_members` of everyone who mixed; the list replaces who was there before) or `houseEngineer: true` when the venue's engineer mixed, and `riderSent`, `techNotes` or the `backline` when known. `set_gema_reported` once the setlist went to GEMA.
11. **Timetable, travel and accommodation**, only from data the user gives you: `set_timetable` replaces the timetable (`kind`, `start`, optional `end`, `label`, `fixed`); Gaffa sorts it by start time. `set_gig_travel` picks the cars (`carIds` from `list_cars`), fuel prices and tolls; distances are routed by Gaffa. A tour gig uses the tour's cars unless you pass `ownTravel: true`. Its `seats` place people in cars; Gaffa has no driver field, so a fuel receipt like "Sprit Auto Hecke" means seating the person who drove in that car. `set_accommodation` sets `notNeeded` (a home-town gig) or replaces the sleeping `spots`, with addresses from `search_address` and `guestIds` from `list_members`.
12. **Check each gig**: `get_gig` shows every section and, for booking, the checklist with what is still open. `toggle_checklist_item` ticks manual items and the linked ones (invoice, paid, rentPaid, gema); a derived item (deal, times, tech, setlist, travel, accommodation, house contact) is done by filling its `section`. `delete_checklist_item` removes a task that doesn't apply to this gig; ask first.

## Rules of thumb

- Work in batches of about ten gigs. After each batch, list what you created with ids and what you skipped and why.
- Never create a duplicate to get past a refusal. Read the error: it says what to fix ("use find_acts", "pick it again with search_address").
- `update_*` tools change only the fields you pass; use them to fix mistakes.
- A festival request (status `requested`, made in the app) may leave its day open: `update_gig` with `dayOpen: true` spans every festival day again, `dayOpen: false` or a new `date` fixes it to one day.
- `delete_*` tools (venue, act, contact, festival, tour, gig, ledger entry, song, checklist item) are permanent. Use them only for what the user asked to remove, such as a duplicate you created: name the record with its date, amount or title and wait for a yes, one at a time. A gig or tour with ledger entries is refused; ask before deleting its entries. Deleting a song also takes it off every setlist.
- Files: `upload_receipt` (on a ledger entry), `upload_gig_file` (contract, rider, …) and `upload_band_document` each return an `uploadUrl`. Send the file there once within 15 minutes with `curl -sS --fail-with-body -T <file> <uploadUrl>`; the answer says what was saved. Without a shell that reaches Gaffa, leave the file to the user.
- Settling ("Abrechnen"), the treasurer's checks, members' invoices for their shares and status changes such as cancelled happen in the Gaffa app; tell the user which ones are left for them.
- Dates are `YYYY-MM-DD`, times `HH:MM`, money in euros as numbers with at most two decimals.
