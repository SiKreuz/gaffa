import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import type { ActId, UserId, VenueId } from "#lib/ids.js";
import { insertAct, insertActContact } from "#lib/server/actTesting.js";
import type { Db } from "#lib/server/db.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import type { NewRequestInput } from "../booking.schema";
import { listOptions } from "./booking.service";
import { createRequests } from "./newRequest.service";

const today = "2027-02-10";

function buildBandRequestInput(
  actId: ActId | null,
  overrides: Partial<NewRequestInput> = {},
): NewRequestInput {
  return {
    to: "act",
    title: "",
    venueId: null,
    actId,
    festivalId: null,
    contactId: null,
    dates: [{ date: "2027-05-01", venueId: null }],
    dealType: "fixedFee",
    fee: null,
    followUpWeeks: 2,
    note: "",
    ...overrides,
  };
}

function toVenue(venueId: VenueId): NewRequestInput {
  return buildBandRequestInput(null, {
    to: "venue",
    venueId,
    dates: [{ date: "2027-05-01", venueId }],
  });
}

async function requested(db: Db, input: NewRequestInput, userId: UserId) {
  const ids = await createRequests(db, input, { userId, today });
  assert(Array.isArray(ids));
  const gigs = await Promise.all(ids.map((id) => getGig(db, id)));
  return gigs.map((gig) => {
    assert(gig);
    return gig;
  });
}

describe("new request to a band", () => {
  test("creates a support gig per date with the band as headliner and no venue", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const input = buildBandRequestInput(act.id, {
      dates: [
        { date: "2027-05-01", venueId: null },
        { date: "2027-05-08", venueId: null },
      ],
    });

    const gigs = await requested(db, input, user.id);

    expect(gigs.map((gig) => gig.basics)).toMatchObject([
      { date: "2027-05-01", status: "requested", type: "support", venueId: null },
      { date: "2027-05-08", status: "requested", type: "support", venueId: null },
    ]);
    expect(gigs.map((gig) => gig.headliner)).toStrictEqual([
      { id: act.id, name: act.name },
      { id: act.id, name: act.name },
    ]);
  });

  test("titles the gig Support plus the band when no name is given", async ({ db, insertUser }) => {
    const user = await insertUser();
    const act = await insertAct(db, { name: "Mondfabrik" });
    const input = buildBandRequestInput(act.id);

    const [gig] = await requested(db, input, user.id);

    expect(gig?.basics.title).toBe("Support Mondfabrik");
  });

  test("keeps a typed name", async ({ db, insertUser }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const title = faker.music.songName();

    const [gig] = await requested(db, buildBandRequestInput(act.id, { title }), user.id);

    expect(gig?.basics.title).toBe(title);
  });

  test("creates neither band nor gig for an unknown band", async ({ db, insertUser }) => {
    const user = await insertUser();
    const input = buildBandRequestInput(fakeId("act"));

    const ids = await createRequests(db, input, { userId: user.id, today });
    const acts = await db.orm.Act.select("id").all();
    const gigs = await db.orm.Gig.select("id").all();

    expect(ids).toBe("unknownAct");
    expect(acts).toStrictEqual([]);
    expect(gigs).toStrictEqual([]);
  });

  test("creates nothing when one date names an unknown venue", async ({
    db,
    insertUser,
    insertVenue,
  }) => {
    const user = await insertUser();
    const venue = await insertVenue();
    const act = await insertAct(db);
    const input = buildBandRequestInput(act.id, {
      dates: [
        { date: "2027-05-01", venueId: venue.id },
        { date: "2027-05-08", venueId: fakeId("venue") },
      ],
    });

    const ids = await createRequests(db, input, { userId: user.id, today });
    const gigs = await db.orm.Gig.select("id").all();

    expect(ids).toBe("unknownVenue");
    expect(gigs).toStrictEqual([]);
  });

  test("gives each date its own venue, or none", async ({ db, insertUser, insertVenue }) => {
    const user = await insertUser();
    const first = await insertVenue();
    const third = await insertVenue();
    const act = await insertAct(db);
    const input = buildBandRequestInput(act.id, {
      dates: [
        { date: "2027-05-01", venueId: first.id },
        { date: "2027-05-02", venueId: null },
        { date: "2027-05-04", venueId: third.id },
      ],
    });

    const gigs = await requested(db, input, user.id);

    expect(gigs.map((gig) => gig.basics.venueId)).toStrictEqual([first.id, null, third.id]);
    expect(gigs.map((gig) => gig.basics.title)).toStrictEqual(
      Array.from({ length: 3 }, () => `Support ${act.name}`),
    );
  });

  test("links the band's contacts and makes the asked one the booker", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const asked = await insertActContact(db, { actId: act.id, roles: [] });
    const usual = await insertActContact(db, { actId: act.id, roles: ["booker", "tech"] });
    const input = buildBandRequestInput(act.id, { contactId: asked.id });

    const [gig] = await requested(db, input, user.id);

    expect(new Map(gig?.contacts.map((link) => [link.contact.id, link.roles]))).toStrictEqual(
      new Map([
        [asked.id, ["booker"]],
        [usual.id, ["tech"]],
      ]),
    );
  });

  test("leaves no booker when the general address was asked", async ({ db, insertUser }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const usual = await insertActContact(db, { actId: act.id, roles: ["booker"] });
    const input = buildBandRequestInput(act.id);

    const [gig] = await requested(db, input, user.id);

    expect(gig?.contacts).toMatchObject([{ roles: [], contact: { id: usual.id } }]);
  });

  test("creates nothing for a contact of another band", async ({ db, insertUser }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const foreign = await insertActContact(db);
    const input = buildBandRequestInput(act.id, { contactId: foreign.id });

    const ids = await createRequests(db, input, { userId: user.id, today });
    const gigs = await db.orm.Gig.select("id").all();

    expect(ids).toBe("foreignContact");
    expect(gigs).toStrictEqual([]);
  });

  test("creates nothing for a contact of the venue", async ({
    db,
    insertUser,
    insertVenue,
    insertContact,
  }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const venue = await insertVenue();
    const foreign = await insertContact({ venueId: venue.id });
    const input = buildBandRequestInput(act.id, {
      dates: [{ date: "2027-05-01", venueId: venue.id }],
      contactId: foreign.id,
    });

    const ids = await createRequests(db, input, { userId: user.id, today });
    const gigs = await db.orm.Gig.select("id").all();

    expect(ids).toBe("foreignContact");
    expect(gigs).toStrictEqual([]);
  });

  test("lists the request with the band and the asked contact", async ({ db, insertUser }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const asked = await insertActContact(db, { actId: act.id });
    const input = buildBandRequestInput(act.id, { contactId: asked.id });
    await createRequests(db, input, { userId: user.id, today });

    const options = await listOptions(db, { petrolPrice: 1.8, dieselPrice: 1.7 }, today);

    expect(options).toMatchObject([
      { to: "act", act: { id: act.id, name: act.name }, venue: null, contact: asked.name },
    ]);
  });

  test("gives a request to a venue no headliner", async ({ db, insertUser, insertVenue }) => {
    const user = await insertUser();
    const venue = await insertVenue();
    const input = toVenue(venue.id);

    const [gig] = await requested(db, input, user.id);

    expect(gig?.headliner).toBeNull();
    expect(gig?.basics.type).toBe("club");
  });

  test("stays a request to the band when the headliner is removed later", async ({
    db,
    insertUser,
  }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const [before] = await requested(db, buildBandRequestInput(act.id), user.id);
    assert(before);

    await updateBasics(db, before.id, buildGigBasicsInput({ type: "club", date: "2027-05-01" }));
    const gig = await getGig(db, before.id);

    expect(gig?.headliner).toBeNull();
    expect(gig?.request?.to).toBe("act");
  });

  test("stays a request to the venue when a headliner is set later", async ({
    db,
    insertUser,
    insertVenue,
  }) => {
    const user = await insertUser();
    const venue = await insertVenue();
    const act = await insertAct(db);
    const input = toVenue(venue.id);
    const [before] = await requested(db, input, user.id);
    assert(before);

    await updateBasics(
      db,
      before.id,
      buildGigBasicsInput({ type: "support", headlinerId: act.id, venueId: venue.id }),
    );
    const gig = await getGig(db, before.id);

    expect(gig?.headliner?.id).toBe(act.id);
    expect(gig?.request?.to).toBe("venue");
  });
});
