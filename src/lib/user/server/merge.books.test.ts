import { describe, expect } from "vitest";

import { setChecks } from "#lib/finance/server/check.service.js";
import { listMyShares } from "#lib/finance/server/invoiceList.service.js";
import { addEntry } from "#lib/finance/server/ledger.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { getSettlement, settle } from "#lib/finance/server/settle.service.js";
import { actor, buildExpenseInput, buildIncomeInput } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { mergeIntoAccount } from "./merge.service";

describe("merging hands the books over", () => {
  test("moves the engineer's share and receipts to the account", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const engineerId = await createCrewWithoutAccount(db);
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [engineerId] }));
    const editor = actor((await insertUser()).id);
    const target = { gigId: gig.id, actor: editor };
    await addEntry(db, root, target, buildIncomeInput(300));
    await addEntry(db, root, target, buildExpenseInput({ amount: 20, heldById: engineerId }));
    const played = [{ gigId: gig.id, userIds: [engineerId] }];
    await settle(db, { gigId: gig.id }, { by: editor.id, played });
    const account = await insertUser();

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const shares = await listMyShares(db, account.id);
    const own = await listOwnEntries(db, account.id);

    expect(shares.map((share) => share.person.id)).toStrictEqual([account.id]);
    expect(own.map((entry) => entry.heldBy?.id)).toStrictEqual([account.id]);
  });

  test("keeps both shares when engineer and account each have one", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const engineerId = await createCrewWithoutAccount(db);
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [engineerId] }));
    const account = await insertUser();
    await addEntry(db, root, { gigId: gig.id, actor: actor(account.id) }, buildIncomeInput(300));
    const played = [{ gigId: gig.id, userIds: [account.id, engineerId] }];
    await settle(db, { gigId: gig.id }, { by: account.id, played });

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(settlement?.shares.map((share) => [share.person.id, share.amount])).toStrictEqual([
      [account.id, 150],
      [account.id, 150],
    ]);
  });

  test("moves who created, ticked and settled to the account", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const engineerId = await createCrewWithoutAccount(db);
    const target = { gigId: gig.id, actor: actor(engineerId) };
    await addEntry(db, root, target, buildExpenseInput({ amount: 20, heldById: null }));
    await addEntry(db, root, target, buildExpenseInput({ amount: 30, heldById: engineerId }));
    const items = (await listOwnEntries(db, engineerId)).map(({ id }) => ({
      kind: "entry" as const,
      id,
    }));
    await setChecks(db, { items, check: "settled", on: true }, engineerId);
    await settle(db, { gigId: gig.id }, { by: engineerId, played: [] });
    const account = await insertUser();

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const own = await listOwnEntries(db, account.id);
    const settledBy = await db.orm.LedgerEntry.where((entry) => entry.settledById.isNotNull())
      .select("settledById")
      .all();
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(own.map((entry) => entry.amount).toSorted((a, b) => a - b)).toStrictEqual([20, 30]);
    expect(settledBy.map((row) => row.settledById)).toStrictEqual([account.id]);
    expect(settlement?.by).toBe(account.name);
  });
});
