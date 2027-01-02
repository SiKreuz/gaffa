import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { backlineProviders } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { houseEngineer } from "#lib/tech/tech.schema.js";
import { fakeId } from "#lib/testing/ids.js";

const call = (db: Db, args: object) => callAs(db, ["booking"], "set_gig_tech", args);

describe("set_gig_tech", () => {
  test("ticks the house engineer and keeps the rest", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const tech = buildTechInput();
    await updateTech(db, id, tech);

    const saved = await call(db, { gigId: id, soundEngineerId: "house" });

    assert(saved.ok);
    const gig = await getGig(db, id);

    expect(gig?.tech).toMatchObject({
      soundEngineers: [],
      houseEngineer: true,
      riderSent: tech.riderSent,
      techNotes: tech.techNotes,
    });
    expect(gig?.tech.backline.map(({ name }) => name)).toStrictEqual(
      tech.backline.map(({ name }) => name),
    );
  });

  test("names a crew member as the sound engineer", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();

    const saved = await call(db, { gigId: id, soundEngineerId: crew.id });

    assert(saved.ok);

    expect((await getGig(db, id))?.tech).toMatchObject({
      soundEngineers: [{ id: crew.id }],
      houseEngineer: false,
    });
  });

  test("clears the sound engineer", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateTech(db, id, buildTechInput({ soundEngineer: houseEngineer }));

    const saved = await call(db, { gigId: id, soundEngineerId: null });

    assert(saved.ok);

    expect((await getGig(db, id))?.tech).toMatchObject({
      soundEngineers: [],
      houseEngineer: false,
    });
  });

  test("replaces the backline when given", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const item = {
      name: faker.music.genre(),
      provider: faker.helpers.arrayElement(backlineProviders),
    };

    const saved = await call(db, { gigId: id, backline: [item] });

    assert(saved.ok);

    expect((await getGig(db, id))?.tech.backline).toMatchObject([{ ...item, note: "" }]);
  });

  test("refuses a sound engineer who is not crew", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const member = await insertUser();

    const saved = await call(db, { gigId: id, soundEngineerId: member.id });

    assert(!saved.ok);

    expect(saved.error).toContain("list_members");
  });

  test("refuses an unknown gig", async ({ db }) => {
    const saved = await call(db, { gigId: fakeId("gig"), riderSent: true });

    expect(saved).toStrictEqual({ ok: false, error: "Gig not found." });
  });

  test("refuses a viewer", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await callAs(db, [], "set_gig_tech", { gigId: id, riderSent: true });

    expect(saved.ok).toBe(false);
  });
});
