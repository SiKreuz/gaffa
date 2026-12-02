import { assert, describe, expect, vi } from "vitest";

import type { NewRequestInput } from "#lib/booking/booking.schema.js";
import { createFestivalRequest } from "#lib/booking/server/festivalRequest.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import type { User } from "#lib/user/user.types.js";

vi.mock(import("#lib/travel/server/autoRoute.js"), () => ({
  updateRoutes: vi.fn<() => Promise<undefined>>(),
}));

const call = (db: Db, name: string, args: object) => callAs(db, ["booking"], name, args);

async function openFestivalRequest(db: Db, user: Pick<User, "id">): Promise<GigId> {
  const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
  const request = {
    to: "festival",
    title: "",
    venueId: null,
    actId: null,
    festivalId: festival.id,
    contactId: null,
    dates: [],
    dealType: "fixedFee",
    fee: null,
    followUpWeeks: 2,
    note: "",
  } satisfies NewRequestInput;
  const created = await createFestivalRequest(db, request, {
    userId: user.id,
    today: "2027-02-10",
  });
  assert(Array.isArray(created));
  const [id] = created;
  assert(id !== undefined);
  return id;
}

describe("update_gig and a festival request's open day", () => {
  test("opens a fixed day across the festival again", async ({ db, insertUser }) => {
    const id = await openFestivalRequest(db, await insertUser());
    await call(db, "update_gig", { id, date: "2027-06-12" });

    const saved = await call(db, "update_gig", { id, dayOpen: true });

    assert(saved.ok);
    expect((await getGig(db, id))?.basics).toMatchObject({
      date: "2027-06-11",
      openUntil: "2027-06-13",
    });
  });

  test("fixes an open day to the first festival day", async ({ db, insertUser }) => {
    const id = await openFestivalRequest(db, await insertUser());

    const saved = await call(db, "update_gig", { id, dayOpen: false });

    assert(saved.ok);
    expect((await getGig(db, id))?.basics).toMatchObject({ date: "2027-06-11", openUntil: null });
  });

  test("keeps the open day when other fields change", async ({ db, insertUser }) => {
    const id = await openFestivalRequest(db, await insertUser());

    const saved = await call(db, "update_gig", { id, notes: "Mail an Booking" });

    assert(saved.ok);
    expect((await getGig(db, id))?.basics.openUntil).toBe("2027-06-13");
  });

  test("refuses to open the day of a gig that is no festival request", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig({ status: "confirmed" });

    const saved = await call(db, "update_gig", { id, dayOpen: true });

    assert(!saved.ok);
    expect(saved.error).toContain("festival request");
  });
});
