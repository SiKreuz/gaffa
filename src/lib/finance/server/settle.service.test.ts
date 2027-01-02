import { assert, describe, expect } from "vitest";

import type { GigId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  actor,
  buildExpenseInput,
  buildIncomeInput,
  payShare,
  putOnTour,
} from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { fakeId } from "#lib/testing/ids.js";

import type { Settlement } from "../finance.types";
import { setEngineerShare } from "./engineerShare.service";
import { addEntry } from "./ledger.service";
import { getSettlement, reopen, settle } from "./settle.service";

const mixes = (db: Db, gigId: GigId, engineerId: UserId) =>
  updateTech(db, gigId, buildTechInput({ soundEngineers: [engineerId] }));

function amounts(settlement: Settlement | null) {
  assert(settlement);
  return new Map(settlement.shares.map((share) => [share.person.id, share.amount]));
}

describe("settling a gig", () => {
  test("writes a share for each person who played and keeps the band cut", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const lena = await insertUser();
    const members = [lena, await insertUser(), await insertUser(), await insertUser()];
    const engineer = await insertCrew();
    await mixes(db, gig.id, engineer.id);
    await updateFinanceSettings(db, {
      bandCutPercent: 10,
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });
    const editor = actor(lena.id);
    await addEntry(db, root, { gigId: gig.id, actor: editor }, buildIncomeInput(836.3));
    const played = [...members.map((member) => member.id), engineer.id];

    const outcome = await settle(
      db,
      { gigId: gig.id },
      { by: editor.id, played: [{ gigId: gig.id, userIds: played }] },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(outcome).toBe("settled");
    expect(settlement?.bandCut).toBe(83.65);
    expect(settlement?.by).toBe(lena.name);
    expect([...amounts(settlement).values()]).toStrictEqual([
      150.53, 150.53, 150.53, 150.53, 150.53,
    ]);
  });

  test("pays the engineer the minimum the profit can't cover", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const member = await insertUser();
    const engineer = await insertCrew();
    await mixes(db, gig.id, engineer.id);
    await updateFinanceSettings(db, {
      bandCutPercent: 0,
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });
    await addEntry(
      db,
      root,
      { gigId: gig.id, actor: actor(member.id) },
      buildExpenseInput({ amount: 80 }),
    );

    await settle(
      db,
      { gigId: gig.id },
      { by: member.id, played: [{ gigId: gig.id, userIds: [member.id, engineer.id] }] },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(amounts(settlement)).toStrictEqual(
      new Map([
        [member.id, 0],
        [engineer.id, 150],
      ]),
    );
  });

  test("pays the engineer the share fixed for the gig", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const member = await insertUser();
    const engineer = await insertCrew();
    await mixes(db, gig.id, engineer.id);
    await updateFinanceSettings(db, {
      bandCutPercent: 0,
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });
    await addEntry(db, root, { gigId: gig.id, actor: actor(member.id) }, buildIncomeInput(500));
    await setEngineerShare(db, { gigId: gig.id, userId: engineer.id, amount: 80 });

    await settle(
      db,
      { gigId: gig.id },
      { by: member.id, played: [{ gigId: gig.id, userIds: [member.id, engineer.id] }] },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(amounts(settlement)).toStrictEqual(
      new Map([
        [member.id, 420],
        [engineer.id, 80],
      ]),
    );
  });

  test("returns no settlement for a gig that is not settled", async ({ db, insertGig }) => {
    const gig = await insertGig();

    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(settlement).toBeNull();
  });

  test("refuses a gig on a tour", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig();
    await putOnTour(db, [gig]);
    const member = await insertUser();

    const outcome = await settle(db, { gigId: gig.id }, { by: member.id, played: [] });

    expect(outcome).toBe("settledWithTour");
  });

  test("refuses to settle twice", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig();
    const member = await insertUser();
    const played = [{ gigId: gig.id, userIds: [member.id] }];
    await settle(db, { gigId: gig.id }, { by: member.id, played });

    const outcome = await settle(db, { gigId: gig.id }, { by: member.id, played });

    expect(outcome).toBe("booksLocked");
  });

  test("refuses crew who did not mix the gig", async ({
    db,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const member = await insertUser();
    const stranger = await insertCrew();

    const outcome = await settle(
      db,
      { gigId: gig.id },
      { by: member.id, played: [{ gigId: gig.id, userIds: [stranger.id] }] },
    );

    expect(outcome).toBe("invalid");
  });

  test("refuses a gig that does not exist", async ({ db, insertUser }) => {
    const member = await insertUser();
    const gigId = fakeId("gig");

    const outcome = await settle(db, { gigId }, { by: member.id, played: [] });

    expect(outcome).toBe("notFound");
  });
});

describe("reopening", () => {
  test("removes the shares and the stamp", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig();
    const member = await insertUser();
    await settle(
      db,
      { gigId: gig.id },
      { by: member.id, played: [{ gigId: gig.id, userIds: [member.id] }] },
    );

    const outcome = await reopen(db, { gigId: gig.id });
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(outcome).toBe("reopened");
    expect(settlement).toBeNull();
  });

  test("refuses once a share is paid", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig();
    const member = await insertUser();
    await settle(
      db,
      { gigId: gig.id },
      { by: member.id, played: [{ gigId: gig.id, userIds: [member.id] }] },
    );
    await payShare(db, member.id);

    const outcome = await reopen(db, { gigId: gig.id });

    expect(outcome).toBe("sharePaid");
  });
});

describe("settling a tour", () => {
  test("splits one pool by gigs played with the minimum per gig mixed", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const confirmed = { status: "confirmed" } as const;
    const dresden = await insertGig(confirmed);
    const [leipzig, berlin] = [await insertGig(confirmed), await insertGig(confirmed)];
    const stops = [dresden, leipzig, berlin];
    const tourId = await putOnTour(db, stops);
    const [simon, lena, jonas, mara] = [
      await insertUser(),
      await insertUser(),
      await insertUser(),
      await insertUser(),
    ];
    const tobi = await insertCrew();
    await Promise.all(stops.map((stop) => mixes(db, stop.id, tobi.id)));
    await updateFinanceSettings(db, {
      bandCutPercent: 10,
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });
    const editor = actor(simon.id);
    await addEntry(db, root, { gigId: dresden.id, actor: editor }, buildIncomeInput(1270));
    await addEntry(db, root, { tourId, actor: editor }, buildExpenseInput({ amount: 270 }));
    const everyone = [simon.id, lena.id, jonas.id, mara.id, tobi.id];
    const played = [
      { gigId: dresden.id, userIds: everyone },
      { gigId: leipzig.id, userIds: everyone.filter((id) => id !== mara.id) },
      { gigId: berlin.id, userIds: everyone },
    ];

    const outcome = await settle(db, { tourId }, { by: simon.id, played });
    const settlement = await getSettlement(db, { tourId });

    expect(outcome).toBe("settled");
    expect(settlement?.bandCut).toBe(100.03);
    expect(amounts(settlement)).toStrictEqual(
      new Map([
        [simon.id, 122.72],
        [lena.id, 122.72],
        [jonas.id, 122.72],
        [mara.id, 81.81],
        [tobi.id, 450],
      ]),
    );
  });

  test("refuses players on a tour gig that isn't confirmed", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const played = await insertGig({ status: "confirmed" });
    const cancelled = await insertGig({ status: "cancelled" });
    const tourId = await putOnTour(db, [played, cancelled]);
    const member = await insertUser();
    const onBoth = [played, cancelled].map((gig) => ({ gigId: gig.id, userIds: [member.id] }));

    const outcomes = [
      await settle(db, { tourId }, { by: member.id, played: onBoth }),
      await settle(db, { tourId }, { by: member.id, played: onBoth.slice(0, 1) }),
    ];

    expect(outcomes).toStrictEqual(["invalid", "settled"]);
  });
});
