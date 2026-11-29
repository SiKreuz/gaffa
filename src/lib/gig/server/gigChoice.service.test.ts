import { describe, expect } from "vitest";

import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { gigChoices, listGigChoices } from "./gigChoice.service";

describe("gig choices", () => {
  test("lists every gig, newest first", async ({ db, insertGig }) => {
    const older = await insertGig({ date: "2026-10-01" });
    const newer = await insertGig({ date: "2026-11-14" });

    const choices = await listGigChoices(db);

    expect(choices.map(({ id, title, date }) => ({ id, title, date }))).toStrictEqual([
      { id: newer.id, title: newer.title, date: newer.date },
      { id: older.id, title: older.title, date: older.date },
    ]);
  });

  test("lists only the gigs a sound engineer mixes", async ({ db, insertGig, insertCrew }) => {
    const [mixed] = [await insertGig(), await insertGig()];
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineer: crew.id }));

    const choices = await listGigChoices(db, crew.id);

    expect(choices.map((choice) => choice.id)).toStrictEqual([mixed.id]);
  });

  test("finds the given gigs", async ({ db, insertGig }) => {
    const [wanted] = [await insertGig(), await insertGig()];

    const choices = await gigChoices(db, [wanted.id]);

    expect(choices.map((choice) => choice.id)).toStrictEqual([wanted.id]);
  });
});
