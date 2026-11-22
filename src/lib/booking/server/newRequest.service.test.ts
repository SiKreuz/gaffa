import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";

import type { NewRequestInput } from "../booking.schema";
import { createRequests } from "./newRequest.service";

const today = "2027-02-10";

function buildNewRequestInput(overrides: Partial<NewRequestInput> = {}): NewRequestInput {
  return {
    to: "venue",
    title: "",
    venueName: faker.company.name(),
    actName: "",
    contactId: null,
    dates: ["2027-05-01"],
    dealType: "fixedFee",
    fee: null,
    followUpWeeks: 2,
    note: "",
    ...overrides,
  };
}

async function requestedGigs(db: Db, ids: readonly string[]) {
  const gigs = await Promise.all(ids.map((id) => getGig(db, id)));
  return gigs.map((gig) => {
    assert(gig);
    return gig;
  });
}

describe("new request service", () => {
  test("creates one request per date, asked today by the user", async ({
    db,
    insertVenue,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const input = buildNewRequestInput({
      venueName: venue.name,
      dates: ["2027-05-01", "2027-05-08"],
    });

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const gigs = await requestedGigs(db, ids);

    expect(gigs.map((gig) => gig.basics.date)).toStrictEqual(["2027-05-01", "2027-05-08"]);
    expect(gigs.map((gig) => gig.basics.status)).toStrictEqual(["requested", "requested"]);
    expect(gigs.map((gig) => gig.basics.venueId)).toStrictEqual([venue.id, venue.id]);
    expect(gigs[0]?.request).toStrictEqual({
      requestedAt: today,
      requestedBy: user.name,
      followUpOn: "2027-02-24",
      outcome: null,
      to: "venue",
      venueToldAt: null,
      venueAcceptedAt: null,
    });
  });

  test("names the gig after the venue when no name is given", async ({ db, insertUser }) => {
    const user = await insertUser();
    const input = buildNewRequestInput();

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const [gig] = await requestedGigs(db, ids);

    expect(gig?.basics.title).toBe(input.venueName);
  });

  test("gives every date the typed name", async ({ db, insertUser }) => {
    const user = await insertUser();
    const title = faker.music.songName();
    const input = buildNewRequestInput({ title, dates: ["2027-05-01", "2027-05-08"] });

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const gigs = await requestedGigs(db, ids);

    expect(gigs.map((gig) => gig.basics.title)).toStrictEqual([title, title]);
  });

  test("stores the deal, the asked fee and the note on each gig", async ({ db, insertUser }) => {
    const user = await insertUser();
    const fee = faker.number.int({ min: 100, max: 3000 });
    const note = faker.lorem.sentence();
    const input = buildNewRequestInput({ dealType: "doorDeal", fee, note });

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const [gig] = await requestedGigs(db, ids);

    expect(gig?.deal).toMatchObject({ dealType: "doorDeal", fee });
    expect(gig?.basics.notes).toBe(note);
    expect(gig?.basics.answerBy).toBeNull();
  });

  test.for([
    { weeks: 1, followUpOn: "2027-02-17" },
    { weeks: 4, followUpOn: "2027-02-20" },
  ] as const)(
    "follows up after $weeks weeks on $followUpOn, never after the gig",
    async ({ weeks, followUpOn }, { db, insertUser }) => {
      const user = await insertUser();
      const input = buildNewRequestInput({ dates: ["2027-02-20"], followUpWeeks: weeks });

      const ids = await createRequests(db, input, { userId: user.id, today });
      assert(Array.isArray(ids));
      const [gig] = await requestedGigs(db, ids);

      expect(gig?.request?.followUpOn).toBe(followUpOn);
    },
  );

  test("creates a venue typed by a new name", async ({ db, insertUser }) => {
    const user = await insertUser();
    const input = buildNewRequestInput();

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const [gig] = await requestedGigs(db, ids);

    expect(gig?.venue?.name).toBe(input.venueName);
    expect(gig?.basics.title).toBe(input.venueName);
  });

  test("links the asked contact as booker on each gig", async ({
    db,
    insertVenue,
    insertContact,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const asked = await insertContact({ venueId: venue.id, roles: ["onSite"] });
    const tech = await insertContact({ venueId: venue.id, roles: ["tech"] });
    const user = await insertUser();
    const input = buildNewRequestInput({
      venueName: venue.name,
      contactId: asked.id,
      dates: ["2027-05-01", "2027-05-08"],
    });

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const gigs = await requestedGigs(db, ids);

    for (const gig of gigs) {
      const roles = new Map(gig.contacts.map((link) => [link.contact.id, link.roles]));
      expect(roles).toStrictEqual(
        new Map([
          [asked.id, ["booker", "onSite"]],
          [tech.id, ["tech"]],
        ]),
      );
    }
  });

  test("creates nothing when a date lies in the past", async ({ db, insertUser }) => {
    const user = await insertUser();
    const input = buildNewRequestInput({ dates: ["2027-05-01", "2027-02-09"] });

    const ids = await createRequests(db, input, { userId: user.id, today });
    const gigs = await db.orm.Gig.select("id").all();

    expect(ids).toBe("pastDate");
    expect(gigs).toStrictEqual([]);
  });

  test("creates nothing for a contact of another venue", async ({
    db,
    insertVenue,
    insertContact,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const elsewhere = await insertContact();
    const user = await insertUser();
    const input = buildNewRequestInput({ venueName: venue.name, contactId: elsewhere.id });

    const ids = await createRequests(db, input, { userId: user.id, today });
    const gigs = await db.orm.Gig.select("id").all();

    expect(ids).toBe("foreignContact");
    expect(gigs).toStrictEqual([]);
  });

  test("creates neither venue nor gig for a contact with a new venue name", async ({
    db,
    insertContact,
    insertUser,
  }) => {
    const contact = await insertContact();
    const user = await insertUser();
    const venuesBefore = await db.orm.Venue.select("id").all();
    const input = buildNewRequestInput({ contactId: contact.id });

    const ids = await createRequests(db, input, { userId: user.id, today });
    const venues = await db.orm.Venue.select("id").all();
    const gigs = await db.orm.Gig.select("id").all();

    expect(ids).toBe("foreignContact");
    expect(venues).toStrictEqual(venuesBefore);
    expect(gigs).toStrictEqual([]);
  });

  test("makes the asked contact the only booker on each gig", async ({
    db,
    insertVenue,
    insertContact,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const asked = await insertContact({ venueId: venue.id, roles: [] });
    const usual = await insertContact({ venueId: venue.id, roles: ["booker", "tech"] });
    const user = await insertUser();
    const input = buildNewRequestInput({ venueName: venue.name, contactId: asked.id });

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const [gig] = await requestedGigs(db, ids);
    assert(gig);
    const roles = new Map(gig.contacts.map((link) => [link.contact.id, link.roles]));

    expect(roles).toStrictEqual(
      new Map([
        [asked.id, ["booker"]],
        [usual.id, ["tech"]],
      ]),
    );
  });

  test("names no booker without an asked contact", async ({
    db,
    insertVenue,
    insertContact,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const usual = await insertContact({ venueId: venue.id, roles: ["booker", "tech"] });
    const user = await insertUser();
    const input = buildNewRequestInput({ venueName: venue.name });

    const ids = await createRequests(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const [gig] = await requestedGigs(db, ids);

    expect(gig?.contacts.map((link) => [link.contact.id, link.roles])).toStrictEqual([
      [usual.id, ["tech"]],
    ]);
  });
});
