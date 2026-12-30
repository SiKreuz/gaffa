import { assert, describe, expect } from "vitest";

import { transaction } from "#lib/server/db.js";
import { payShare } from "#lib/server/financeTesting.js";
import {
  buildInvoiceInput,
  invoiceFile,
  invoiceFilesIn,
  settleGig,
} from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/testing.js";

import { uploadInvoice } from "./invoice.service";
import { listInvoices, listMyShares, openInvoice } from "./invoiceList.service";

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
    expect(await invoiceFilesIn(root)).toHaveLength(1);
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

    expect([outcome, await invoiceFilesIn(root)]).toStrictEqual(["sharesTaken", []]);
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

  test("refuses a share that is already paid and keeps no file", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const lena = await insertUser();
    const gig = await insertGig();
    await settleGig(db, root, gig.id, [lena.id]);
    const shares = await listMyShares(db, lena.id);
    await payShare(db, lena.id);

    const outcome = await uploadInvoice(db, root, {
      input: buildInvoiceInput(shares),
      actor: { id: lena.id, finance: false },
    });

    expect([outcome, await invoiceFilesIn(root)]).toStrictEqual(["sharesTaken", []]);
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
});

describe("invoice download", () => {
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
