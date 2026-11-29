import { describe, expect } from "vitest";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import {
  buildCarInput,
  buildGigBasicsInput,
  buildTourInput,
  buildTourTravelInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { createTour, getTour, listTours, updateTour, updateTourTravel } from "./tour.service";
import { deleteTour } from "./tourDelete.service";

const noTravel = { petrolPrice: null, dieselPrice: null, cars: [] };

describe("tours", () => {
  test("lists tours with their dates and number of gigs", async ({ db, insertGig }) => {
    const autumnInput = buildTourInput();
    const emptyInput = buildTourInput();
    const autumn = await createTour(db, autumnInput);
    const empty = await createTour(db, emptyInput);
    for (const date of ["2026-11-03", "2026-11-01"]) {
      const { id } = await insertGig({ date });
      await updateBasics(db, id, buildGigBasicsInput({ date, tourId: autumn }));
    }

    const tours = await listTours(db);

    expect(tours).toStrictEqual([
      { id: autumn, ...autumnInput, gigCount: 2, start: "2026-11-01", end: "2026-11-03" },
      { id: empty, ...emptyInput, gigCount: 0, start: null, end: null },
    ]);
  });

  test("leaves declined and cancelled gigs out of the count and the dates", async ({
    db,
    insertGig,
  }) => {
    const input = buildTourInput();
    const id = await createTour(db, input);
    const gigs = [
      { date: "2026-11-02", status: "confirmed" as const },
      { date: "2026-11-01", status: "declined" as const },
      { date: "2026-11-05", status: "cancelled" as const },
    ];
    for (const gig of gigs) {
      const { id: gigId } = await insertGig(gig);
      await updateBasics(db, gigId, buildGigBasicsInput({ date: gig.date, tourId: id }));
    }

    const [tour] = await listTours(db);

    expect(tour).toStrictEqual({
      id,
      ...input,
      gigCount: 1,
      start: "2026-11-02",
      end: "2026-11-02",
    });
  });

  test("returns the stops in driving order with venue and cars as DTOs", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tourInput = buildTourInput();
    const tour = await createTour(db, tourInput);
    const venue = await insertVenue();
    const later = await insertGig({ date: "2026-11-03", status: "confirmed" });
    const earlier = await insertGig({ date: "2026-11-01", venueId: venue.id });
    const { id: laterId, ...laterBasics } = later;
    const { id: earlierId, ...earlierBasics } = earlier;
    await updateBasics(db, laterId, buildGigBasicsInput({ ...laterBasics, tourId: tour }));
    await updateBasics(db, earlierId, buildGigBasicsInput({ ...earlierBasics, tourId: tour }));
    const car = buildCarInput();
    const carId = await createCar(db, car);
    const travel = buildTravelInput({ dieselPrice: null, carIds: [carId], ownTravel: true });
    await updateTravel(db, later.id, travel);

    const detail = await getTour(db, tour);

    expect(detail).toStrictEqual({
      id: tour,
      ...tourInput,
      travel: noTravel,
      stops: [
        {
          id: earlier.id,
          title: earlier.title,
          date: "2026-11-01",
          status: "pending",
          invoiceStatus: "open",
          dealType: "fixedFee",
          venue: { id: venue.id, name: venue.name, city: venue.city, capacity: venue.capacity },
          distanceKm: null,
          returnKm: null,
          routeError: null,
          tolls: null,
          petrolPrice: null,
          dieselPrice: null,
          cars: [],
          ownTravel: false,
        },
        {
          id: later.id,
          title: later.title,
          date: "2026-11-03",
          status: "confirmed",
          invoiceStatus: "open",
          dealType: "fixedFee",
          venue: null,
          distanceKm: travel.distanceKm,
          returnKm: travel.returnKm,
          routeError: null,
          tolls: travel.tolls,
          petrolPrice: travel.petrolPrice,
          dieselPrice: null,
          cars: [{ id: carId, ...car }],
          ownTravel: true,
        },
      ],
    });
  });

  test("returns undefined for an unknown tour", async ({ db }) => {
    const detail = await getTour(db, fakeId("tour"));

    expect(detail).toBeUndefined();
  });

  test("renames a tour", async ({ db }) => {
    const tour = await createTour(db, buildTourInput());
    const renamed = buildTourInput();

    await updateTour(db, tour, renamed);
    const detail = await getTour(db, tour);

    expect(detail).toStrictEqual({ id: tour, ...renamed, travel: noTravel, stops: [] });
  });

  test("deletes a tour but keeps its gigs", async ({ db, insertGig }) => {
    const tour = await createTour(db, buildTourInput());
    const { id, ...basics } = await insertGig();
    await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId: tour }));

    await deleteTour(db, tour);
    const detail = await getTour(db, tour);
    const stop = await getGig(db, id);

    expect(detail).toBeUndefined();
    expect(stop?.basics.tourId).toBeNull();
    expect(stop?.tourLeg).toBeNull();
  });
});

describe("tour travel", () => {
  test("gives every stop that follows the tour its cars and prices", async ({ db, insertGig }) => {
    const tour = await createTour(db, buildTourInput());
    const carId = await createCar(db, buildCarInput());
    const travel = buildTourTravelInput({ carIds: [carId] });
    await updateTourTravel(db, tour, travel);
    const { id, ...basics } = await insertGig();
    await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId: tour }));

    const detail = await getTour(db, tour);

    expect(detail?.stops[0]).toMatchObject({
      petrolPrice: travel.petrolPrice,
      dieselPrice: travel.dieselPrice,
      cars: [{ id: carId }],
      ownTravel: false,
    });
  });

  test("stores fuel prices and the cars sorted by name", async ({ db }) => {
    const tour = await createTour(db, buildTourInput());
    const bus = buildCarInput({ name: "Bus" });
    const auto = buildCarInput({ name: "Auto" });
    const busId = await createCar(db, bus);
    const autoId = await createCar(db, auto);
    const { carIds: _, ...travel } = buildTourTravelInput();

    await updateTourTravel(db, tour, { ...travel, carIds: [busId, autoId, busId] });
    const detail = await getTour(db, tour);

    expect(detail?.travel).toStrictEqual({
      ...travel,
      cars: [
        { id: autoId, ...auto },
        { id: busId, ...bus },
      ],
    });
  });

  test("replaces the cars wholesale", async ({ db }) => {
    const tour = await createTour(db, buildTourInput());
    const carId = await createCar(db, buildCarInput());
    await updateTourTravel(db, tour, buildTourTravelInput({ carIds: [carId] }));

    await updateTourTravel(db, tour, buildTourTravelInput({ carIds: [] }));
    const detail = await getTour(db, tour);

    expect(detail?.travel.cars).toStrictEqual([]);
  });
});

describe("deleting a tour", () => {
  test("keeps the tour's travel on the gigs that followed it", async ({ db, insertGig }) => {
    const tour = await createTour(db, buildTourInput());
    const carId = await createCar(db, buildCarInput());
    const travel = buildTourTravelInput({ carIds: [carId] });
    await updateTourTravel(db, tour, travel);
    const { id, ...basics } = await insertGig();
    await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId: tour }));

    await deleteTour(db, tour);
    const gig = await getGig(db, id);

    expect(gig?.travel).toMatchObject({
      petrolPrice: travel.petrolPrice,
      dieselPrice: travel.dieselPrice,
      cars: [{ id: carId }],
    });
  });
});

describe("tours with unknown ids", () => {
  test("reports whether the tour exists", async ({ db }) => {
    const id = await createTour(db, buildTourInput());
    const unknown = fakeId("tour");
    const renamed = buildTourInput();

    const found = [await updateTour(db, id, renamed), await updateTour(db, unknown, renamed)];

    expect(found).toStrictEqual([true, false]);
  });

  test("reports whether the tour exists when storing its travel", async ({ db }) => {
    const id = await createTour(db, buildTourInput());
    const travel = buildTourTravelInput();

    const found = [
      await updateTourTravel(db, id, travel),
      await updateTourTravel(db, fakeId("tour"), travel),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
