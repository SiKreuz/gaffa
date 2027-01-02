import { describe, expect } from "vitest";

import { now, toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { gigChoices, listGigChoices, suggestedEntryScope } from "./gigChoice.service";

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
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));

    const choices = await listGigChoices(db, crew.id);

    expect(choices.map((choice) => choice.id)).toStrictEqual([mixed.id]);
  });

  test("finds the given gigs", async ({ db, insertGig }) => {
    const [wanted] = [await insertGig(), await insertGig()];

    const choices = await gigChoices(db, [wanted.id]);

    expect(choices.map((choice) => choice.id)).toStrictEqual([wanted.id]);
  });

  test("suggests the latest confirmed gig of the last 7 days", async ({ db, insertGig }) => {
    await insertGig({ date: "2026-11-24", status: "confirmed" });
    const latest = await insertGig({ date: "2026-11-26", status: "confirmed" });
    await insertGig({ date: "2026-11-28", status: "cancelled" });
    await insertGig({ date: "2026-12-12", status: "confirmed" });

    const suggested = await suggestedEntryScope(db, toDay("2026-11-30"));

    expect(suggested).toStrictEqual({ kind: "gig", gigId: latest.id });
  });

  test("suggests the tour of a played gig", async ({ db, insertGig }) => {
    const played = await insertGig({ date: "2026-11-28", status: "confirmed" });
    const tourId = await putOnTour(db, [played]);

    const suggested = await suggestedEntryScope(db, toDay("2026-11-30"));

    expect(suggested).toStrictEqual({ kind: "tour", tourId });
  });

  test("leaves a cancelled gig out of a tour's days", async ({ db, insertGig }) => {
    const played = await insertGig({ date: "2026-11-10", status: "confirmed" });
    const cancelled = await insertGig({ date: "2026-12-05", status: "cancelled" });
    await putOnTour(db, [played, cancelled]);

    expect(await suggestedEntryScope(db, toDay("2026-11-30"))).toBeNull();
  });

  test("skips a settled gig and a settled tour", async ({ db, insertGig }) => {
    const open = await insertGig({ date: "2026-11-25", status: "confirmed" });
    const settled = await insertGig({ date: "2026-11-27", status: "confirmed" });
    const onTour = await insertGig({ date: "2026-11-29", status: "confirmed" });
    const tourId = await putOnTour(db, [onTour]);
    await transaction(db, async (tx) => {
      const at = now();
      await tx.orm.Gig.where({ id: settled.id }).updateFirst({ settledAt: at });
      await tx.orm.Tour.where({ id: tourId }).updateFirst({ settledAt: at });
    });

    const suggested = await suggestedEntryScope(db, toDay("2026-11-30"));

    expect(suggested).toStrictEqual({ kind: "gig", gigId: open.id });
  });

  test("suggests only a gig the sound engineer mixes", async ({ db, insertGig, insertCrew }) => {
    const mixed = await insertGig({ date: "2026-11-25", status: "confirmed" });
    await insertGig({ date: "2026-11-29", status: "confirmed" });
    const crew = await insertCrew();
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));

    const suggested = await suggestedEntryScope(db, toDay("2026-11-30"), crew.id);

    expect(suggested).toStrictEqual({ kind: "gig", gigId: mixed.id });
  });

  test("suggests nothing without a gig in the last 7 days", async ({ db, insertGig }) => {
    await insertGig({ date: "2026-11-20", status: "confirmed" });

    expect(await suggestedEntryScope(db, toDay("2026-11-30"))).toBeNull();
  });
});
