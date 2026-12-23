import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { toDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { listOptions } from "./booking.service";
import { closeRequest, followedUp, markVenueTold } from "./request.service";

const today = "2027-02-10";
const day = toDay(today);
const date = "2027-05-01";

describe("request service", () => {
  test("shows who asked the venue and when", async ({ db, insertGig, insertUser }) => {
    const user = await insertUser();
    const { id } = await insertGig({
      status: "requested",
      requestedAt: "2027-02-01",
      followUpOn: "2027-02-15",
      requestedById: user.id,
    });

    const gig = await getGig(db, id);

    expect(gig?.request).toStrictEqual({
      requestedAt: "2027-02-01",
      requestedBy: user.name,
      followUpOn: "2027-02-15",
      outcome: null,
      to: null,
      venueToldAt: null,
      venueAcceptedAt: null,
    });
  });

  test("lists a closed request with its note", async ({ db, insertGig, insertUser }) => {
    const user = await insertUser();
    const { id } = await insertGig({ status: "requested", date });
    const note = faker.lorem.sentence();
    await closeRequest(db, { id, outcome: "venueDeclined", note, userId: user.id });

    const [option] = await listOptions(db, { petrolPrice: 1.8, dieselPrice: 1.7 }, day);

    expect(option?.note).toBe(note);
  });

  test("shows no request for a gig nobody asked for", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "pending" });

    const gig = await getGig(db, id);

    expect(gig?.request).toBeNull();
  });

  test.for([
    { followUpOn: "2027-02-06", moved: "2027-02-17" },
    { followUpOn: "2027-02-12", moved: "2027-02-19" },
    { followUpOn: "2027-04-28", moved: date },
  ])(
    "moves a follow-up on $followUpOn to $moved",
    async ({ followUpOn, moved }, { db, insertGig }) => {
      const { id } = await insertGig({ status: "requested", date, followUpOn });

      const result = await followedUp(db, id, day);
      const gig = await getGig(db, id);

      expect(result).toBe("changed");
      expect(gig?.request?.followUpOn).toBe(moved);
    },
  );

  test("clears the follow-up when nothing is left before the gig", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "requested", date: today, followUpOn: today });

    const result = await followedUp(db, id, day);
    const gig = await getGig(db, id);

    expect(result).toBe("changed");
    expect(gig?.request?.followUpOn).toBeNull();
  });

  test("refuses a follow-up once the gig date has passed", async ({ db, insertGig }) => {
    const { id } = await insertGig({
      status: "requested",
      date: "2027-02-09",
      followUpOn: "2027-02-01",
    });

    const result = await followedUp(db, id, day);

    expect(result).toBe("notAllowed");
  });

  test("follows up only while the venue has not answered", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "pending", date, requestedAt: "2027-02-01" });

    const result = await followedUp(db, id, day);

    expect(result).toBe("notAllowed");
  });

  test("reports a follow-up on an unknown gig", async ({ db }) => {
    const result = await followedUp(db, fakeId("gig"), day);

    expect(result).toBe("notFound");
  });

  test.for(["requested", "pending"] as const)(
    "closes a %s request with its outcome and note",
    async (status, { db, insertGig, insertUser }) => {
      const { id } = await insertGig({ status, requestedAt: "2027-02-01" });
      const user = await insertUser();
      const note = faker.lorem.sentence();

      const result = await closeRequest(db, {
        id,
        outcome: "venueDeclined",
        note,
        userId: user.id,
      });
      const gig = await getGig(db, id);

      expect(result).toBe("changed");
      expect(gig?.basics.status).toBe("declined");
      expect(gig?.closure).toMatchObject({ by: user.name, reason: note });
      expect(gig?.request?.outcome).toBe("venueDeclined");
    },
  );

  test.for([
    { status: "pending", requestedAt: null },
    { status: "confirmed", requestedAt: "2027-02-01" },
    { status: "declined", requestedAt: "2027-02-01" },
  ] as const)(
    "refuses to close a $status gig requested on $requestedAt",
    async ({ status, requestedAt }, { db, insertGig, insertUser }) => {
      const { id } = await insertGig({ status, requestedAt });
      const user = await insertUser();

      const result = await closeRequest(db, {
        id,
        outcome: "withdrawn",
        note: "",
        userId: user.id,
      });

      expect(result).toBe("notAllowed");
    },
  );

  test("reports closing an unknown gig", async ({ db, insertUser }) => {
    const user = await insertUser();
    const change = { outcome: "noAnswer", note: "", userId: user.id } as const;

    const result = await closeRequest(db, { id: fakeId("gig"), ...change });

    expect(result).toBe("notFound");
  });

  test("remembers when the venue was told, once", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "declined", requestedAt: "2027-02-01" });
    await markVenueTold(db, id);
    const first = (await getGig(db, id))?.request?.venueToldAt;

    const found = await markVenueTold(db, id);
    const gig = await getGig(db, id);

    assert(first);

    expect(found).toBe(true);
    expect(gig?.request?.venueToldAt).toStrictEqual(first);
  });

  test("reports telling the venue of an unknown gig", async ({ db }) => {
    const found = await markVenueTold(db, fakeId("gig"));

    expect(found).toBe(false);
  });
});
