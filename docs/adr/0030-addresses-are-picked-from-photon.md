---
status: superseded
date: 2026-11-28
supersedes:
superseded-by: ADR-0043
paths:
  [
    "src/lib/address/**",
    "src/routes/addresses/+server.ts",
    "packages/ui/src/Combobox.svelte",
    "src/lib/venue/components/VenueFields.svelte",
    "src/lib/venue/components/VenuePicker.svelte",
    "src/lib/hospitality/components/AccommodationForm.svelte",
    "src/lib/settings/components/HomeAddressField.svelte",
  ]
---

# Addresses are picked from Photon suggestions, never typed

## Context

Venue addresses, the home address and sleeping spot addresses were free text. Typos and half addresses only surfaced later as `venueAddressNotFound` or `homeNotFound` on a route, or as a map link that finds nothing. Nominatim, which the router uses to geocode, forbids search-as-you-type on its public instance.

## Options

- **Free text, geocode on save**: no new service, but a wrong address still slips through and Nominatim answers only one guess.
- **Nominatim, debounced suggestions**: one service, but against the public instance's usage policy.
- **Photon suggestions, pick only**: Photon (OSM data, by komoot) is built for type-ahead, finds places by name ("Roxy Ulm") and is self-hostable.

## Decision

We choose Photon. Every address input is an `AddressPicker`: typing searches, and only a suggestion picked from the list is posted, with its coordinates. The browser asks `GET /addresses?q=` (band members only), which proxies to `ADDRESS_SEARCH_URL` (default `https://photon.komoot.io`), biased towards the home address and in the user's language; the CSP stays `connect-src 'self'`. The input schemas refuse an address that comes without coordinates (`addressNotPicked`). Picked coordinates are stored right away (venue, home, sleeping spot), so routing geocodes only older addresses through Nominatim; a saved venue or home address keeps the coordinates routing found for it.

## Consequences

- Good: every new address exists and has coordinates; fewer route failures and Nominatim calls.
- Good: a venue can be found by its name, which fills street, postal code and city at once.
- Bad: while Photon is unreachable, no new address can be entered (everything else still saves).
- Bad: a second external service, and `/addresses` is a JSON `+server.ts` endpoint next to the form actions.
- Bad: an address OSM doesn't know can't be entered; the nearest street has to do.
- Bad: an older address without coordinates (a sleeping spot, or a venue or home never found by routing) must be picked again before its form saves.
