import { assert, describe, expect } from "vitest";

import {
  updateAccommodation,
  updateHospitality,
} from "#lib/hospitality/server/hospitality.service.js";
import {
  buildAccommodationInput,
  buildCarInput,
  buildGigBasicsInput,
  buildHospitalityInput,
  buildLodgingInput,
  buildTechInput,
  buildTourInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { fakeId } from "#lib/testing/ids.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { takeSeat } from "#lib/travel/server/seat.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { getCrewGig, isSoundEngineerOf, listCrewGigs } from "./crewGig.service";
import { updateBasics } from "./gig.service";
import { listCrewCalendarGigs } from "./gigCalendar.service";

describe("crew gigs", () => {
  test("knows which gigs a crew member mixes", async ({ db, insertGig, insertCrew }) => {
    const [mixed, other] = [await insertGig(), await insertGig()];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineer: crew.id }));

    const access = [
      await isSoundEngineerOf(db, mixed.id, crew.id),
      await isSoundEngineerOf(db, other.id, crew.id),
      await isSoundEngineerOf(db, fakeId("gig"), crew.id),
    ];

    expect(access).toStrictEqual([true, false, false]);
  });

  test("lists only the gigs a crew member mixes, with their sleeping spot", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const [mixed] = [await insertGig(), await insertGig()];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineer: crew.id }));
    const spots = [buildLodgingInput(), buildLodgingInput({ guestIds: [crew.id] })];
    await updateAccommodation(db, mixed.id, buildAccommodationInput({ spots }));

    const gigs = await listCrewGigs(db, crew.id);

    expect(gigs).toMatchObject([
      {
        id: mixed.id,
        title: mixed.title,
        date: mixed.date,
        sleepsAt: { name: spots[1]?.name, position: 1 },
        car: null,
        accommodationNotNeeded: false,
      },
    ]);
  });

  test("shows the car a crew member rides in", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const car = buildCarInput();
    const carId = await createCar(db, car);
    await updateTravel(db, id, buildTravelInput({ carIds: [carId], ownTravel: false }));
    await takeSeat(db, { gigId: id, carId, userId: crew.id });

    const [gig] = await listCrewGigs(db, crew.id);

    expect(gig?.car).toBe(car.name);
  });

  test("hands out a gig without money, RSVPs or closing data", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));

    const gig = await getCrewGig(db, id);
    assert(gig);

    expect(gig.tech.soundEngineer?.id).toBe(crew.id);
    expect(gig.coming).toStrictEqual([crew.id]);
    expect(Object.keys(gig).toSorted()).toStrictEqual(
      [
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
      ].toSorted(),
    );
    expect(gig.basics).not.toHaveProperty("notes");
    expect(Object.keys(gig.travel).toSorted()).toStrictEqual(
      ["cars", "distanceKm", "durationMin", "passengers", "returnKm", "returnMin"].toSorted(),
    );
  });

  test("hands out the hospitality without the buyout", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const hospitality = buildHospitalityInput({ catering: true, buyout: 25 });
    await updateHospitality(db, id, hospitality);

    const gig = await getCrewGig(db, id);

    expect(gig?.hospitality).toStrictEqual({ ...hospitality, buyout: null });
  });

  test("shows the drive home only on the last stop of a tour", async ({ db, insertGig }) => {
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2026-11-01" });
    const last = await insertGig({ date: "2026-11-02" });
    const alone = await insertGig();
    const back = { returnKm: 120, returnMin: 80 };
    for (const { id, ...basics } of [first, last]) {
      await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId }));
    }
    for (const { id } of [first, last, alone]) {
      await updateTravel(db, id, buildTravelInput(back));
    }

    const seen = {
      first: await getCrewGig(db, first.id),
      last: await getCrewGig(db, last.id),
      alone: await getCrewGig(db, alone.id),
    };

    expect(seen).toMatchObject({
      first: { travel: { returnKm: null, returnMin: null } },
      last: { travel: back },
      alone: { travel: { returnKm: null, returnMin: null } },
    });
  });

  test("never hands a request to crew", async ({ db, insertGig, insertCrew }) => {
    const request = await insertGig({ status: "requested" });
    const crew = await insertCrew();
    await updateTech(db, request.id, buildTechInput({ soundEngineer: crew.id }));

    const seen = {
      access: await isSoundEngineerOf(db, request.id, crew.id),
      gigs: await listCrewGigs(db, crew.id),
      events: await listCrewCalendarGigs(db, crew.id),
    };

    expect(seen).toStrictEqual({ access: false, gigs: [], events: [] });
  });

  test("returns undefined for an unknown gig", async ({ db }) => {
    const gig = await getCrewGig(db, fakeId("gig"));

    expect(gig).toBeUndefined();
  });

  test("puts the gigs a crew member mixes into their calendar", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const [mixed] = [await insertGig(), await insertGig()];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineer: crew.id }));

    const events = await listCrewCalendarGigs(db, crew.id);

    expect(events.map((event) => event.id)).toStrictEqual([mixed.id]);
  });
});
