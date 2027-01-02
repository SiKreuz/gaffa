import { assert, describe, expect } from "vitest";

import { createAttachment, listAttachments } from "#lib/attachment/server/attachment.service.js";
import { addBandDocument } from "#lib/attachment/server/bandDocument.service.js";
import { uploadInvoice } from "#lib/finance/server/invoice.service.js";
import { listInvoices, listMyShares } from "#lib/finance/server/invoiceList.service.js";
import { addEntry } from "#lib/finance/server/ledger.service.js";
import { listGigEntries } from "#lib/finance/server/ledgerList.service.js";
import type { GigId, UserId, VenueId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { actor, buildExpenseInput, receiptFile } from "#lib/server/financeTesting.js";
import { buildInvoiceInput, invoiceFile, settleGig } from "#lib/server/invoiceTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildTechInput } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { GET as getYearCsv } from "./finances/[year].csv/+server";
import { GET as getInvoice } from "./finances/invoices/[id]/+server";
import { GET as getReceiptZip } from "./finances/receipts.zip/+server";
import { GET as getReceipt } from "./finances/receipts/[id]/+server";
import { GET as getGigFile } from "./gigs/[id]/files/[fileId]/+server";
import { GET as getBandDocument } from "./settings/band-documents/[id]/+server";
import { GET as getVenueFile } from "./venues/[id]/files/[fileId]/+server";

async function upload(
  { db, root }: { db: Db; root: string },
  owner: { gigId: GigId } | { venueId: VenueId },
  kind: "contract" | "invoice" | "rider",
) {
  await createAttachment(db, root, owner, { file: invoiceFile(), kind, uploadedById: null });
  const file = (await listAttachments(db, owner)).find((stored) => stored.kind === kind);
  assert(file);
  return file.id;
}

const engineer = (id: UserId) => buildTechInput({ soundEngineers: [id] });

describe("downloads", () => {
  test.for([
    ["contract", 404],
    ["invoice", 404],
    ["rider", 200],
  ] as const)(
    "serves a gig's %s to a member and answers its engineer with %s",
    async ([kind, forCrew], { db, root, visit, insertGig, insertMember, insertCrew }) => {
      const { id } = await insertGig();
      const [member, crew] = [await insertMember(), await insertCrew()];
      await updateTech(db, id, engineer(crew.id));
      const fileId = await upload({ db, root }, { gigId: id }, kind);
      const open = (as: UserId) =>
        visit({ route: "/gigs/[id]/files/[fileId]", params: { id, fileId }, as }, getGigFile);

      const [asMember, asCrew] = [await open(member.id), await open(crew.id)];

      expect(asMember).toMatchObject({ status: 200, reached: true });
      expect(asCrew).toMatchObject({ status: forCrew, reached: true });
    },
  );

  test("serves receipts to every member, but crew only their own", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id: gigId } = await insertGig();
    const [owner, member, finance] = [
      await insertMember(),
      await insertMember(),
      await insertMember("finance"),
    ];
    const [crew, otherCrew] = [await insertCrew(), await insertCrew()];
    for (const heldById of [owner.id, crew.id]) {
      const input = buildExpenseInput({ heldById, receipt: receiptFile() });
      await addEntry(db, root, { gigId, actor: actor(finance.id) }, input);
    }
    const entries = await listGigEntries(db, gigId);
    const receiptOf = (userId: UserId) => {
      const entry = entries.find(({ heldBy }) => heldBy?.id === userId);
      assert(entry);
      return entry.id;
    };
    const open = async (id: ReturnType<typeof receiptOf>, as: UserId) => {
      const visited = await visit(
        { route: "/finances/receipts/[id]", params: { id }, as },
        getReceipt,
      );
      return visited.status;
    };

    const members = [owner, member, finance, crew].map(({ id }) => open(receiptOf(owner.id), id));
    const crews = [crew, otherCrew].map(({ id }) => open(receiptOf(crew.id), id));

    expect(await Promise.all(members)).toStrictEqual([200, 200, 200, 404]);
    expect(await Promise.all(crews)).toStrictEqual([200, 404]);
  });

  test("serves an invoice to its owner and to finance only", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const people = [
      await insertMember(),
      await insertMember(),
      await insertMember("finance"),
      await insertCrew(),
    ] as const;
    const [owner] = people;
    await settleGig(db, root, gig.id, [owner.id]);
    const input = buildInvoiceInput(await listMyShares(db, owner.id));
    await uploadInvoice(db, root, { input, actor: { id: owner.id, finance: false } });
    const [invoice] = await listInvoices(db, { userId: owner.id });
    assert(invoice);

    const visits = await Promise.all(
      people.map(({ id: as }) =>
        visit({ route: "/finances/invoices/[id]", params: { id: invoice.id }, as }, getInvoice),
      ),
    );

    expect(visits.map(({ status }) => status)).toStrictEqual([200, 404, 200, 404]);
  });

  test("serves a venue's file to members only", async ({
    db,
    root,
    visit,
    insertVenue,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertVenue();
    const [member, crew] = [await insertMember(), await insertCrew()];
    const fileId = await upload({ db, root }, { venueId: id }, "rider");
    const open = (as: UserId) =>
      visit({ route: "/venues/[id]/files/[fileId]", params: { id, fileId }, as }, getVenueFile);

    const [asMember, asCrew] = [await open(member.id), await open(crew.id)];

    expect([asMember.status, asCrew.status]).toStrictEqual([200, 403]);
  });

  test("serves a band document to members only", async ({
    db,
    root,
    visit,
    insertMember,
    insertCrew,
  }) => {
    const [member, crew] = [await insertMember(), await insertCrew()];
    const file = invoiceFile();
    const id = await addBandDocument(db, root, {
      title: file.name,
      kind: "rider",
      file,
      updatedById: null,
    });
    const open = (as: UserId) =>
      visit({ route: "/settings/band-documents/[id]", params: { id }, as }, getBandDocument);

    const [asMember, asCrew] = [await open(member.id), await open(crew.id)];

    expect([asMember.status, asCrew.status]).toStrictEqual([200, 403]);
  });

  test("serves the year's CSV to members only", async ({ visit, insertMember, insertCrew }) => {
    const [member, crew] = [await insertMember(), await insertCrew()];
    const open = (as: UserId) =>
      visit({ route: "/finances/[year].csv", params: { year: "2026" }, as }, getYearCsv);

    const [asMember, asCrew] = [await open(member.id), await open(crew.id)];

    expect([asMember.status, asCrew.status]).toStrictEqual([200, 403]);
  });

  test("serves the receipts' ZIP to finance only", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id: gigId } = await insertGig();
    const people = [await insertMember("finance"), await insertMember(), await insertCrew()];
    const [finance] = people;
    assert(finance);
    const input = buildExpenseInput({ heldById: finance.id, receipt: receiptFile() });
    await addEntry(db, root, { gigId, actor: actor(finance.id) }, input);

    const visits = await Promise.all(
      people.map(({ id: as }) =>
        visit(
          { route: "/finances/receipts.zip", params: {}, search: `?gigId=${gigId}`, as },
          getReceiptZip,
        ),
      ),
    );

    expect(visits.map(({ status }) => status)).toStrictEqual([200, 403, 403]);
  });
});
