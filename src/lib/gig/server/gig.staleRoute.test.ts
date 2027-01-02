import { describe, expect } from "vitest";

import type { GigId, TourId, VenueId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import {
  buildGigBasicsInput,
  buildTourInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { deleteTour } from "#lib/tour/server/tourDelete.service.js";
import { saveRouteError, updateTravel } from "#lib/travel/server/travel.service.js";
import type { TravelInput } from "#lib/travel/travel.schema.js";

import { getGig, updateBasics } from "./gig.service";
import { deleteGig } from "./gigDelete.service";
import { changeStatus } from "./gigStatus.service";
import { clearRoutesAround } from "./gigTour.service";

type Placed = { id: GigId; title: string; date: string; venueId: VenueId | null };

const noLeg = { distanceKm: null, durationMin: null };
const noReturn = { returnKm: null, returnMin: null };
const legOf = ({ distanceKm, durationMin }: TravelInput) => ({ distanceKm, durationMin });
const returnOf = ({ returnKm, returnMin }: TravelInput) => ({ returnKm, returnMin });

const basicsOf = ({ title, date, venueId }: Placed) => ({ title, date, venueId });

async function routed(db: Db, gig: Placed, tourId: TourId | null) {
  await updateBasics(db, gig.id, buildGigBasicsInput({ ...basicsOf(gig), tourId }));
  const travel = buildTravelInput();
  await updateTravel(db, gig.id, travel);
  return travel;
}

async function move(db: Db, gig: Placed, changes: Partial<Placed> & { tourId: TourId | null }) {
  await updateBasics(db, gig.id, buildGigBasicsInput({ ...basicsOf(gig), ...changes }));
}

async function routeOf(db: Db, id: GigId) {
  const travel = (await getGig(db, id))?.travel;
  return {
    distanceKm: travel?.distanceKm,
    durationMin: travel?.durationMin,
    returnKm: travel?.returnKm,
    returnMin: travel?.returnMin,
  };
}

describe("a stored route of a changed leg", () => {
  test("is cleared when the gig moves to another venue", async ({ db, insertGig, insertVenue }) => {
    const gig = await insertGig({ venueId: (await insertVenue()).id });
    await routed(db, gig, null);
    const other = await insertVenue();

    await move(db, gig, { venueId: other.id, tourId: null });
    const route = await routeOf(db, gig.id);

    expect(route).toStrictEqual({ ...noLeg, ...noReturn });
  });

  test("drops its stored route problem along with it", async ({ db, insertGig, insertVenue }) => {
    const { id: venueId } = await insertVenue();
    const gig = await insertGig({ venueId });
    await saveRouteError(db, { id: gig.id, venueId }, "venueAddressNotFound");

    await move(db, gig, { venueId: (await insertVenue()).id, tourId: null });
    const travel = (await getGig(db, gig.id))?.travel;

    expect(travel?.routeError).toBeNull();
  });

  test("stays when only the title changes", async ({ db, insertGig, insertVenue }) => {
    const gig = await insertGig({ venueId: (await insertVenue()).id });
    const travel = await routed(db, gig, null);

    await move(db, { ...gig, title: `${gig.title}!` }, { tourId: null });
    const route = await routeOf(db, gig.id);

    expect(route).toStrictEqual({ ...legOf(travel), ...returnOf(travel) });
  });

  test("is cleared for the gig and its new successor when it joins a tour mid-route", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2027-03-01", venueId: (await insertVenue()).id });
    const last = await insertGig({ date: "2027-03-03", venueId: (await insertVenue()).id });
    const joining = await insertGig({ date: "2027-03-02", venueId: (await insertVenue()).id });
    const firstTravel = await routed(db, first, tourId);
    const lastTravel = await routed(db, last, tourId);
    const joiningTravel = await routed(db, joining, null);

    await move(db, joining, { tourId });
    const routes = await Promise.all([first, joining, last].map(({ id }) => routeOf(db, id)));

    expect(routes).toStrictEqual([
      { ...legOf(firstTravel), ...returnOf(firstTravel) },
      { ...noLeg, ...returnOf(joiningTravel) },
      { ...noLeg, ...returnOf(lastTravel) },
    ]);
  });

  test("is cleared for the stops whose predecessor changes when a date moves", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2027-04-01", venueId: (await insertVenue()).id });
    const second = await insertGig({ date: "2027-04-02", venueId: (await insertVenue()).id });
    const third = await insertGig({ date: "2027-04-03", venueId: (await insertVenue()).id });
    await routed(db, first, tourId);
    const secondTravel = await routed(db, second, tourId);
    await routed(db, third, tourId);

    await move(db, third, { date: "2027-03-31", tourId });
    const routes = await Promise.all([third, first, second].map(({ id }) => routeOf(db, id)));

    expect(routes.map((route) => route.distanceKm)).toStrictEqual([
      null,
      null,
      secondTravel.distanceKm,
    ]);
  });

  test("is cleared for the next stop when the gig before it changes venue", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2027-05-01", venueId: (await insertVenue()).id });
    const second = await insertGig({ date: "2027-05-02", venueId: (await insertVenue()).id });
    await routed(db, first, tourId);
    const secondTravel = await routed(db, second, tourId);

    await move(db, first, { venueId: (await insertVenue()).id, tourId });
    const route = await routeOf(db, second.id);

    expect(route).toStrictEqual({ ...noLeg, ...returnOf(secondTravel) });
  });

  test("is cleared for the next stop when the gig before it is cancelled", async ({
    db,
    insertGig,
    insertUser,
    insertVenue,
  }) => {
    const tourId = await createTour(db, buildTourInput());
    const venueIds = [(await insertVenue()).id, (await insertVenue()).id];
    const first = await insertGig({
      date: "2027-06-01",
      venueId: venueIds[0],
      status: "confirmed",
    });
    const second = await insertGig({ date: "2027-06-02", venueId: venueIds[1] });
    await routed(db, first, tourId);
    await routed(db, second, tourId);
    const user = await insertUser();

    await changeStatus(db, {
      id: first.id,
      to: "cancelled",
      userId: user.id,
      reason: "",
      today: toDay("2027-01-01"),
    });
    const route = await routeOf(db, second.id);

    expect(route).toMatchObject(noLeg);
  });

  test("is cleared for the next stop when the gig before it is deleted", async ({
    db,
    root,
    insertGig,
    insertVenue,
  }) => {
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2027-07-01", venueId: (await insertVenue()).id });
    const second = await insertGig({ date: "2027-07-02", venueId: (await insertVenue()).id });
    await routed(db, first, tourId);
    const secondTravel = await routed(db, second, tourId);

    await deleteGig(db, root, first.id);
    const route = await routeOf(db, second.id);

    expect(route).toStrictEqual({ ...noLeg, ...returnOf(secondTravel) });
  });

  test("is cleared for every stop after the first when the tour is deleted", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2027-08-01", venueId: (await insertVenue()).id });
    const second = await insertGig({ date: "2027-08-02", venueId: (await insertVenue()).id });
    const third = await insertGig({ date: "2027-08-03", venueId: (await insertVenue()).id });
    const firstTravel = await routed(db, first, tourId);
    await routed(db, second, tourId);
    await routed(db, third, tourId);

    await deleteTour(db, tourId);
    const routes = await Promise.all([first, second, third].map(({ id }) => routeOf(db, id)));

    expect(
      routes.map(({ distanceKm, durationMin }) => ({ distanceKm, durationMin })),
    ).toStrictEqual([legOf(firstTravel), noLeg, noLeg]);
  });
});

describe("the routes around a moved place", () => {
  const today = "2027-01-01";

  test("are cleared for active upcoming gigs at a moved venue and the stops after them", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tourId = await createTour(db, buildTourInput());
    const [moved, other] = [(await insertVenue()).id, (await insertVenue()).id];
    const first = await insertGig({ date: "2027-02-01", venueId: moved });
    const second = await insertGig({ date: "2027-02-02", venueId: other });
    const solo = await insertGig({ date: "2027-02-02", venueId: moved });
    const past = await insertGig({ date: "2026-12-01", venueId: moved });
    const cancelled = await insertGig({ date: "2027-02-03", venueId: moved, status: "cancelled" });
    const firstTravel = await routed(db, first, tourId);
    const secondTravel = await routed(db, second, tourId);
    await routed(db, solo, null);
    const pastTravel = await routed(db, past, null);
    const cancelledTravel = await routed(db, cancelled, null);

    await clearRoutesAround(db, moved, toDay(today));
    const gigs = [first, second, solo, past, cancelled];
    const routes = await Promise.all(gigs.map(({ id }) => routeOf(db, id)));

    expect(routes).toStrictEqual([
      { ...noLeg, ...returnOf(firstTravel) },
      { ...noLeg, ...returnOf(secondTravel) },
      { ...noLeg, ...noReturn },
      { ...legOf(pastTravel), ...returnOf(pastTravel) },
      { ...legOf(cancelledTravel), ...returnOf(cancelledTravel) },
    ]);
  });

  test("are cleared from and to home when home moves", async ({ db, insertGig, insertVenue }) => {
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2027-02-01", venueId: (await insertVenue()).id });
    const second = await insertGig({ date: "2027-02-02", venueId: (await insertVenue()).id });
    const firstTravel = await routed(db, first, tourId);
    const secondTravel = await routed(db, second, tourId);

    await clearRoutesAround(db, null, toDay(today));
    const routes = await Promise.all([first, second].map(({ id }) => routeOf(db, id)));

    expect(routes).toStrictEqual([
      { ...noLeg, ...returnOf(firstTravel) },
      { ...legOf(secondTravel), ...noReturn },
    ]);
  });
});
