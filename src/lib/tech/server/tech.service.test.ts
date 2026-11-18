import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { transaction } from "#lib/server/db.js";
import { buildBacklineItemInput, buildTechInput, test } from "#lib/server/testing.js";

import { houseEngineer } from "../tech.schema";
import { updateTech } from "./tech.service";

const anyId: unknown = expect.any(String);

describe("tech service", () => {
  test("updates tech with its flags as booleans and the backline in order", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();
    const {
      soundEngineer: _,
      backline,
      ...flags
    } = buildTechInput({
      riderSent: true,
      backline: [buildBacklineItemInput(), buildBacklineItemInput()],
    });

    await updateTech(db, id, { ...flags, soundEngineer: houseEngineer, backline });
    const gig = await getGig(db, id);

    expect(gig?.tech).toStrictEqual({
      ...flags,
      soundEngineer: null,
      houseEngineer: true,
      backline: backline.map((item) => ({ id: anyId, ...item })),
    });
  });

  test("assigns a crew member as sound engineer instead of the house engineer", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: houseEngineer }));

    const saved = await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const gig = await getGig(db, id);

    expect(saved).toBe(true);
    expect(gig?.tech).toMatchObject({
      soundEngineer: { id: crew.id, name: crew.name, avatarVersion: null },
      houseEngineer: false,
    });
  });

  test("clears the sound engineer", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));

    await updateTech(db, id, buildTechInput({ soundEngineer: "" }));
    const gig = await getGig(db, id);

    expect(gig?.tech).toMatchObject({ soundEngineer: null, houseEngineer: false });
  });

  test("keeps an engineer who is no longer crew when the gig is saved again", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    await transaction(db, (tx) => tx.orm.User.where({ id: crew.id }).update({ role: "viewer" }));

    const saved = await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const gig = await getGig(db, id);

    expect(saved).toBe(true);
    expect(gig?.tech.soundEngineer?.id).toBe(crew.id);
  });

  test("refuses a sound engineer who is not crew", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const member = await insertUser();

    const saved = await updateTech(db, id, buildTechInput({ soundEngineer: member.id }));
    const gig = await getGig(db, id);

    expect(saved).toBe(false);
    expect(gig?.tech.soundEngineer).toBeNull();
  });
});

describe("tech service for unknown ids", () => {
  test("reports whether the gig and the sound engineer exist", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const techInput = buildTechInput();

    const found = [
      await updateTech(db, id, techInput),
      await updateTech(db, faker.string.uuid(), techInput),
      await updateTech(db, id, buildTechInput({ soundEngineer: faker.string.uuid() })),
    ];

    expect(found).toStrictEqual([true, false, false]);
  });
});
