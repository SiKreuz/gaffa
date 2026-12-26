import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { assert, describe, expect } from "vitest";

import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { buildInvoiceInput, invoiceFile, settleGig } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { uploadInvoice, withdrawInvoice } from "./invoice.service";
import { listInvoices, listMyShares, openInvoice } from "./invoiceList.service";

const filesIn = async (root: string) => {
  try {
    return await readdir(join(root, "invoices"));
  } catch {
    return [];
  }
};

describe("invoice upload", () => {
  test("puts the chosen shares on one invoice with its file", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const [first, second] = [await insertGig(), await insertGig()];
    await settleGig(db, root, first.id, [lena.id]);
    await settleGig(db, root, second.id, [lena.id]);
    const shares = await listMyShares(db, lena.id);
    const me = { id: lena.id, finance: false };

    const outcome = await uploadInvoice(db, root, { input: buildInvoiceInput(shares), actor: me });
    const [invoice] = await listInvoices(db, { userId: lena.id });

    expect(outcome).toBe("saved");

    assert(invoice);

    expect(invoice.shares.map((share) => share.id).toSorted()).toStrictEqual(
      shares.map((share) => share.id).toSorted(),
    );
    expect(invoice.person.id).toBe(lena.id);
    expect(await filesIn(root)).toHaveLength(1);
  });

  test("refuses a share of someone else and keeps no file", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id, jonas.id]);
    const theirs = await listMyShares(db, jonas.id);

    const outcome = await uploadInvoice(db, root, {
      input: buildInvoiceInput(theirs),
      actor: { id: lena.id, finance: false },
    });

    expect([outcome, await filesIn(root)]).toStrictEqual(["sharesTaken", []]);
  });

  test("refuses a share that is already on an invoice", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const shares = await listMyShares(db, lena.id);
    const me = { id: lena.id, finance: false };
    await uploadInvoice(db, root, { input: buildInvoiceInput(shares), actor: me });

    const again = await uploadInvoice(db, root, { input: buildInvoiceInput(shares), actor: me });

    expect(again).toBe("sharesTaken");
  });

  test("refuses a share of 0,00", async ({ db, root, insertGig, insertUser }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const [share] = await listMyShares(db, lena.id);
    assert(share);
    await transaction(db, (tx) => tx.orm.Share.where({ id: share.id }).updateFirst({ amount: 0 }));

    const outcome = await uploadInvoice(db, root, {
      input: buildInvoiceInput([share]),
      actor: { id: lena.id, finance: false },
    });

    expect(outcome).toBe("sharesTaken");
  });

  test("lets only finance upload for someone else", async ({ db, root, insertGig, insertUser }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [jonas.id]);
    const theirs = await listMyShares(db, jonas.id);
    const input = () => buildInvoiceInput(theirs, jonas.id);

    const member = await uploadInvoice(db, root, {
      input: input(),
      actor: { id: lena.id, finance: false },
    });
    const finance = await uploadInvoice(db, root, {
      input: input(),
      actor: { id: lena.id, finance: true },
    });

    expect([member, finance]).toStrictEqual(["refused", "saved"]);
  });
});

describe("invoice withdraw and download", () => {
  test("frees the shares and removes the file while nothing is checked", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const me = { id: lena.id, finance: false };
    const input = buildInvoiceInput(await listMyShares(db, lena.id));
    await uploadInvoice(db, root, { input, actor: me });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);

    const outcome = await withdrawInvoice(db, root, { id: invoice.id, actor: me });
    const shares = await listMyShares(db, lena.id);

    expect(outcome).toBe("withdrawn");
    expect(shares.map((share) => share.invoiceId)).toStrictEqual([null]);
    expect(await filesIn(root)).toStrictEqual([]);
  });

  test("refuses to withdraw a checked invoice and leaves a foreign one alone", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const me = { id: lena.id, finance: false };
    await uploadInvoice(db, root, {
      input: buildInvoiceInput(await listMyShares(db, lena.id)),
      actor: me,
    });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);

    const foreign = await withdrawInvoice(db, root, {
      id: invoice.id,
      actor: { id: jonas.id, finance: false },
    });
    await transaction(db, (tx) =>
      tx.orm.Invoice.where({ id: invoice.id }).updateFirst({ filedAt: now() }),
    );
    const checked = await withdrawInvoice(db, root, { id: invoice.id, actor: me });

    const kept = await listInvoices(db, { userId: lena.id });

    expect([foreign, checked]).toStrictEqual(["withdrawn", "checked"]);
    expect(kept.map((found) => found.id)).toStrictEqual([invoice.id]);
  });

  test("answers a foreign invoice like an unknown one", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    await uploadInvoice(db, root, {
      input: buildInvoiceInput(await listMyShares(db, lena.id)),
      actor: { id: lena.id, finance: false },
    });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);
    const actor = { id: jonas.id, finance: false };

    const [foreign, unknown] = [
      await withdrawInvoice(db, root, { id: invoice.id, actor }),
      await withdrawInvoice(db, root, { id: fakeId("invoice"), actor }),
    ];

    expect(foreign).toBe(unknown);
  });

  test("refuses a list that mixes own and someone else's shares", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id, jonas.id]);
    const mixed = [...(await listMyShares(db, lena.id)), ...(await listMyShares(db, jonas.id))];

    const outcome = await uploadInvoice(db, root, {
      input: buildInvoiceInput(mixed),
      actor: { id: lena.id, finance: false },
    });
    const shares = await listMyShares(db, lena.id);

    expect(outcome).toBe("sharesTaken");
    expect(shares.map((share) => share.invoiceId)).toStrictEqual([null]);
  });

  test("serves the file to the owner and finance only", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const input = {
      ...buildInvoiceInput(await listMyShares(db, lena.id)),
      file: invoiceFile("november.pdf"),
    };
    await uploadInvoice(db, root, { input, actor: { id: lena.id, finance: false } });
    const [invoice] = await listInvoices(db, { userId: lena.id });
    assert(invoice);
    const open = (id: typeof lena.id, finance: boolean) =>
      openInvoice(db, root, { id: invoice.id, actor: { id, finance } });

    const [owner, other, treasurer] = [
      await open(lena.id, false),
      await open(jonas.id, false),
      await open(jonas.id, true),
    ];

    expect([owner?.served.name, other, treasurer?.served.name]).toStrictEqual([
      "november.pdf",
      undefined,
      "november.pdf",
    ]);
  });
});
