import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import {
  buildCarInput,
  buildTourInput,
  buildTourTravelInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { createTour, updateTourTravel } from "#lib/tour/server/tour.service.js";

import { createCar, getCar } from "./car.service";
import { updateTravel } from "./travel.service";

describe("car detail", () => {
  test("lists the gigs that use the car, latest first, with their venue", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const car = buildCarInput();
    const carId = await createCar(db, car);
    const venue = await insertVenue();
    const earlier = await insertGig({ date: "2027-03-01", venueId: venue.id, status: "confirmed" });
    const later = await insertGig({ date: "2027-05-01", venueId: null, status: "pending" });
    await insertGig();
    await updateTravel(db, earlier.id, buildTravelInput({ carIds: [carId] }));
    await updateTravel(db, later.id, buildTravelInput({ carIds: [carId] }));

    const detail = await getCar(db, carId);

    expect(detail).toStrictEqual({
      id: carId,
      ...car,
      gigs: [
        { id: later.id, title: later.title, date: "2027-05-01", status: "pending", venue: null },
        {
          id: earlier.id,
          title: earlier.title,
          date: "2027-03-01",
          status: "confirmed",
          venue: { name: venue.name, city: venue.city },
        },
      ],
      tours: [],
    });
  });

  test("lists the tours that use the car by name", async ({ db }) => {
    const carId = await createCar(db, buildCarInput());
    const springId = await createTour(db, buildTourInput({ name: "Frühling" }));
    const autumnId = await createTour(db, buildTourInput({ name: "Herbst" }));
    await createTour(db, buildTourInput());
    await updateTourTravel(db, autumnId, buildTourTravelInput({ carIds: [carId] }));
    await updateTourTravel(db, springId, buildTourTravelInput({ carIds: [carId] }));

    const detail = await getCar(db, carId);

    expect(detail?.tours).toStrictEqual([
      { id: springId, name: "Frühling" },
      { id: autumnId, name: "Herbst" },
    ]);
  });

  test("leaves out open requests but keeps a booked request the venue confirmed", async ({
    db,
    insertGig,
  }) => {
    const carId = await createCar(db, buildCarInput());
    const open = await insertGig({ status: "requested" });
    const booked = await insertGig({ status: "confirmed", requestedAt: "2027-01-10" });
    await updateTravel(db, open.id, buildTravelInput({ carIds: [carId] }));
    await updateTravel(db, booked.id, buildTravelInput({ carIds: [carId] }));

    const detail = await getCar(db, carId);

    expect(detail?.gigs.map((gig) => gig.id)).toStrictEqual([booked.id]);
  });

  test("returns undefined for an unknown car", async ({ db }) => {
    const detail = await getCar(db, faker.string.uuid());

    expect(detail).toBeUndefined();
  });
});
