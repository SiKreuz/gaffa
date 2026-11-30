import { faker } from "@faker-js/faker";
import { assert, describe, expect, vi } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import { insertAct } from "#lib/server/actTesting.js";
import type { Db } from "#lib/server/db.js";
import { callAs, createdId } from "#lib/server/mcpTesting.js";
import { buildVenueInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { createVenue } from "#lib/venue/server/venue.service.js";

vi.mock(import("#lib/travel/server/autoRoute.js"), () => ({
  updateRoutes: vi.fn<() => Promise<undefined>>(),
}));

const call = (db: Db, name: string, args: object) => callAs(db, ["booking"], name, args);

describe("gig tools", () => {
  test("creates a past gig with its type, deal and line-up", async ({ db }) => {
    const venueId = await createVenue(db, buildVenueInput());
    const act = await insertAct(db);
    const fee = faker.number.int({ min: 100, max: 2000 });

    const created = await call(db, "create_gig", {
      date: "2018-05-12",
      venueId,
      type: "headliner",
      deal: { dealType: "fixedFee", fee },
      lineup: [{ actId: act.id, stageTime: "20:00", fee: 150 }],
    });

    assert(created.ok);
    const gig = await getGig(db, createdId(gigIdSchema, created.data));
    expect(gig?.basics).toMatchObject({
      date: "2018-05-12",
      status: "confirmed",
      type: "headliner",
    });
    expect(gig?.deal).toMatchObject({ dealType: "fixedFee", fee });
    expect(gig?.lineup).toMatchObject([{ actId: act.id, stageTime: "20:00", fee: 150 }]);
  });

  test("refuses a gig without venue and title", async ({ db }) => {
    const created = await call(db, "create_gig", { date: "2018-05-12" });

    expect(created.ok).toBe(false);
  });

  test("changes only the given basics", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const before = await getGig(db, id);
    const notes = faker.lorem.sentence();

    const saved = await call(db, "update_gig", { id, notes });

    assert(saved.ok);
    expect((await getGig(db, id))?.basics).toStrictEqual({ ...before?.basics, notes });
  });

  test("refuses a line-up with an unknown band", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await call(db, "set_gig_lineup", { gigId: id, acts: [{ actId: fakeId("act") }] });

    assert(!saved.ok);
    expect(saved.error).toContain("find_acts");
  });

  test("finds gigs by date range, newest first", async ({ db, insertGig }) => {
    const early = await insertGig({ date: "2017-03-04" });
    const late = await insertGig({ date: "2017-09-01" });
    await insertGig({ date: "2019-03-04" });

    const found = await call(db, "find_gigs", { from: "2017-01-01", to: "2017-12-31" });

    assert(found.ok);
    expect(found.data).toMatchObject({
      total: 2,
      truncated: false,
      results: [{ id: late.id }, { id: early.id }],
    });
  });

  test("names a support gig after its headliner", async ({ db }) => {
    const act = await insertAct(db);

    const created = await call(db, "create_gig", {
      date: "2016-02-20",
      type: "support",
      headlinerId: act.id,
    });

    assert(created.ok);
    const gig = await getGig(db, createdId(gigIdSchema, created.data));
    expect(gig?.basics).toMatchObject({ title: `Support ${act.name}`, headlinerId: act.id });
  });

  test("refuses unknown ids instead of dropping them", async ({ db }) => {
    const created = await call(db, "create_gig", {
      date: "2016-02-20",
      title: faker.word.words(2),
      tourId: fakeId("tour"),
    });

    assert(!created.ok);
    expect(created.error).toContain("tourId");
  });

  test("keeps the venue when an update names an unknown one", async ({ db, insertGig }) => {
    const venueId = await createVenue(db, buildVenueInput());
    const { id } = await insertGig({ venueId });

    const saved = await call(db, "update_gig", { id, venueId: fakeId("venue") });

    expect(saved.ok).toBe(false);
    expect((await getGig(db, id))?.basics.venueId).toBe(venueId);
  });

  test("moves a gig before its stored answer-by date", async ({ db, insertGig }) => {
    const { id } = await insertGig({ date: "2030-06-20", answerBy: "2030-06-10" });

    const saved = await call(db, "update_gig", { id, date: "2030-06-01" });

    assert(saved.ok);
    expect((await getGig(db, id))?.basics.date).toBe("2030-06-01");
  });

  test("reports a gig that saved only in part as an error with its id", async ({ db }) => {
    const created = await call(db, "create_gig", {
      date: "2016-02-20",
      title: faker.word.words(2),
      lineup: [{ actId: fakeId("act") }],
    });

    assert(!created.ok);
    expect(created.error).toMatch(/created.*find_acts/u);
  });
});
