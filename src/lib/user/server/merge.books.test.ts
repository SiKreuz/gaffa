import { describe, expect } from "vitest";

import { addEntry } from "#lib/finance/server/ledger.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { listPayouts, markPaid } from "#lib/finance/server/payout.service.js";
import { getSettlement, settle } from "#lib/finance/server/settle.service.js";
import { actor, buildExpenseInput, buildIncomeInput } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { mergeIntoAccount } from "./merge.service";

const longAgo = new Date("2000-01-01T00:00:00Z");

describe("merging hands the books over", () => {
  test("moves the engineer's share and receipts to the account", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const engineerId = await createCrewWithoutAccount(db);
    await updateTech(db, gig.id, buildTechInput({ soundEngineer: engineerId }));
    const editor = actor((await insertUser()).id);
    const target = { gigId: gig.id, actor: editor };
    await addEntry(db, root, target, buildIncomeInput(300));
    await addEntry(db, root, target, buildExpenseInput({ amount: 20, heldById: engineerId }));
    const played = [{ gigId: gig.id, userIds: [engineerId] }];
    await settle(db, { gigId: gig.id }, { by: editor.id, played });
    const account = await insertUser();

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const { open } = await listPayouts(db, longAgo);

    expect(open.map((item) => [item.kind, item.person.id])).toStrictEqual([
      ["share", account.id],
      ["entry", account.id],
    ]);
  });

  test("keeps both shares when engineer and account each have one", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const engineerId = await createCrewWithoutAccount(db);
    await updateTech(db, gig.id, buildTechInput({ soundEngineer: engineerId }));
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
    const { open } = await listPayouts(db, longAgo);
    await markPaid(db, open, engineerId);
    await settle(db, { gigId: gig.id }, { by: engineerId, played: [] });
    const account = await insertUser();

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const own = await listOwnEntries(db, account.id);
    const { paid } = await listPayouts(db, longAgo);
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(own.map((entry) => entry.amount).toSorted((a, b) => a - b)).toStrictEqual([20, 30]);
    expect(paid.map((item) => item.paidBy)).toStrictEqual([account.name]);
    expect(settlement?.by).toBe(account.name);
  });
});
