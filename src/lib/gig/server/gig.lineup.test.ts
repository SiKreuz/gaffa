import { describe, expect } from "vitest";

import { deleteAct, getAct, listActs } from "#lib/act/server/act.service.js";
import type { ActId } from "#lib/ids.js";
import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { getGig } from "./gig.service";
import { updateLineup } from "./lineup.service";

const anyId: unknown = expect.any(String);

async function supportedIds(db: Parameters<typeof getAct>[0], actId: ActId) {
  const act = await getAct(db, actId);
  return act?.supported.map((gig) => gig.id);
}

describe("lineup rows and acts", () => {
  test("shows each row with the name and link of its act", async ({ db, insertGig }) => {
    const glasgarten = await insertAct(db);
    const nachtfalter = await insertAct(db);
    const { id } = await insertGig();

    await updateLineup(db, id, [
      buildSupportActInput({
        actId: glasgarten.id,
        stageTime: "20:00",
        sharesBackline: true,
        fee: 150.5,
      }),
      buildSupportActInput({
        actId: nachtfalter.id,
        stageTime: "19:00",
        sharesBackline: false,
        fee: null,
      }),
    ]);
    const gig = await getGig(db, id);

    expect(gig?.lineup).toStrictEqual([
      {
        id: anyId,
        actId: glasgarten.id,
        name: glasgarten.name,
        link: glasgarten.link,
        stageTime: "20:00",
        sharesBackline: true,
        fee: 150.5,
      },
      {
        id: anyId,
        actId: nachtfalter.id,
        name: nachtfalter.name,
        link: nachtfalter.link,
        stageTime: "19:00",
        sharesBackline: false,
        fee: null,
      },
    ]);
  });

  test("replaces the support fees with the rows of the next save", async ({ db, insertGig }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: 200 })]);

    await updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: 80 })]);
    const gig = await getGig(db, id);

    expect(gig?.lineup.map((row) => row.fee)).toStrictEqual([80]);
  });

  test("refuses an unknown act and keeps the rows and acts as they were", async ({
    db,
    insertGig,
  }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id })]);

    const saved = await updateLineup(db, id, [
      buildSupportActInput({ actId: act.id }),
      buildSupportActInput({ actId: fakeId("act") }),
    ]);
    const gig = await getGig(db, id);
    const acts = await listActs(db);

    expect(saved).toBe("unknownAct");
    expect(gig?.lineup.map((row) => row.actId)).toStrictEqual([act.id]);
    expect(acts.map(({ id: actId }) => actId)).toStrictEqual([act.id]);
  });

  test("moves the row to another act when another one is picked", async ({ db, insertGig }) => {
    const first = await insertAct(db);
    const second = await insertAct(db);
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ actId: first.id })]);

    await updateLineup(db, id, [buildSupportActInput({ actId: second.id })]);

    expect(await supportedIds(db, first.id)).toStrictEqual([]);
    expect(await supportedIds(db, second.id)).toStrictEqual([id]);
  });

  test("replaces the rows on every save", async ({ db, insertGig }) => {
    const acts = [await insertAct(db), await insertAct(db)];
    const { id } = await insertGig();
    const rows = acts.map((act) => buildSupportActInput({ actId: act.id }));

    await updateLineup(db, id, rows);
    await updateLineup(db, id, rows);
    const gig = await getGig(db, id);

    expect(gig?.lineup.map((row) => row.actId)).toStrictEqual(acts.map((act) => act.id));
  });

  test("lists a gig once on the act's page when the act plays twice", async ({ db, insertGig }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();

    await updateLineup(db, id, [
      buildSupportActInput({ actId: act.id }),
      buildSupportActInput({ actId: act.id }),
    ]);

    expect(await supportedIds(db, act.id)).toStrictEqual([id]);
  });

  test("removes the lineup row when its act is deleted", async ({ db, insertGig }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id })]);

    await deleteAct(db, act.id);
    const gig = await getGig(db, id);

    expect(gig?.lineup).toStrictEqual([]);
  });
});
