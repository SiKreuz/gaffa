import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { backlineProviders } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { fakeId } from "#lib/testing/ids.js";

const call = (db: Db, args: object) => callAs(db, ["booking"], "set_gig_tech", args);

describe("set_gig_tech", () => {
  test("ticks the house engineer and keeps the rest", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const tech = buildTechInput();
    await updateTech(db, id, tech);

    const saved = await call(db, { gigId: id, houseEngineer: true });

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

  test("picks several crew members instead of the house engineer", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const ids = [(await insertCrew()).id, (await insertCrew()).id];
    await updateTech(db, id, buildTechInput({ houseEngineer: true }));

    const saved = await call(db, { gigId: id, soundEngineerIds: ids });

    assert(saved.ok);
    const gig = await getGig(db, id);
    assert(gig);

    expect(gig.tech.houseEngineer).toBe(false);
    expect(new Set(gig.tech.soundEngineers.map((engineer) => engineer.id))).toStrictEqual(
      new Set(ids),
    );
  });

  test("refuses the house engineer next to picked people", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();

    const saved = await call(db, {
      gigId: id,
      houseEngineer: true,
      soundEngineerIds: [crew.id],
    });

    assert(!saved.ok);

    expect(saved.error).toContain("house engineer");
  });

  test("keeps everyone picked while it changes only the notes", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await Promise.all(Array.from({ length: 12 }, () => insertCrew()));
    const techNotes = faker.lorem.sentence();

    const saving = call(db, { gigId: id, techNotes });
    for (const engineer of crew) {
      await addGigEngineer(db, id, engineer.id);
    }
    const saved = await saving;
    const gig = await getGig(db, id);

    assert(saved.ok);

    expect(gig?.tech.techNotes).toBe(techNotes);
    expect(gig?.tech.soundEngineers).toHaveLength(crew.length);
  });

  test("clears the sound engineer", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateTech(db, id, buildTechInput({ houseEngineer: true }));

    const saved = await call(db, { gigId: id, houseEngineer: false, soundEngineerIds: [] });

    assert(saved.ok);

    expect((await getGig(db, id))?.tech).toMatchObject({
      soundEngineers: [],
      houseEngineer: false,
    });
  });

  test("takes off the house engineer when nobody is to mix", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateTech(db, id, buildTechInput({ houseEngineer: true }));

    const saved = await call(db, { gigId: id, soundEngineerIds: [] });

    assert(saved.ok);

    expect((await getGig(db, id))?.tech.houseEngineer).toBe(false);
  });

  test("refuses the former single sound engineer and names the fields to use", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();

    const saved = await call(db, { gigId: id, soundEngineerId: crew.id });

    assert(!saved.ok);

    expect(saved.error).toContain("soundEngineerIds");
    expect(saved.error).toContain("houseEngineer");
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

    const saved = await call(db, { gigId: id, soundEngineerIds: [member.id] });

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
