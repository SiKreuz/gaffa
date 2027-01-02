import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { buildDealInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { deleteUser } from "#lib/user/server/leaving.service.js";

import { addChecklistItem, getChecklist, toggleChecklistItem } from "./gigChecklist.service";

async function addManualItem(db: Db, gigId: GigId) {
  const label = faker.lorem.words();
  await addChecklistItem(db, gigId, { label, dueOffsetDays: -5 });
  return (await getChecklist(db, gigId)).find((item) => item.label === label);
}

describe("ticking", () => {
  test("ticks a manual item for the user and is idempotent", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const manual = await addManualItem(db, id);
    assert(manual);

    await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });
    const result = await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });
    const ticked = (await getChecklist(db, id)).find((item) => item.id === manual.id);

    expect(result).toBe("toggled");
    expect(ticked).toMatchObject({ done: true, doneBy: user.name });
  });

  test("unticks a manual item", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const manual = await addManualItem(db, id);
    assert(manual);
    await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });

    await toggleChecklistItem(db, { id: manual.id, done: false, userId: user.id });
    const unticked = (await getChecklist(db, id)).find((item) => item.id === manual.id);

    expect(unticked).toMatchObject({ done: false, doneBy: null });
  });

  test("forgets who ticked an item when the user is deleted", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const admin = await insertUser();
    const user = await insertUser();
    const manual = await addManualItem(db, id);
    assert(manual);
    await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });

    await deleteUser(db, admin.id, user.id);
    const ticked = (await getChecklist(db, id)).find((item) => item.id === manual.id);

    expect(ticked).toMatchObject({ done: true, doneBy: null });
  });

  test.for([
    {
      check: "rentPaid",
      dealType: "venueRental",
      done: true,
      expected: { deal: { invoiceStatus: "paid" } },
    },
    {
      check: "invoice",
      dealType: "fixedFee",
      done: true,
      expected: { deal: { invoiceStatus: "invoiced" } },
    },
    {
      check: "invoice",
      dealType: "fixedFee",
      done: false,
      expected: { deal: { invoiceStatus: "open" } },
    },
    {
      check: "paid",
      dealType: "fixedFee",
      done: true,
      expected: { deal: { invoiceStatus: "paid" } },
    },
    { check: "gema", dealType: "unpaid", done: true, expected: { deal: { gemaReported: true } } },
  ] as const)(
    "writes the gig field when $check is set to $done",
    async ({ check, dealType, done, expected }, { db, insertGig, insertUser }) => {
      const { id } = await insertGig();
      const user = await insertUser();
      await updateDeal(db, id, buildDealInput({ dealType }));
      const item = (await getChecklist(db, id)).find((entry) => entry.check === check);
      assert(item);

      const result = await toggleChecklistItem(db, { id: item.id, done, userId: user.id });
      const gig = await getGig(db, id);

      expect(result).toBe("toggled");
      expect(gig).toMatchObject(expected);
    },
  );

  test.for([
    { check: "paid", expected: "invoiced" },
    { check: "invoice", expected: "open" },
  ] as const)(
    "sets a paid fee to $expected when $check is unticked",
    async ({ check, expected }, { db, insertGig, insertUser }) => {
      const { id } = await insertGig();
      const user = await insertUser();
      const items = await getChecklist(db, id);
      const paid = items.find((entry) => entry.check === "paid");
      const unticked = items.find((entry) => entry.check === check);
      assert(paid);
      assert(unticked);
      await toggleChecklistItem(db, { id: paid.id, done: true, userId: user.id });

      await toggleChecklistItem(db, { id: unticked.id, done: false, userId: user.id });
      const gig = await getGig(db, id);

      expect(gig?.deal.invoiceStatus).toBe(expected);
    },
  );

  test("refuses to tick a derived item", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const travel = (await getChecklist(db, id)).find((item) => item.check === "travel");
    assert(travel);

    const result = await toggleChecklistItem(db, { id: travel.id, done: true, userId: user.id });

    expect(result).toBe("notTickable");
  });

  test("refuses to tick a payment item the deal type doesn't use", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    await updateDeal(db, id, buildDealInput({ dealType: "venueRental" }));
    const invoice = (await getChecklist(db, id)).find((item) => item.check === "invoice");
    assert(invoice);

    const result = await toggleChecklistItem(db, { id: invoice.id, done: true, userId: user.id });
    const gig = await getGig(db, id);

    expect(result).toBe("notTickable");
    expect(gig?.deal.invoiceStatus).toBe("open");
  });

  test("reports an unknown item", async ({ db, insertUser }) => {
    const user = await insertUser();

    const result = await toggleChecklistItem(db, {
      id: fakeId("checklistItem"),
      done: true,
      userId: user.id,
    });

    expect(result).toBe("notFound");
  });
});
