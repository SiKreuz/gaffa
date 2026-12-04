---
status: accepted
date: 2026-12-04
supersedes: ADR-0030
superseded-by:
paths:
  [
    "src/lib/address/**",
    "src/routes/addresses/+server.ts",
    "src/routes/mcp/+server.ts",
    "src/lib/server/config.ts",
    "src/env.ts",
    "src/lib/components/QuickCreateForm.svelte",
    "packages/ui/src/Combobox.svelte",
    "src/lib/venue/components/VenueFields.svelte",
    "src/lib/venue/components/VenuePicker.svelte",
    "src/lib/hospitality/components/AccommodationForm.svelte",
    "src/lib/settings/components/HomeAddressField.svelte",
  ]
---

# Addresses are picked from Geoapify suggestions

## Context

ADR-0030 made every address a pick from Photon suggestions, by default from komoot's public server. That server now refuses connections from our install's IP outright, so no address can be entered, in the app or through the MCP `search_address`. Picking instead of typing works well and stays; Photon as the provider is the problem.

## Options

- **Keep Photon, self-hosted**: no third party, but a server with a multi-gigabyte index to run and update.
- **Keep Photon and add Geoapify when a key is set**: no change for installs without a key, but two providers to map and test.
- **Nominatim**: forbids search-as-you-type on its public instance (see ADR-0030).
- **Geoapify only**: OSM data, built for type-ahead, finds places by name, 3,000 lookups a day on the free plan; needs an API key and an attribution.
- **A commercial geocoder (Google, Mapbox)**: good data, but license terms tie results to their maps and storing coordinates.

## Decision

We replace Photon with Geoapify's autocomplete. `searchAddresses` asks Geoapify with `GEOAPIFY_API_KEY`, biased towards the home address and in the user's language, and maps each hit to a `PickedAddress`. Without a key it reports the search unavailable and asks no one. The key stays on the server: the browser still asks `GET /addresses`, the CSP stays `connect-src 'self'`, and a failed search logs no URL. The suggestions show "Powered by Geoapify · © OpenStreetMap contributors", as its free plan requires.

Everything else from ADR-0030 stands: every address input is an `AddressPicker`, only a picked suggestion is posted with its coordinates, and the input schemas refuse an address without them (`addressNotPicked`).

## Consequences

- Good: addresses can be entered again, from one provider with one mapping.
- Bad: every install needs a Geoapify account and key; without one, no new address can be entered (everything else still saves).
- Bad: the key is a secret to manage, and the free plan caps lookups per day.
- Bad: `ADDRESS_SEARCH_URL` is gone, so a self-hosted Photon can no longer be used.
- Bad: the attribution line takes room under the suggestions.
