import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildGigBasicsInput, buildTourInput, test } from "#lib/server/testing.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { deleteVenue } from "#lib/venue/server/venue.service.js";

import {
  deleteGig,
  getGig,
  linkContact,
  unlinkContact,
  updateBasics,
  updateLineup,
  updateTimetable,
} from "./gig.service";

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
      basics: { ...created, type: "club", notes: "", tourId: null },
      venue: null,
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
        petrolPrice: null,
        dieselPrice: null,
        tolls: null,
        cars: [],
        ownTravel: false,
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
      accommodation: {
        accommodationType: null,
        accommodationName: "",
        accommodationAddress: "",
        accommodationLink: "",
        beds: null,
        checkIn: "",
        breakfast: false,
        accommodationPaid: false,
        accommodationNotes: "",
      },
      rsvps: [],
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
    const gig = await getGig(db, faker.string.uuid());

    expect(gig).toBeUndefined();
  });

  test("updates the basics and loads the venue", async ({ db, insertGig, insertVenue }) => {
    const { id } = await insertGig();
    const venue = await insertVenue();
    const basics = buildGigBasicsInput({ venueId: venue.id, status: "confirmed" });

    await updateBasics(db, id, basics);
    const gig = await getGig(db, id);

    expect(gig?.basics).toStrictEqual(basics);
    expect(gig?.venue).toStrictEqual(venue);
  });

  test("keeps the gig when its venue is deleted", async ({ db, insertGig, insertVenue }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });

    await deleteVenue(db, venue.id);
    const gig = await getGig(db, id);

    expect(gig?.basics.venueId).toBeNull();
    expect(gig?.venue).toBeNull();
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

  test("clears the timetable", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await updateTimetable(db, id, []);
    const gig = await getGig(db, id);

    expect(gig?.timetable).toStrictEqual([]);
  });

  test("replaces the lineup", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const acts = [
      {
        name: faker.music.artist(),
        link: faker.internet.url(),
        contact: faker.person.fullName(),
        stageTime: "20:00",
        sharesBackline: true,
      },
      {
        name: faker.music.artist(),
        link: "",
        contact: "",
        stageTime: "19:00",
        sharesBackline: false,
      },
    ];

    await updateLineup(db, id, acts);
    await updateLineup(db, id, acts);
    const gig = await getGig(db, id);

    expect(gig?.lineup).toStrictEqual(acts.map((row) => withId(row)));
  });

  test("links and unlinks contacts", async ({ db, insertGig, insertContact }) => {
    const { id } = await insertGig();
    const contact = await insertContact();
    const roles = ["Booker", "Technik"];
    await linkContact(db, id, { contactId: contact.id, roles: [faker.person.jobTitle()] });
    await linkContact(db, id, { contactId: contact.id, roles });

    expect((await getGig(db, id))?.contacts).toMatchObject([
      { roles, contact: { name: contact.name } },
    ]);
    await unlinkContact(db, id, contact.id);
    expect((await getGig(db, id))?.contacts).toStrictEqual([]);
  });

  test("loads linked contacts by name as DTOs", async ({ db, insertGig, insertContact }) => {
    const { id } = await insertGig();
    const zoe = await insertContact({ name: "zoe" });
    const anna = await insertContact({ name: "Anna" });
    const roles = [faker.person.jobTitle()];
    await linkContact(db, id, { contactId: zoe.id, roles });
    await linkContact(db, id, { contactId: anna.id, roles: [] });
    const summary = ({
      id: contactId,
      name,
      company,
      phone,
      email,
      roles: defaults,
    }: typeof zoe) => ({
      id: contactId,
      name,
      company,
      phone,
      email,
      roles: defaults,
    });

    const gig = await getGig(db, id);

    expect(gig?.contacts).toStrictEqual([
      { roles: [], contact: summary(anna) },
      { roles, contact: summary(zoe) },
    ]);
  });

  test("deletes a gig", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await deleteGig(db, id);
    const gig = await getGig(db, id);

    expect(gig).toBeUndefined();
  });
});
