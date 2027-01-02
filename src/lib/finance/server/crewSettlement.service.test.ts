import { describe, expect } from "vitest";

import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { toDay } from "#lib/server/clock.js";
import { after, agreeOn, cut, mix, played } from "#lib/server/crewSettlementTesting.js";
import { transaction } from "#lib/server/db.js";
import { actor, buildExpenseInput, buildIncomeInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";
import { fakeId } from "#lib/testing/ids.js";

import { getCrewSettlement } from "./crewSettlement.service";
import { setEngineerShare } from "./engineerShare.service";
import { addEntry } from "./ledger.service";
import { settle } from "./settle.service";

const before = toDay("2026-11-01");

describe("crew settlement", () => {
  test("compares plan and entries per line and previews the own share", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [member, crew] = [await insertUser(), await insertCrew()];
    await mix(db, id, crew.id);
    await agreeOn(db, id, 700);
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });
    await updateFinanceSettings(db, cut(10));
    const books = { gigId: id, actor: actor(member.id) };
    await addEntry(db, root, books, buildIncomeInput(800));
    await addEntry(db, root, books, buildExpenseInput({ amount: 200 }));

    const settlement = await getCrewSettlement(db, id, crew.id, after);

    expect(settlement).toMatchObject({
      booked: true,
      tour: null,
      comparison: {
        lines: [
          { key: "fee", expected: 700, actual: 800, difference: 100 },
          { key: "travel", expected: null, actual: -200, difference: -200 },
        ],
        result: { expected: 700, actual: 600 },
      },
      split: { profit: 600, bandCut: 60, units: 2, own: { amount: 270, units: 1 } },
    });
  });

  test("waits with the split until the gig is over, even with an early receipt", async ({
    db,
    root,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const crew = await insertCrew();
    await mix(db, id, crew.id);
    const own = { gigId: id, actor: actor(crew.id, "paidByMe") };
    await addEntry(db, root, own, buildExpenseInput({ amount: 20, heldById: crew.id }));

    const early = await getCrewSettlement(db, id, crew.id, before);
    const late = await getCrewSettlement(db, id, crew.id, after);

    expect(early).toMatchObject({ booked: true, over: false, split: null });
    expect(late).toMatchObject({ booked: true, over: true, split: { kind: "preview" } });
  });

  test("shows what was stored once the gig is settled, whatever the settings say later", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [member, crew] = [await insertUser(), await insertCrew()];
    await mix(db, id, crew.id);
    await updateFinanceSettings(db, cut(10));
    await addEntry(db, root, { gigId: id, actor: actor(member.id) }, buildIncomeInput(1000));
    await setEngineerShare(db, { gigId: id, userId: crew.id, amount: 250 });
    const people = [{ gigId: id, userIds: [member.id, crew.id] }];
    await settle(db, { gigId: id }, { by: member.id, played: people });
    await updateFinanceSettings(db, cut(50, 400));

    const settlement = await getCrewSettlement(db, id, crew.id, after);

    expect(settlement?.split).toMatchObject({
      kind: "settled",
      profit: 1000,
      bandCut: 100,
      own: { amount: 250, fixed: 250 },
    });
  });

  test("is over without a split when a pending gig passes unconfirmed", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ ...played, status: "pending" });
    const crew = await insertCrew();
    await mix(db, id, crew.id);

    const early = await getCrewSettlement(db, id, crew.id, before);
    const late = await getCrewSettlement(db, id, crew.id, after);

    expect(early).toMatchObject({ over: false, split: null });
    expect(late).toMatchObject({ over: true, split: null });
  });

  test("still counts a member removed after they played", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [gone, crew] = [await insertUser(), await insertCrew()];
    await mix(db, id, crew.id);
    await answerGig(db, { gigId: id, userId: gone.id, answer: "yes" });
    await updateFinanceSettings(db, cut(0));
    await addEntry(db, root, { gigId: id, actor: actor(crew.id) }, buildIncomeInput(600));
    const deletedAt = Temporal.Instant.from("2026-11-20T12:00:00Z");
    await transaction(db, (tx) => tx.orm.User.where({ id: gone.id }).updateFirst({ deletedAt }));

    const settlement = await getCrewSettlement(db, id, crew.id, after);

    expect(settlement?.split).toMatchObject({ units: 2, own: { amount: 300 } });
  });

  test("pays the engineer before the band cut when the settings say so", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const { id } = await insertGig(played);
    const [member, crew] = [await insertUser(), await insertCrew()];
    await mix(db, id, crew.id);
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });
    await updateFinanceSettings(db, { ...cut(10), engineerBeforeCut: true });
    await addEntry(db, root, { gigId: id, actor: actor(member.id) }, buildIncomeInput(1000));

    const settlement = await getCrewSettlement(db, id, crew.id, after);

    expect(settlement?.split).toMatchObject({
      cutAfterEngineer: true,
      bandCut: 50,
      own: { amount: 500 },
    });
  });

  test("returns undefined for an unknown gig", async ({ db }) => {
    const settlement = await getCrewSettlement(db, fakeId("gig"), fakeId("user"), after);

    expect(settlement).toBeUndefined();
  });
});
