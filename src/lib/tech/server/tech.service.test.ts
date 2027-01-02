import { describe, expect } from "vitest";

import { setEngineerShare } from "#lib/finance/server/engineerShare.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { formerPlayers } from "#lib/gig/server/rsvp.service.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { buildBacklineItemInput, buildTechInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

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
      soundEngineers: [],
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
      soundEngineers: [{ id: crew.id, name: crew.name, avatarVersion: null }],
      houseEngineer: false,
    });
  });

  test("clears the sound engineer", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));

    await updateTech(db, id, buildTechInput({ soundEngineer: "" }));
    const gig = await getGig(db, id);

    expect(gig?.tech).toMatchObject({ soundEngineers: [], houseEngineer: false });
  });

  test("keeps the chosen engineer's fixed share when another one is taken off", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [kept, removed] = [await insertCrew(), await insertCrew()];
    await addGigEngineer(db, id, kept.id, 120);
    await addGigEngineer(db, id, removed.id, 80);

    await updateTech(db, id, buildTechInput({ soundEngineer: kept.id }));
    const gig = await getGig(db, id);

    expect(gig?.tech.soundEngineers).toMatchObject([{ id: kept.id }]);
    expect(gig?.engineerShares).toStrictEqual([{ userId: kept.id, amount: 120 }]);
  });

  test("keeps an engineer who is no longer crew when the gig is saved again", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    await transaction(db, (tx) => tx.orm.User.where({ id: crew.id }).updateFirst({ crew: false }));

    const saved = await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const gig = await getGig(db, id);

    expect(saved).toBe(true);
    expect(gig?.tech.soundEngineers).toMatchObject([{ id: crew.id }]);
  });

  test("keeps an engineer removed after the gig when it is saved again", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: "2026-10-10" });
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    await setEngineerShare(db, { gigId: id, userId: crew.id, amount: 120 });
    await transaction(db, (tx) =>
      tx.orm.User.where({ id: crew.id }).updateFirst({ avatarUpdatedAt: now(), deletedAt: now() }),
    );

    const before = await getGig(db, id);

    expect(before?.tech.soundEngineers).toMatchObject([{ id: crew.id }]);

    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const gig = await getGig(db, id);

    expect(gig?.tech.soundEngineers).toStrictEqual([
      { id: crew.id, name: crew.name, avatarVersion: null },
    ]);
    expect(gig?.engineerShares).toStrictEqual([{ userId: crew.id, amount: 120 }]);
  });

  test("hides an engineer who was removed before the gig", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: "2026-10-10" });
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const deletedAt = Temporal.Instant.from("2026-10-10T08:00:00Z");
    await transaction(db, (tx) => tx.orm.User.where({ id: crew.id }).updateFirst({ deletedAt }));

    const gig = await getGig(db, id);
    const former = await formerPlayers(db, [id]);

    expect(gig?.tech.soundEngineers).toStrictEqual([]);
    expect(former.size).toBe(0);
  });

  test("refuses a sound engineer who is not crew", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const member = await insertUser();

    const saved = await updateTech(db, id, buildTechInput({ soundEngineer: member.id }));
    const gig = await getGig(db, id);

    expect(saved).toBe(false);
    expect(gig?.tech.soundEngineers).toStrictEqual([]);
  });
});

describe("tech service for unknown ids", () => {
  test("reports whether the gig and the sound engineer exist", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const techInput = buildTechInput();

    const found = [
      await updateTech(db, id, techInput),
      await updateTech(db, fakeId("gig"), techInput),
      await updateTech(db, id, buildTechInput({ soundEngineer: fakeId("user") })),
    ];

    expect(found).toStrictEqual([true, false, false]);
  });
});
