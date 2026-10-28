import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import type { CarInput } from "#lib/travel/car.schema.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { createTour, deleteTour, getTour, listTours, updateTour } from "./tour.service";

describe("tours", () => {
  test("lists tours with their dates and number of gigs", async ({ db, insertGig }) => {
    const autumn = await createTour(db, { name: "Herbsttour" });
    const empty = await createTour(db, { name: "Frühjahr" });
    for (const date of ["2026-11-03", "2026-11-01"]) {
      const { id } = await insertGig({ date });
      await updateBasics(db, id, buildGigBasicsInput({ date, tourId: autumn }));
    }

    const tours = await listTours(db);

    expect(tours).toStrictEqual([
      { id: autumn, name: "Herbsttour", gigCount: 2, start: "2026-11-01", end: "2026-11-03" },
      { id: empty, name: "Frühjahr", gigCount: 0, start: null, end: null },
    ]);
  });

  test("returns the stops in driving order with venue and cars as DTOs", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tour = await createTour(db, { name: "Herbsttour" });
    const venue = await insertVenue({ name: "Ampere" });
    const later = await insertGig({ date: "2026-11-03", status: "vertrag" });
    const earlier = await insertGig({ date: "2026-11-01", venueId: venue.id });
    const { id: laterId, ...laterBasics } = later;
    const { id: earlierId, ...earlierBasics } = earlier;
    await updateBasics(db, laterId, buildGigBasicsInput({ ...laterBasics, tourId: tour }));
    await updateBasics(db, earlierId, buildGigBasicsInput({ ...earlierBasics, tourId: tour }));
    const car: CarInput = {
      name: "Bandbus",
      consumption: 11,
      fuel: "diesel",
      seats: 8,
      standard: false,
    };
    const carId = await createCar(db, car);
    const travel = {
      distanceKm: 120,
      durationMin: 90,
      returnKm: 300,
      returnMin: 200,
      people: 4,
      petrolPrice: 1.8,
      dieselPrice: null,
      tolls: 12.5,
    };
    await updateTravel(db, later.id, { ...travel, carIds: [carId] });

    const detail = await getTour(db, tour);

    expect(detail).toStrictEqual({
      id: tour,
      name: "Herbsttour",
      stops: [
        {
          id: earlier.id,
          title: earlier.title,
          date: "2026-11-01",
          status: "anfrage",
          venue: { id: venue.id, name: "Ampere", city: venue.city, capacity: venue.capacity },
          distanceKm: null,
          returnKm: null,
          tolls: null,
          petrolPrice: null,
          dieselPrice: null,
          cars: [],
        },
        {
          id: later.id,
          title: later.title,
          date: "2026-11-03",
          status: "vertrag",
          venue: null,
          distanceKm: 120,
          returnKm: 300,
          tolls: 12.5,
          petrolPrice: 1.8,
          dieselPrice: null,
          cars: [{ id: carId, ...car }],
        },
      ],
    });
  });

  test("returns undefined for an unknown tour", async ({ db }) => {
    const detail = await getTour(db, "unbekannt");

    expect(detail).toBeUndefined();
  });

  test("renames a tour", async ({ db }) => {
    const tour = await createTour(db, { name: "Herbsttour" });

    await updateTour(db, tour, { name: "Herbst 2026" });
    const detail = await getTour(db, tour);

    expect(detail).toStrictEqual({ id: tour, name: "Herbst 2026", stops: [] });
  });

  test("deletes a tour but keeps its gigs", async ({ db, insertGig }) => {
    const tour = await createTour(db, { name: "Herbsttour" });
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

describe("tours with unknown ids", () => {
  test("reports whether the tour exists", async ({ db }) => {
    const id = await createTour(db, { name: "Herbsttour" });
    const unknown = faker.string.uuid();

    const found = [
      await updateTour(db, id, { name: "Wintertour" }),
      await updateTour(db, unknown, { name: "Wintertour" }),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
