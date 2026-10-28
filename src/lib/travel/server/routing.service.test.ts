import { faker } from "@faker-js/faker";
import { describe, expect, vi } from "vitest";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import {
  buildGigBasicsInput,
  buildSettingsInput,
  buildTourInput,
  test,
} from "#lib/server/testing.js";
import { getHome, updateSettings } from "#lib/settings/server/settings.service.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { getVenueLocation } from "#lib/venue/server/venue.service.js";

import { routeToGig, routeTour } from "./routing.service";
import type { RoutingConfig } from "./routing.service";

const settings = buildSettingsInput();
const placeOf = (venue: { address: string; city: string }) => `${venue.address}, ${venue.city}`;

function fakeServices(places: Record<string, [number, number] | undefined>) {
  const calls: string[] = [];
  const fetch = vi.fn<(input: URL) => Promise<Response>>((input) => {
    calls.push(input.pathname);
    if (input.pathname === "/search") {
      const place = places[input.searchParams.get("q") ?? ""];
      const hits = place === undefined ? [] : [{ lat: String(place[0]), lon: String(place[1]) }];
      return Promise.resolve(Response.json(hits));
    }
    return Promise.resolve(Response.json({ routes: [{ distance: 123_456, duration: 5430 }] }));
  });
  const config: RoutingConfig = {
    geocoderUrl: "https://geo.test",
    routerUrl: "https://route.test",
    fetch: fetch as unknown as typeof globalThis.fetch,
  };
  return { config, calls };
}

describe("routeToGig", () => {
  test("geocodes both ends, caches the coordinates and stores the route", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateSettings(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [placeOf(venue)]: [48.3, 10.9],
    });

    expect(await routeToGig(db, config, id)).toStrictEqual({
      ok: true,
      distanceKm: 123.5,
      durationMin: 91,
    });
    expect((await getGig(db, id))?.travel).toMatchObject({ distanceKm: 123.5, durationMin: 91 });
    expect(await getVenueLocation(db, venue.id)).toMatchObject({ lat: 48.3, lon: 10.9 });
    expect(await getHome(db)).toMatchObject({ homeLat: 48.1, homeLon: 11.5 });

    await routeToGig(db, config, id);
    expect(calls.filter((path) => path === "/search")).toHaveLength(2);
  });

  test("needs a venue and a home address", async ({ db, insertGig, insertVenue }) => {
    const { config } = fakeServices({});
    const withoutVenue = await insertGig();
    expect(await routeToGig(db, config, withoutVenue.id)).toMatchObject({ ok: false });
    const venue = await insertVenue();
    const withVenue = await insertGig({ venueId: venue.id });
    expect(await routeToGig(db, config, withVenue.id)).toStrictEqual({
      ok: false,
      message: "Bitte zuerst die Startadresse in den Einstellungen eintragen.",
    });
  });

  test("reports unknown addresses", async ({ db, insertGig, insertVenue }) => {
    await updateSettings(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const { config } = fakeServices({ [settings.homeAddress]: [48.1, 11.5] });
    expect(await routeToGig(db, config, id)).toStrictEqual({
      ok: false,
      message: "Die Adresse der Venue wurde nicht gefunden.",
    });
  });

  test("treats unexpected responses as not found", async ({ db, insertGig, insertVenue }) => {
    await updateSettings(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const { config } = fakeServices({});
    const fetch = vi.fn<() => Promise<Response>>(() =>
      Promise.resolve(Response.json({ error: "Rate limit exceeded" })),
    );
    const broken = { ...config, fetch: fetch as unknown as typeof globalThis.fetch };
    expect(await routeToGig(db, broken, id)).toMatchObject({ ok: false });
  });

  test("drives a tour from stop to stop and home after the last one", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateSettings(db, settings);
    const tour = await createTour(db, buildTourInput());
    const augsburg = await insertVenue();
    const ulm = await insertVenue();
    const stops: string[] = [];
    for (const [date, venue] of [
      ["2026-11-01", augsburg],
      ["2026-11-02", ulm],
    ] as const) {
      const { id } = await insertGig({ date, venueId: venue.id });
      await updateBasics(db, id, buildGigBasicsInput({ date, venueId: venue.id, tourId: tour }));
      stops.push(id);
    }
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [placeOf(augsburg)]: [48.3, 10.9],
      [placeOf(ulm)]: [48.4, 10],
    });

    expect(await routeTour(db, config, tour)).toStrictEqual({ ok: true });
    expect(calls.filter((path) => path.startsWith("/route"))).toStrictEqual([
      "/route/v1/driving/11.5,48.1;10.9,48.3",
      "/route/v1/driving/10.9,48.3;10,48.4",
      "/route/v1/driving/10,48.4;11.5,48.1",
    ]);
    const [first, last] = await Promise.all(stops.map((id) => getGig(db, id)));
    expect(first?.travel).toMatchObject({ distanceKm: 123.5 });
    expect(last?.travel).toMatchObject({ distanceKm: 123.5, returnKm: 123.5, returnMin: 91 });
  });

  test("needs a venue at the previous tour stop", async ({ db, insertGig, insertVenue }) => {
    await updateSettings(db, settings);
    const tour = await createTour(db, buildTourInput());
    const venue = await insertVenue();
    const first = await insertGig({ date: "2026-11-01" });
    const second = await insertGig({ date: "2026-11-02", venueId: venue.id });
    await updateBasics(db, first.id, buildGigBasicsInput({ date: first.date, tourId: tour }));
    await updateBasics(
      db,
      second.id,
      buildGigBasicsInput({ date: second.date, venueId: venue.id, tourId: tour }),
    );
    const { config } = fakeServices({});
    expect(await routeToGig(db, config, second.id)).toStrictEqual({
      ok: false,
      message: "Der vorherige Gig der Tour hat keine Venue.",
    });
  });

  test("returns undefined for an unknown tour", async ({ db }) => {
    const { config, calls } = fakeServices({});

    const result = await routeTour(db, config, faker.string.uuid());

    expect(result).toBeUndefined();
    expect(calls).toStrictEqual([]);
  });
});
