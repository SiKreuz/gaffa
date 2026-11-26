import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { updateLineup } from "#lib/gig/server/lineup.service.js";
import {
  buildActInput,
  buildSupportActInput,
  insertAct,
  insertActContact,
} from "#lib/server/actTesting.js";
import { transaction } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";

import {
  actName,
  createAct,
  deleteAct,
  findOrInsertAct,
  getAct,
  listActs,
  updateAct,
} from "./act.service";

describe("acts", () => {
  test("lists acts by name as summaries", async ({ db }) => {
    const b = await insertAct(db, { name: "blaue Stunde" });
    const a = await insertAct(db, { name: "Äther" });

    const acts = await listActs(db);

    expect(acts).toStrictEqual([
      { id: a.id, name: a.name, city: a.city },
      { id: b.id, name: b.name, city: b.city },
    ]);
  });

  test("returns an act with its fields and nothing shared yet", async ({ db }) => {
    const { id, ...input } = await insertAct(db);

    const act = await getAct(db, id);

    expect(act).toStrictEqual({ id, ...input, contacts: [], headlined: [], supported: [] });
  });

  test("returns the act's contacts by name", async ({ db }) => {
    const { id } = await insertAct(db);
    const zoe = await insertActContact(db, { name: "zoe", actId: id });
    const anna = await insertActContact(db, { name: "Anna", actId: id });

    const act = await getAct(db, id);

    expect(act?.contacts.map((contact) => contact.id)).toStrictEqual([anna.id, zoe.id]);
  });

  test("lists the gigs the act opened for us, latest first", async ({ db, insertGig }) => {
    const act = await insertAct(db);
    const early = await insertGig({ date: "2026-05-17" });
    const late = await insertGig({ date: "2026-09-04" });
    await insertGig();
    await updateLineup(db, early.id, [buildSupportActInput({ name: act.name })]);
    await updateLineup(db, late.id, [buildSupportActInput({ name: act.name })]);

    const detail = await getAct(db, act.id);

    expect(detail?.supported.map((gig) => gig.id)).toStrictEqual([late.id, early.id]);
    expect(detail?.headlined).toStrictEqual([]);
  });

  test("returns undefined for an unknown act", async ({ db }) => {
    const act = await getAct(db, faker.string.uuid());

    expect(act).toBeUndefined();
  });

  test("updates an act", async ({ db }) => {
    const { id } = await insertAct(db);
    const input = buildActInput();

    const found = await updateAct(db, id, input);
    const act = await getAct(db, id);

    expect(found).toBe(true);
    expect(act).toMatchObject(input);
  });

  test("reports an unknown act on update", async ({ db }) => {
    const found = await updateAct(db, faker.string.uuid(), buildActInput());

    expect(found).toBe(false);
  });

  test("deletes an act, also when it is already gone", async ({ db }) => {
    const { id } = await insertAct(db);

    await deleteAct(db, id);
    await deleteAct(db, id);
    const act = await getAct(db, id);

    expect(act).toBeUndefined();
  });

  test("refuses a second act of the same name, whatever the case", async ({ db }) => {
    await insertAct(db, { name: "Mondfabrik" });

    const created = await createAct(db, buildActInput({ name: " mondfabrik" }));
    const acts = await listActs(db);

    expect(created).toBeUndefined();
    expect(acts).toHaveLength(1);
  });

  test("refuses to rename an act to another act's name", async ({ db }) => {
    const taken = await insertAct(db);
    const { id, ...before } = await insertAct(db);

    const renamed = await updateAct(db, id, buildActInput({ name: taken.name }));
    const act = await getAct(db, id);

    expect(renamed).toBe("nameTaken");
    expect(act).toMatchObject(before);
  });

  test("keeps an act's own name on update", async ({ db }) => {
    const { id, name } = await insertAct(db);

    const found = await updateAct(db, id, buildActInput({ name: name.toUpperCase() }));

    expect(found).toBe(true);
  });

  test("refuses a new act whose name differs only in case and spaces", async ({ db }) => {
    await insertAct(db, { name: "Mondfabrik" });

    const id = await createAct(db, buildActInput({ name: "  mondfabrik " }));

    expect(id).toBeUndefined();
  });

  test("inserts an act for a new name and reuses a known one", async ({ db }) => {
    const known = await insertAct(db);
    const name = faker.music.artist();

    const reused = await transaction(db, (tx) => findOrInsertAct(tx, known.name));
    const inserted = await transaction(db, (tx) => findOrInsertAct(tx, name));
    const act = await getAct(db, inserted.id);

    expect(reused.id).toBe(known.id);
    expect(act).toMatchObject({ name, city: "", link: "", notes: "" });
  });
});

describe("act names by id", () => {
  test("names an act by id and returns undefined for an unknown one", async ({ db }) => {
    const act = await insertAct(db);

    const names = [await actName(db, act.id), await actName(db, faker.string.uuid())];

    expect(names).toStrictEqual([act.name, undefined]);
  });
});
