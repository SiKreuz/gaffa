import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { currentDay } from "#lib/server/clock.js";
import { crewGigOf } from "#lib/server/crewPageTesting.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildCarInput, buildGigBasicsInput, buildTravelInput, test } from "#lib/server/testing.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { getDaySheetGig } from "./crewGig.service";
import { updateBasics } from "./gig.service";
import { answerGig } from "./rsvp.service";

const keysOf = (value: object) => Object.keys(value).toSorted();

const daySheetFields = [
  "id",
  "basics",
  "venue",
  "headliner",
  "timetable",
  "lineup",
  "contacts",
  "tech",
  "hospitality",
  "accommodation",
  "travel",
  "coming",
];
const daySheetVenueFields = [
  "id",
  "name",
  "address",
  "postalCode",
  "city",
  "capacity",
  "website",
  "loadIn",
  "stage",
];

describe("crew gig fields", () => {
  test("keeps notes, festival, answers and money off the day sheet", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });

    const gig = await getDaySheetGig(db, id);
    assert(gig?.venue);

    expect(keysOf(gig)).toStrictEqual(daySheetFields.toSorted());
    expect(keysOf(gig.basics)).toStrictEqual(["date", "status", "title"]);
    expect(keysOf(gig.venue)).toStrictEqual(daySheetVenueFields.toSorted());
  });

  test("adds the notes, festival, answers and deal for crew, and nothing else", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id, answerBy: currentDay().toString() });

    const gig = await crewGigOf(db, id);
    assert(gig.venue);

    expect(keysOf(gig)).toStrictEqual(
      [...daySheetFields, "festival", "answers", "deal", "figures", "settled"].toSorted(),
    );
    expect(keysOf(gig.basics)).toStrictEqual(["date", "notes", "status", "title"]);
    expect(keysOf(gig.venue)).toStrictEqual([...daySheetVenueFields, "notes"].toSorted());
  });

  test("hands out the written notes and the festival", async ({ db, insertGig, insertVenue }) => {
    const venue = await insertVenue();
    const { id: festivalId, name, startDate, endDate } = await insertFestival(db);
    const { id } = await insertGig();
    const basics = { venueId: venue.id, type: "festival", festivalId, date: startDate } as const;
    const input = buildGigBasicsInput({ ...basics, notes: faker.lorem.sentence() });
    await updateBasics(db, id, input);

    const gig = await crewGigOf(db, id);

    expect(gig.basics.notes).toBe(input.notes);
    expect(gig.venue?.notes).toBe(venue.notes);
    expect(gig.festival).toStrictEqual({ id: festivalId, name, startDate, endDate });
  });

  test("hands out the answers without who entered them", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [member, booker] = [await insertUser(), await insertUser()];
    await answerGig(db, { gigId: id, userId: member.id, answer: "no", answeredById: booker.id });

    const gig = await crewGigOf(db, id);

    expect(gig.answers).toStrictEqual([{ userId: member.id, answer: "no" }]);
  });

  test("says whether the travel cost covers the drive there and back", async ({
    db,
    insertGig,
  }) => {
    const [alone, onTour] = [await insertGig(), await insertGig()];
    await putOnTour(db, [onTour]);

    const [thereAndBack, leg] = [await crewGigOf(db, alone.id), await crewGigOf(db, onTour.id)];

    expect(thereAndBack.figures.roundTrip).toBe(true);
    expect(leg.figures.roundTrip).toBe(false);
  });

  test("hands out cars without what they cost", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const car = buildCarInput({
      fuel: "electric",
      consumption: 20,
      electricityPrice: 0.5,
      ratePerKm: 0,
    });
    const leg = { distanceKm: 100, returnKm: 100, tolls: 5 };
    const carId = await createCar(db, car);
    await updateTravel(db, id, buildTravelInput({ carIds: [carId], ...leg }));

    const gig = await crewGigOf(db, id);

    expect(gig.figures.travel).toBe(25);
    expect(gig.travel.cars).toStrictEqual([{ id: carId, name: car.name, seats: car.seats }]);
    expect(keysOf(gig.travel)).toStrictEqual(
      ["cars", "distanceKm", "durationMin", "passengers", "returnKm", "returnMin"].toSorted(),
    );
  });
});
