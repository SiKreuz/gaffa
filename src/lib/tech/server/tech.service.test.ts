import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { test } from "#lib/server/testing.js";

import { houseEngineer } from "../tech.schema";
import type { TechInput } from "../tech.schema";
import { archiveSoundEngineer, createSoundEngineer } from "./soundEngineer.service";
import { updateTech } from "./tech.service";

const anyId: unknown = expect.any(String);

const techInput: TechInput = {
  soundEngineer: "",
  riderSent: false,
  stagePlotSent: false,
  inputListSent: false,
  techNotes: "",
  backline: [],
};

const kim = { name: "Kim", phone: "0171 123456", email: "kim@example.com" };

describe("tech service", () => {
  test("updates tech with its flags as booleans and the backline in order", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();
    const backline = [
      { name: "Drumset", provider: "venue", note: "ohne Becken" },
      { name: "Bassamp", provider: "wir", note: "" },
    ] as const;

    await updateTech(db, id, {
      ...techInput,
      soundEngineer: houseEngineer,
      riderSent: true,
      techNotes: "IEM",
      backline: [...backline],
    });
    const gig = await getGig(db, id);

    expect(gig?.tech).toStrictEqual({
      soundEngineer: null,
      houseEngineer: true,
      riderSent: true,
      stagePlotSent: false,
      inputListSent: false,
      techNotes: "IEM",
      backline: backline.map((item) => ({ id: anyId, ...item })),
    });
  });

  test("assigns a sound engineer instead of the house engineer", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const engineerId = await createSoundEngineer(db, kim);
    await updateTech(db, id, { ...techInput, soundEngineer: houseEngineer });

    await updateTech(db, id, { ...techInput, soundEngineer: engineerId });
    const gig = await getGig(db, id);

    expect(gig?.tech).toMatchObject({
      soundEngineer: { id: engineerId, ...kim },
      houseEngineer: false,
    });
  });

  test("keeps showing a sound engineer after they are archived", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const engineerId = await createSoundEngineer(db, kim);
    const tech = { ...techInput, soundEngineer: engineerId };
    await updateTech(db, id, tech);
    await archiveSoundEngineer(db, engineerId);

    expect((await getGig(db, id))?.tech.soundEngineer).toStrictEqual({ id: engineerId, ...kim });
    await updateTech(db, id, { ...tech, soundEngineer: "" });
    expect((await getGig(db, id))?.tech).toMatchObject({
      soundEngineer: null,
      houseEngineer: false,
    });
  });
});

describe("tech service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = [
      await updateTech(db, id, techInput),
      await updateTech(db, faker.string.uuid(), techInput),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
