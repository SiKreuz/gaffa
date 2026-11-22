import { describe, expect } from "vitest";

import { deleteAct, getAct } from "#lib/act/server/act.service.js";
import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import { test } from "#lib/server/testing.js";

import { getGig } from "./gig.service";
import { updateLineup } from "./lineup.service";

async function supportedIds(db: Parameters<typeof getAct>[0], actId: string) {
  const act = await getAct(db, actId);
  return act?.supported.map((gig) => gig.id);
}

describe("lineup rows and acts", () => {
  test("links a row to the act of the same name, whatever the case", async ({ db, insertGig }) => {
    const act = await insertAct(db, { name: "Glasgarten" });
    const { id } = await insertGig();

    await updateLineup(db, id, [buildSupportActInput({ name: " glasgarten " })]);

    expect(await supportedIds(db, act.id)).toStrictEqual([id]);
  });

  test("drops the link when the row gets another name", async ({ db, insertGig }) => {
    const act = await insertAct(db, { name: "Glasgarten" });
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ name: act.name })]);

    await updateLineup(db, id, [buildSupportActInput({ name: "Nachtfalter" })]);

    expect(await supportedIds(db, act.id)).toStrictEqual([]);
  });

  test("keeps a row of an unknown band as free text and creates no act", async ({
    db,
    insertGig,
  }) => {
    const act = await insertAct(db, { name: "Glasgarten" });
    const { id } = await insertGig();
    const row = buildSupportActInput({ name: "Nachtfalter" });

    await updateLineup(db, id, [row]);
    const gig = await getGig(db, id);

    expect(gig?.lineup).toMatchObject([row]);
    expect(await supportedIds(db, act.id)).toStrictEqual([]);
  });

  test("keeps the lineup row when its act is deleted", async ({ db, insertGig }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ name: act.name })]);

    await deleteAct(db, act.id);
    const gig = await getGig(db, id);

    expect(gig?.lineup.map((row) => row.name)).toStrictEqual([act.name]);
  });
});
