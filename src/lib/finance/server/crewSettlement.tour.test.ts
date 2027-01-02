import { describe, expect } from "vitest";

import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { toDay } from "#lib/server/clock.js";
import { after, agreeOn, cut, mix, played } from "#lib/server/crewSettlementTesting.js";
import {
  actor,
  buildExpenseInput,
  buildIncomeInput,
  putOnTour,
} from "#lib/server/financeTesting.js";
import { buildTravelInput, test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { getCrewSettlement } from "./crewSettlement.service";
import { addEntry } from "./ledger.service";
import { settle } from "./settle.service";

describe("crew settlement of a gig on a tour", () => {
  test("plans a tour gig without its leg and takes the share from the whole tour", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const mixed = await insertGig(played);
    const other = await insertGig({ ...played, date: "2026-11-15" });
    const [member, crew] = [await insertUser(), await insertCrew()];
    const tourId = await putOnTour(db, [mixed, other]);
    await mix(db, mixed.id, crew.id);
    await agreeOn(db, mixed.id, 500);
    await agreeOn(db, other.id, 300);
    await updateTravel(db, mixed.id, buildTravelInput({ tolls: 50 }));
    for (const gigId of [mixed.id, other.id]) {
      await answerGig(db, { gigId, userId: member.id, answer: "yes" });
    }
    await updateFinanceSettings(db, cut(0));
    const by = actor(member.id);
    await addEntry(db, root, { gigId: mixed.id, actor: by }, buildIncomeInput(500));
    await addEntry(db, root, { gigId: other.id, actor: by }, buildIncomeInput(300));
    await addEntry(db, root, { tourId, actor: by }, buildExpenseInput({ amount: 200 }));

    const settlement = await getCrewSettlement(db, mixed.id, crew.id, after);

    expect(settlement).toMatchObject({
      comparison: { lines: [{ key: "fee" }], result: { expected: 500, actual: 500 } },
      tour: { result: { actual: 600 }, gigs: 2, unbooked: 0 },
      split: { kind: "preview", profit: 600, units: 3, own: { amount: 200, units: 1 } },
    });
  });

  test("counts the gigs of a tour that have no entries yet", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const [mixed, other] = [await insertGig(played), await insertGig(played)];
    const crew = await insertCrew();
    await putOnTour(db, [mixed, other]);
    await mix(db, mixed.id, crew.id);
    const books = { gigId: mixed.id, actor: actor(crew.id) };
    await addEntry(db, root, books, buildIncomeInput(500));

    const settlement = await getCrewSettlement(db, mixed.id, crew.id, after);

    expect(settlement?.tour).toMatchObject({ gigs: 2, unbooked: 1 });
  });

  test("waits with the split of a tour until its last gig is played", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const mixed = await insertGig(played);
    const last = await insertGig({ ...played, date: "2026-11-20" });
    const crew = await insertCrew();
    const tourId = await putOnTour(db, [mixed, last]);
    await mix(db, mixed.id, crew.id);
    const bus = buildExpenseInput({ amount: 270 });
    await addEntry(db, root, { tourId, actor: actor(crew.id) }, bus);

    const between = await getCrewSettlement(db, mixed.id, crew.id, toDay("2026-11-16"));
    const over = await getCrewSettlement(db, mixed.id, crew.id, after);

    expect(between?.split).toBeNull();
    expect(over?.split).toMatchObject({ kind: "preview" });
  });

  test("waits with the split on a pending gig ahead, though the confirmed gigs of its tour are played", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const last = await insertGig(played);
    const ahead = await insertGig({ date: "2026-12-20", status: "pending" });
    const crew = await insertCrew();
    await putOnTour(db, [last, ahead]);
    await mix(db, ahead.id, crew.id);

    const early = await getCrewSettlement(db, ahead.id, crew.id, toDay("2026-12-20"));
    const late = await getCrewSettlement(db, ahead.id, crew.id, toDay("2026-12-21"));

    expect(early).toMatchObject({ over: false, split: null });
    expect(late).toMatchObject({ over: true, split: { kind: "preview", own: null } });
  });

  test("shows what was stored once the tour is settled", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const [mixed, other] = [await insertGig(played), await insertGig(played)];
    const [member, crew] = [await insertUser(), await insertCrew()];
    const tourId = await putOnTour(db, [mixed, other]);
    await mix(db, mixed.id, crew.id);
    await updateFinanceSettings(db, cut(10));
    await addEntry(db, root, { tourId, actor: actor(member.id) }, buildIncomeInput(1000));
    const people = [
      { gigId: mixed.id, userIds: [member.id, crew.id] },
      { gigId: other.id, userIds: [member.id] },
    ];
    await settle(db, { tourId }, { by: member.id, played: people });
    await updateFinanceSettings(db, cut(50, 400));

    const settlement = await getCrewSettlement(db, mixed.id, crew.id, after);

    expect(settlement).toMatchObject({
      tour: { result: { actual: 1000 }, unbooked: 0 },
      split: { kind: "settled", profit: 1000, bandCut: 100, own: { amount: 300 } },
    });
  });
});
