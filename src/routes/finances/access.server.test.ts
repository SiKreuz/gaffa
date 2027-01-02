import { assert, describe, expect } from "vitest";

import { listInvoices, listMyShares } from "#lib/finance/server/invoiceList.service.js";
import { addEntry as enter } from "#lib/finance/server/ledger.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import type { UserId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { actor, buildExpenseInput, putOnTour, receiptFile } from "#lib/server/financeTesting.js";
import { invoiceFile, settleGig } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildTechInput } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { actions, load } from "./+page.server";
import { GET as getReceipt } from "./receipts/[id]/+server";
import { uploadInvoiceAction, withdrawInvoiceAction } from "./shares.server";

const page = { route: "/finances", params: {} } as const;

const expenseOf = (heldById: UserId) => ({
  scope: "band",
  direction: "expense",
  category: "travel",
  amount: "12,50",
  date: "2026-11-30",
  heldById,
});

describe("finances page", () => {
  test("offers crew only the gigs and tours they mix", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const [mixed, other] = [await insertGig(), await insertGig()];
    const [mixedTour, otherTour] = [await putOnTour(db, [mixed]), await putOnTour(db, [other])];
    const [member, crew] = [await insertMember(), await insertCrew()];
    await updateTech(db, mixed.id, buildTechInput({ soundEngineers: [crew.id] }));

    const forCrew = await visit({ ...page, as: crew.id }, load);
    const forMember = await visit({ ...page, as: member.id }, load);

    expect(forCrew.result).toMatchObject({ gigs: [{ id: mixed.id }], tours: [{ id: mixedTour }] });
    assert(forMember.result);
    const { gigs, tours } = forMember.result;
    expect(gigs).toHaveLength(2);
    expect(tours).toHaveLength(2);
    expect(tours).toContainEqual(expect.objectContaining({ id: otherTour }));
  });

  test("suggests today's gig to crew only if they mix it", async ({
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const gig = await insertGig({ status: "confirmed", date: currentDay().toString() });
    const [member, crew] = [await insertMember(), await insertCrew()];

    const forMember = await visit({ ...page, as: member.id }, load);
    const forCrew = await visit({ ...page, as: crew.id }, load);

    expect(forMember.result).toMatchObject({ suggested: { gigId: gig.id } });
    expect(forCrew.result).toMatchObject({ suggested: null });
  });

  test("shows everyone's unpaid shares to finance only", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
  }) => {
    const [owner, finance] = [await insertMember(), await insertMember("finance")];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [owner.id]);
    const open = (as: UserId) => visit({ ...page, search: "?view=shares", as }, load);

    const [forOwner, forFinance] = [await open(owner.id), await open(finance.id)];

    expect(forOwner.result).toMatchObject({ shares: { shares: [{}], open: null } });
    expect(forFinance.result).toMatchObject({ shares: { shares: [], open: [{}] } });
  });

  test("hands the to-do list and everyone's names to finance only", async ({
    visit,
    insertMember,
    insertCrew,
  }) => {
    const [finance, booking] = [await insertMember("finance"), await insertMember("booking")];
    const crew = await insertCrew();
    const open = (as: UserId) => visit({ ...page, search: "?view=todo", as }, load);

    const asFinance = await open(finance.id);
    const others = [await open(booking.id), await open(crew.id)];

    expect(asFinance.result).toMatchObject({ view: "todo", people: [{}, {}, {}], todo: {} });
    for (const { result } of others) {
      expect(result).toMatchObject({ view: "mine", people: [], todo: null });
    }
  });

  test("lets only finance enter an expense someone else paid", async ({
    db,
    visit,
    insertMember,
  }) => {
    const { addEntry } = actions;
    assert(addEntry);
    const [viewer, finance] = [await insertMember(), await insertMember("finance")];
    const payer = await insertMember();
    const submit = (as: UserId) =>
      visit({ ...page, search: "?/addEntry", as, form: expenseOf(payer.id) }, addEntry);

    const refused = await submit(viewer.id);
    const afterRefusal = await listOwnEntries(db, payer.id);
    const saved = await submit(finance.id);

    expect(refused.status).toBe(400);
    expect(afterRefusal).toStrictEqual([]);
    expect(saved.result).toMatchObject({ success: true });
    expect(await listOwnEntries(db, payer.id)).toHaveLength(1);
  });

  test("lets crew submit nothing on the band", async ({ db, visit, insertCrew }) => {
    const { addEntry } = actions;
    assert(addEntry);
    const crew = await insertCrew();

    const visited = await visit(
      { ...page, search: "?/addEntry", as: crew.id, form: expenseOf(crew.id) },
      addEntry,
    );

    expect(visited).toMatchObject({ status: 400, reached: true });
    expect(await listOwnEntries(db, crew.id)).toStrictEqual([]);
  });

  test("lets a replaced sound engineer hand in the receipt of their own expense", async ({
    db,
    root,
    visit,
    insertGig,
    insertCrew,
  }) => {
    const { updateEntry } = actions;
    assert(updateEntry);
    const [gig, crew] = [await insertGig(), await insertCrew()];
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [crew.id] }));
    const books = { gigId: gig.id, actor: actor(crew.id, "paidByMe") };
    await enter(db, root, books, buildExpenseInput({ heldById: crew.id }));
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [] }));
    const [entry] = await listOwnEntries(db, crew.id);
    assert(entry);
    const scope = { scope: "gig", gigId: gig.id, id: entry.id, receipt: receiptFile() };
    const form = { ...expenseOf(crew.id), ...scope };

    const saved = await visit({ ...page, search: "?/updateEntry", as: crew.id, form }, updateEntry);
    const receipt = await visit(
      { route: "/finances/receipts/[id]", params: { id: entry.id }, as: crew.id },
      getReceipt,
    );
    const { result } = await visit({ ...page, as: crew.id }, load);

    expect(saved.result).toMatchObject({ success: true });
    expect(receipt).toMatchObject({ status: 200, reached: true });
    expect(result).toMatchObject({ gigs: [], entries: [{ id: entry.id, booksLocked: false }] });
  });

  test("lets only the owner and finance handle a member's invoice", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
  }) => {
    const [owner, other] = [await insertMember(), await insertMember()];
    const finance = await insertMember("finance");
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [owner.id]);
    const shares = await listMyShares(db, owner.id);
    const form = {
      file: invoiceFile(),
      shares: JSON.stringify(shares.map(({ id }) => id)),
      userId: owner.id,
    };
    const upload = (as: UserId) =>
      visit({ ...page, search: "?/uploadInvoice", as, form }, uploadInvoiceAction);

    const [refused, saved] = [await upload(other.id), await upload(finance.id)];
    const [invoice] = await listInvoices(db, { userId: owner.id });
    assert(invoice);
    const withdraw = (as: UserId) =>
      visit(
        { ...page, search: "?/withdrawInvoice", as, form: { id: invoice.id } },
        withdrawInvoiceAction,
      );
    await withdraw(other.id);
    const afterOther = await listInvoices(db, { userId: owner.id });
    await withdraw(finance.id);
    const afterFinance = await listInvoices(db, { userId: owner.id });

    expect([refused.status, saved.status]).toStrictEqual([400, 200]);
    expect([afterOther.length, afterFinance.length]).toStrictEqual([1, 0]);
  });
});
