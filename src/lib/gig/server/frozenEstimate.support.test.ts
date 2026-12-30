import { describe, expect } from "vitest";

import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import { toDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";

import { freezeEstimates, keepingEstimateCurrent } from "./frozenEstimate.service";
import { getGig } from "./gig.service";
import { updateLineup } from "./lineup.service";

const today = "2026-11-29";
const day = toDay(today);
const yesterday = "2026-11-28";

describe("freezing the support fees", () => {
  test("stamps the sum of the line-up's fees", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    const glasgarten = await insertAct(db);
    const nachtfalter = await insertAct(db);
    await updateLineup(db, id, [
      buildSupportActInput({ actId: glasgarten.id, fee: 100.1 }),
      buildSupportActInput({ actId: nachtfalter.id, fee: 49.95 }),
    ]);

    await freezeEstimates(db, day);
    const gig = await getGig(db, id);

    expect(gig?.planned?.support).toBe(150.05);
  });

  test("stamps no support fee for a line-up without fees", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    const act = await insertAct(db);
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: null })]);

    await freezeEstimates(db, day);
    const gig = await getGig(db, id);

    expect(gig?.planned).toMatchObject({ support: null });
  });

  test("stamps the support fees again when the line-up changes", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await freezeEstimates(db, day);
    const act = await insertAct(db);

    await keepingEstimateCurrent(db, id, () =>
      updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: 75 })]),
    );
    const gig = await getGig(db, id);

    expect(gig?.planned?.support).toBe(75);
  });

  test("drops the support fees when the line-up is cleared", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    const act = await insertAct(db);
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: 75 })]);
    await freezeEstimates(db, day);

    await keepingEstimateCurrent(db, id, () => updateLineup(db, id, []));
    const gig = await getGig(db, id);

    expect(gig?.planned).toMatchObject({ support: null });
  });
});
