import { faker } from "@faker-js/faker";
import { assert, describe, expect, vi } from "vitest";

import { todayIso } from "#lib/format.js";
import { freezeEstimates } from "#lib/gig/server/frozenEstimate.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { insertAct } from "#lib/server/actTesting.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";

vi.mock(import("#lib/travel/server/autoRoute.js"), () => ({
  updateRoutes: vi.fn<() => Promise<undefined>>(),
}));

describe("gig tools on a played gig", () => {
  test("keep the frozen estimate current when the deal changes", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2018-05-12" });
    await freezeEstimates(db, todayIso());
    const fee = faker.number.int({ min: 100, max: 2000 });

    const saved = await callAs(db, ["booking"], "set_gig_deal", {
      gigId: id,
      dealType: "fixedFee",
      fee,
    });

    assert(saved.ok);
    expect((await getGig(db, id))?.planned?.income).toBe(fee);
  });

  test("leave the frozen estimate when only the notes change", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2018-05-12" });
    await freezeEstimates(db, todayIso());
    const before = (await getGig(db, id))?.planned;

    const saved = await callAs(db, ["booking"], "update_gig", {
      id,
      notes: faker.lorem.sentence(),
    });

    assert(saved.ok);
    expect((await getGig(db, id))?.planned).toStrictEqual(before);
  });

  test("keep the frozen headcount current when a member's answer changes", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2018-05-12" });
    await freezeEstimates(db, todayIso());
    const member = await insertUser();

    const saved = await callAs(db, ["booking"], "set_answer", {
      gigId: id,
      userId: member.id,
      answer: "yes",
    });

    assert(saved.ok);
    expect((await getGig(db, id))?.planned?.people).toBe(1);
  });

  test("keep the frozen support fees current when the line-up changes", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2018-05-12" });
    await freezeEstimates(db, todayIso());
    const act = await insertAct(db);

    const saved = await callAs(db, ["booking"], "set_gig_lineup", {
      gigId: id,
      acts: [{ actId: act.id, fee: 75 }],
    });

    assert(saved.ok);
    expect((await getGig(db, id))?.planned?.support).toBe(75);
  });
});
