import { describe, expect } from "vitest";

import type { InvoiceStatus } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { buildDealInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { setGemaReported, setInvoiceStatus, updateDeal } from "./deal.service";

const anyId: unknown = expect.any(String);

async function markPayment(db: Db, gigId: GigId, status: InvoiceStatus) {
  await transaction(db, (tx) => setInvoiceStatus(tx, gigId, status));
}

describe("deal service", () => {
  test("updates the deal and keeps the presale links in order", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const deal = buildDealInput({ dealType: "fixedFee", deposit: null });

    await updateDeal(db, id, deal);
    const gig = await getGig(db, id);

    expect(gig?.deal).toStrictEqual({
      ...deal,
      invoiceStatus: "open",
      gemaReported: false,
      presaleLinks: deal.presaleLinks.map((link) => ({ id: anyId, ...link })),
    });
  });

  test("replaces the presale links", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const deal = buildDealInput({ dealType: "fixedFee" });
    await updateDeal(db, id, deal);
    const update = { ...deal, presaleLinks: deal.presaleLinks.slice(1) };

    await updateDeal(db, id, update);
    const gig = await getGig(db, id);

    expect(gig?.deal.presaleLinks).toStrictEqual(
      update.presaleLinks.map((link) => ({ id: anyId, ...link })),
    );
  });

  test("leaves the payment status and GEMA flag as the checklist set them", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();
    await markPayment(db, id, "invoiced");
    await transaction(db, (tx) => setGemaReported(tx, id, true));

    await updateDeal(db, id, buildDealInput({ dealType: "versus" }));
    const gig = await getGig(db, id);

    expect(gig?.deal).toMatchObject({ invoiceStatus: "invoiced", gemaReported: true });
  });
});

describe("deal service when the deal type changes", () => {
  test("clears the fields the new deal type doesn't use", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateDeal(db, id, buildDealInput({ dealType: "versus" }));
    const hat = buildDealInput({ dealType: "versus", fee: 150 });

    await updateDeal(db, id, { ...hat, dealType: "donation" });
    const gig = await getGig(db, id);

    expect(gig?.deal).toStrictEqual({
      dealType: "donation",
      fee: 150,
      doorPercent: null,
      costs: null,
      rent: null,
      deposit: null,
      ticketPresale: null,
      ticketDoor: null,
      expectedAttendance: null,
      invoiceStatus: "open",
      gemaReported: false,
      dealNotes: hat.dealNotes,
      presaleLinks: [],
    });
  });

  test("resets the payment status when the money flows the other way", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();
    await markPayment(db, id, "paid");

    await updateDeal(db, id, buildDealInput({ dealType: "venueRental" }));
    const gig = await getGig(db, id);

    expect(gig?.deal.invoiceStatus).toBe("open");
  });

  test("keeps the payment status between deal types paid the same way", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();
    await markPayment(db, id, "paid");

    await updateDeal(db, id, buildDealInput({ dealType: "versus" }));
    const gig = await getGig(db, id);

    expect(gig?.deal.invoiceStatus).toBe("paid");
  });
});

describe("deal service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const deal = buildDealInput();

    const found = [await updateDeal(db, id, deal), await updateDeal(db, fakeId("gig"), deal)];

    expect(found).toStrictEqual([true, false]);
  });
});
