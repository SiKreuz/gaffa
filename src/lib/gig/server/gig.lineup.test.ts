import { describe, expect } from "vitest";

import { deleteAct, getAct, listActs } from "#lib/act/server/act.service.js";
import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import { test } from "#lib/server/testing.js";

import { getGig } from "./gig.service";
import { updateLineup } from "./lineup.service";

const anyId: unknown = expect.any(String);

async function supportedIds(db: Parameters<typeof getAct>[0], actId: string) {
  const act = await getAct(db, actId);
  return act?.supported.map((gig) => gig.id);
}

describe("lineup rows and acts", () => {
  test("shows each row with the name and link of its act", async ({ db, insertGig }) => {
    const glasgarten = await insertAct(db);
    const nachtfalter = await insertAct(db);
    const { id } = await insertGig();

    await updateLineup(db, id, [
      buildSupportActInput({ name: glasgarten.name, stageTime: "20:00", sharesBackline: true }),
      buildSupportActInput({ name: nachtfalter.name, stageTime: "19:00", sharesBackline: false }),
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
      },
      {
        id: anyId,
        actId: nachtfalter.id,
        name: nachtfalter.name,
        link: nachtfalter.link,
        stageTime: "19:00",
        sharesBackline: false,
      },
    ]);
  });

  test("links a row to the act of the same name, whatever the case", async ({ db, insertGig }) => {
    const act = await insertAct(db, { name: "Glasgarten" });
    const { id } = await insertGig();

    await updateLineup(db, id, [buildSupportActInput({ name: " glasgarten " })]);
    const gig = await getGig(db, id);

    expect(gig?.lineup.map((row) => row.name)).toStrictEqual(["Glasgarten"]);
    expect(await supportedIds(db, act.id)).toStrictEqual([id]);
  });

  test("creates an act for a name no act has yet", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await updateLineup(db, id, [buildSupportActInput({ name: "Nachtfalter" })]);
    const acts = await listActs(db);
    const gig = await getGig(db, id);

    expect(acts.map((act) => act.name)).toStrictEqual(["Nachtfalter"]);
    expect(gig?.lineup.map((row) => row.actId)).toStrictEqual(acts.map((act) => act.id));
  });

  test("moves the row to another act when renamed", async ({ db, insertGig }) => {
    const act = await insertAct(db, { name: "Glasgarten" });
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ name: act.name })]);

    await updateLineup(db, id, [buildSupportActInput({ name: "Nachtfalter" })]);

    expect(await supportedIds(db, act.id)).toStrictEqual([]);
  });

  test("replaces the rows on every save without adding acts", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const rows = [buildSupportActInput(), buildSupportActInput()];

    await updateLineup(db, id, rows);
    await updateLineup(db, id, rows);
    const gig = await getGig(db, id);
    const acts = await listActs(db);

    expect(gig?.lineup.map((row) => row.name)).toStrictEqual(rows.map((row) => row.name));
    expect(acts).toHaveLength(2);
  });

  test("creates one act for a new name typed twice in one save", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await updateLineup(db, id, [
      buildSupportActInput({ name: "Nachtfalter" }),
      buildSupportActInput({ name: "nachtfalter" }),
    ]);
    const acts = await listActs(db);

    expect(acts.map((act) => act.name)).toStrictEqual(["Nachtfalter"]);
  });

  test("lists a gig once on the act's page when the act plays twice", async ({ db, insertGig }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();

    await updateLineup(db, id, [
      buildSupportActInput({ name: act.name }),
      buildSupportActInput({ name: act.name }),
    ]);

    expect(await supportedIds(db, act.id)).toStrictEqual([id]);
  });

  test("removes the lineup row when its act is deleted", async ({ db, insertGig }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();
    await updateLineup(db, id, [buildSupportActInput({ name: act.name })]);

    await deleteAct(db, act.id);
    const gig = await getGig(db, id);

    expect(gig?.lineup).toStrictEqual([]);
  });
});
