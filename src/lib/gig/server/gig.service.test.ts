import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { buildGigBasicsInput, buildTourInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { deleteVenue } from "#lib/venue/server/venue.service.js";

import { createGig, getGig, updateBasics, updateTimetable } from "./gig.service";
import { deleteGig } from "./gigDelete.service";

const anyId: unknown = expect.any(String);
const withId = <T extends object>(row: T) => ({ id: anyId, ...row });

describe("gig service", () => {
  test("returns a new gig as a sectioned DTO with the default timetable and backline", async ({
    db,
    insertGig,
  }) => {
    const { id, ...created } = await insertGig();

    const gig = await getGig(db, id);

    expect(gig).toStrictEqual({
      id,
      basics: {
        ...created,
        type: "club",
        notes: "",
        tourId: null,
        headlinerId: null,
        festivalId: null,
        openUntil: null,
        answerBy: null,
      },
      venue: null,
      headliner: null,
      festival: null,
      tourLeg: null,
      timetable: [
        { kind: "getin", start: "", end: "", label: "", fixed: true },
        { kind: "soundcheck", start: "", end: "", label: "", fixed: false },
        { kind: "doors", start: "", end: "", label: "", fixed: false },
        { kind: "show", start: "", end: "", label: "", fixed: false },
      ].map((row) => withId(row)),
      lineup: [],
      contacts: [],
      deal: {
        dealType: "fixedFee",
        fee: null,
        doorPercent: null,
        costs: null,
        rent: null,
        deposit: null,
        ticketPresale: null,
        ticketDoor: null,
        expectedAttendance: null,
        invoiceStatus: "open",
        gemaReported: false,
        dealNotes: "",
        presaleLinks: [],
      },
      travel: {
        distanceKm: null,
        durationMin: null,
        returnKm: null,
        returnMin: null,
        routeError: null,
        petrolPrice: null,
        dieselPrice: null,
        tolls: null,
        cars: [],
        ownTravel: false,
        passengers: [],
      },
      tech: {
        soundEngineer: null,
        houseEngineer: false,
        riderSent: false,
        techNotes: "",
        backline: [
          { name: "Drumset", provider: "unclear", note: "" },
          { name: "PA", provider: "unclear", note: "" },
        ].map((row) => withId(row)),
      },
      hospitality: { catering: false, drinks: "", buyout: null, hospitalityNotes: "" },
      accommodation: { notNeeded: false, spots: [] },
      rsvps: [],
      announcedAt: null,
      requestAnnouncedAt: null,
      answerReminderSentAt: null,
      closure: null,
      request: null,
      planned: null,
      engineerShare: null,
      settled: false,
    });
  });

  test("knows where a tour stop arrives from and whether it returns home", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const tourInput = buildTourInput();
    const tour = await createTour(db, tourInput);
    const venue = await insertVenue();
    const first = await insertGig({ date: "2026-11-01", venueId: venue.id });
    const second = await insertGig({ date: "2026-11-02" });
    const { id: firstId, ...firstBasics } = first;
    const { id: secondId, ...secondBasics } = second;
    await updateBasics(db, firstId, buildGigBasicsInput({ ...firstBasics, tourId: tour }));
    await updateBasics(db, secondId, buildGigBasicsInput({ ...secondBasics, tourId: tour }));
    const travel = { petrolPrice: null, dieselPrice: null, cars: [] };

    expect((await getGig(db, first.id))?.tourLeg).toStrictEqual({
      tour: { id: tour, ...tourInput },
      from: null,
      returnsHome: false,
      travel,
    });
    expect((await getGig(db, second.id))?.tourLeg).toStrictEqual({
      tour: { id: tour, ...tourInput },
      from: { id: first.id, title: first.title, venue: { name: venue.name, city: venue.city } },
      returnsHome: true,
      travel,
    });
    expect((await insertGig().then(({ id }) => getGig(db, id)))?.tourLeg).toBeNull();
  });

  test("returns undefined for an unknown gig", async ({ db }) => {
    const gig = await getGig(db, fakeId("gig"));

    expect(gig).toBeUndefined();
  });

  test("updates the basics and loads the venue", async ({ db, insertGig, insertVenue }) => {
    const { id } = await insertGig();
    const venue = await insertVenue();
    const basics = buildGigBasicsInput({ venueId: venue.id });

    await updateBasics(db, id, basics);
    const gig = await getGig(db, id);

    expect(gig?.basics).toStrictEqual({ ...basics, openUntil: null, status: "pending" });
    expect(gig?.venue).toStrictEqual(venue);
  });

  test("creates a gig with an answer-by date", async ({ db }) => {
    const { title, date } = buildGigBasicsInput();
    const answerBy = date;

    const id = await createGig(db, { title, date, venueId: null, answerBy });
    const gig = await getGig(db, id);

    expect(gig?.basics.answerBy).toBe(answerBy);
  });

  test("creates a gig that is already confirmed", async ({ db }) => {
    const { title, date } = buildGigBasicsInput();

    const id = await createGig(db, {
      title,
      date,
      venueId: null,
      answerBy: null,
      status: "confirmed",
    });
    const gig = await getGig(db, id);

    expect(gig?.basics).toMatchObject({ status: "confirmed", answerBy: null });
  });

  test("keeps the answer-by date when the basics leave it out", async ({ db }) => {
    const { title, date } = buildGigBasicsInput();
    const id = await createGig(db, { title, date, venueId: null, answerBy: date });
    const { answerBy: _omitted, ...basics } = buildGigBasicsInput({ date });

    await updateBasics(db, id, basics);
    const gig = await getGig(db, id);

    expect(gig?.basics.answerBy).toBe(date);
  });

  test("pulls a hidden answer-by date back to an earlier gig date", async ({ db }) => {
    const { title } = buildGigBasicsInput();
    const id = await createGig(db, {
      title,
      date: "2027-06-12",
      venueId: null,
      answerBy: "2027-05-17",
    });
    const { answerBy: _hidden, ...basics } = buildGigBasicsInput({ date: "2027-05-10" });

    await updateBasics(db, id, basics);
    const gig = await getGig(db, id);

    expect(gig?.basics.answerBy).toBe("2027-05-10");
  });

  test("clears the answer-by date", async ({ db }) => {
    const { title, date } = buildGigBasicsInput();
    const id = await createGig(db, { title, date, venueId: null, answerBy: date });

    await updateBasics(db, id, buildGigBasicsInput({ date, answerBy: null }));
    const gig = await getGig(db, id);

    expect(gig?.basics.answerBy).toBeNull();
  });

  test("keeps the gig when its venue is deleted", async ({ db, insertGig, insertVenue, root }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });

    await deleteVenue(db, root, venue.id);
    const gig = await getGig(db, id);

    expect(gig?.basics.venueId).toBeNull();
    expect(gig?.venue).toBeNull();
  });

  test("saves the basics without a venue deleted meanwhile", async ({
    db,
    insertGig,
    insertVenue,
    root,
  }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    await deleteVenue(db, root, venue.id);
    const basics = buildGigBasicsInput({ venueId: venue.id });

    const found = await updateBasics(db, id, basics);
    const gig = await getGig(db, id);

    expect(found).toBe("saved");
    expect(gig?.basics).toMatchObject({ title: basics.title, venueId: null });
  });

  test("replaces the timetable in the given order", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const entries = [
      { kind: "departure", start: "14:00", end: "", label: faker.location.street(), fixed: false },
      { kind: "getin", start: "17:00", end: "", label: "", fixed: true },
    ] as const;

    await updateTimetable(db, id, [...entries]);
    const gig = await getGig(db, id);

    expect(gig?.timetable).toStrictEqual(entries.map((row) => withId(row)));
  });

  test("reads a timetable stored out of order sorted by start time", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const show = { kind: "show", start: "21:00", end: "", label: "", fixed: false } as const;
    const getin = { kind: "getin", start: "16:00", end: "", label: "", fixed: true } as const;

    await updateTimetable(db, id, [show, getin]);
    const gig = await getGig(db, id);

    expect(gig?.timetable).toStrictEqual([withId(getin), withId(show)]);
  });

  test("clears the timetable", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await updateTimetable(db, id, []);
    const gig = await getGig(db, id);

    expect(gig?.timetable).toStrictEqual([]);
  });

  test("deletes a gig", async ({ db, insertGig, root }) => {
    const { id } = await insertGig();

    await deleteGig(db, root, id);
    const gig = await getGig(db, id);

    expect(gig).toBeUndefined();
  });
});
