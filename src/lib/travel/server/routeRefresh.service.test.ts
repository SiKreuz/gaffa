import { assert, describe, expect } from "vitest";

import { createGig, getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import { clearRoutesAround } from "#lib/gig/server/gigTour.service.js";
import type { GigId, VenueId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { fakeServices } from "#lib/server/routingTesting.js";
import {
  buildGigBasicsInput,
  buildHomeInput,
  buildTourInput,
  buildVenueInput,
  test,
} from "#lib/server/testing.js";
import { updateHome } from "#lib/settings/server/settings.service.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { locationQuery } from "#lib/venue/venue.js";

import { refreshRoutes } from "./routeRefresh.service";

const settings = buildHomeInput();
const today = "2026-10-01";
const day = toDay(today);

async function tourOfTwo(
  db: Db,
  insertVenue: (input: ReturnType<typeof buildVenueInput>) => Promise<{ id: VenueId }>,
) {
  const tour = await createTour(db, buildTourInput());
  const augsburg = buildVenueInput();
  const ulm = buildVenueInput();
  const stops: GigId[] = [];
  for (const [date, venue] of [
    ["2026-11-01", augsburg],
    ["2026-11-02", ulm],
  ] as const) {
    const basics = buildGigBasicsInput({
      date,
      venueId: (await insertVenue(venue)).id,
      tourId: tour,
    });
    const id = await createGig(db, basics);
    await updateBasics(db, id, basics);
    stops.push(id);
  }
  return { augsburg, ulm, stops };
}

const travelOf = async (db: Db, id: GigId) => (await getGig(db, id))?.travel;

describe("refreshRoutes", () => {
  test("drives a tour from stop to stop and home after the last one", async ({
    db,
    insertVenue,
  }) => {
    await updateHome(db, settings);
    const { augsburg, ulm, stops } = await tourOfTwo(db, insertVenue);
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(augsburg)]: [48.3, 10.9],
      [locationQuery(ulm)]: [48.4, 10],
    });

    await refreshRoutes(db, config, { today: day });
    const [first, last] = await Promise.all(stops.map((id) => travelOf(db, id)));

    expect(calls.filter((path) => path.startsWith("/route"))).toStrictEqual([
      "/route/v1/driving/11.5,48.1;10.9,48.3",
      "/route/v1/driving/10.9,48.3;10,48.4",
      "/route/v1/driving/10,48.4;11.5,48.1",
    ]);
    expect(first).toMatchObject({ distanceKm: 123.5, routeError: null });
    expect(last).toMatchObject({ distanceKm: 123.5, returnKm: 123.5, returnMin: 91 });
  });

  test("leaves current routes alone", async ({ db, insertGig, insertVenue }) => {
    await updateHome(db, settings);
    const venue = await insertVenue();
    await insertGig({ date: "2026-11-01", venueId: venue.id });
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });
    await refreshRoutes(db, config, { today: day });
    calls.length = 0;

    await refreshRoutes(db, config, { today: day });

    expect(calls).toStrictEqual([]);
  });

  test("skips past, inactive and venue-less gigs unless a past one is named", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateHome(db, settings);
    const venue = await insertVenue();
    const past = await insertGig({ date: "2026-09-01", venueId: venue.id });
    const named = await insertGig({ date: "2026-09-02", venueId: venue.id });
    const cancelled = await insertGig({
      date: "2026-11-01",
      venueId: venue.id,
      status: "cancelled",
    });
    const withoutVenue = await insertGig({ date: "2026-11-01" });
    const { config } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });

    await refreshRoutes(db, config, { today: day, gigIds: [named.id] });
    const gigs = [past, named, cancelled, withoutVenue];
    const routes = await Promise.all(gigs.map(({ id }) => travelOf(db, id)));

    expect(routes.map((travel) => travel?.distanceKm)).toStrictEqual([null, 123.5, null, null]);
  });

  test("stores the problem, goes on with the next gig and doesn't retry it", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateHome(db, settings);
    const unknown = await insertVenue();
    const known = await insertVenue();
    const lost = await insertGig({ date: "2026-11-01", venueId: unknown.id });
    const found = await insertGig({ date: "2026-11-02", venueId: known.id });
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(known)]: [48.3, 10.9],
    });
    await refreshRoutes(db, config, { today: day });
    const tried = calls.length;

    await refreshRoutes(db, config, { today: day });
    const [lostTravel, foundTravel] = await Promise.all(
      [lost, found].map(({ id }) => travelOf(db, id)),
    );

    expect(lostTravel).toMatchObject({ distanceKm: null, routeError: "venueAddressNotFound" });
    expect(foundTravel).toMatchObject({ distanceKm: 123.5 });
    expect(calls).toHaveLength(tried);
  });

  test("stops at an unreachable service and tries again next time", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateHome(db, settings);
    const venue = await insertVenue();
    const gigs = [
      await insertGig({ date: "2026-11-01", venueId: venue.id }),
      await insertGig({ date: "2026-11-02", venueId: venue.id }),
    ];
    const places: Record<string, [number, number]> = {
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    };
    const down = fakeServices(places, {
      service: "/search",
      answer: () => Promise.resolve(new Response(undefined, { status: 503 })),
    });

    await refreshRoutes(db, down.config, { today: day });
    await refreshRoutes(db, fakeServices(places).config, { today: day });
    const routes = await Promise.all(gigs.map(({ id }) => travelOf(db, id)));

    expect(down.calls).toStrictEqual(["/search"]);
    expect(routes.map((travel) => travel?.distanceKm)).toStrictEqual([123.5, 123.5]);
  });

  test("clears a stored problem once the route works", async ({ db, insertGig, insertVenue }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ date: "2026-11-01", venueId: venue.id });
    const places: Record<string, [number, number]> = {
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    };
    await refreshRoutes(db, fakeServices(places).config, { today: day });
    const failed = await travelOf(db, id);
    assert(failed?.routeError === "noHome");
    await updateHome(db, settings);
    await clearRoutesAround(db, null, day);

    await refreshRoutes(db, fakeServices(places).config, { today: day });
    const travel = await travelOf(db, id);

    expect(travel).toMatchObject({ distanceKm: 123.5, routeError: null });
  });
});
