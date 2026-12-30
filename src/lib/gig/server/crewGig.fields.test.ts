import { assert, describe, expect } from "vitest";

import { currentDay } from "#lib/server/clock.js";
import { buildCarInput, buildTravelInput, test } from "#lib/server/testing.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { getCrewGig } from "./crewGig.service";

const keysOf = (value: object) => Object.keys(value).toSorted();

describe("crew gig fields", () => {
  test("hands out only the basics the crew pages show", async ({ db, insertGig }) => {
    const { id } = await insertGig({ answerBy: currentDay().toString() });

    const gig = await getCrewGig(db, id);
    assert(gig);

    expect(keysOf(gig.basics)).toStrictEqual(["date", "status", "title"]);
  });

  test("hands out the venue without notes and coordinates", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });

    const gig = await getCrewGig(db, id);
    assert(gig?.venue);

    expect(gig.venue).toMatchObject({ id: venue.id, name: venue.name, loadIn: venue.loadIn });
    expect(keysOf(gig.venue)).toStrictEqual(
      [
        "id",
        "name",
        "address",
        "postalCode",
        "city",
        "capacity",
        "website",
        "loadIn",
        "stage",
      ].toSorted(),
    );
  });

  test("hands out cars without what they cost", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const car = buildCarInput({ fuel: "electric", electricityPrice: 0.4 });
    const carId = await createCar(db, car);
    await updateTravel(db, id, buildTravelInput({ carIds: [carId] }));

    const gig = await getCrewGig(db, id);

    expect(gig?.travel.cars).toStrictEqual([{ id: carId, name: car.name, seats: car.seats }]);
  });
});
