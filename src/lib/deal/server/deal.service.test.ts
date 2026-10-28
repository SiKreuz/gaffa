import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { test } from "#lib/server/testing.js";

import type { DealInput } from "../deal.schema";
import { updateDeal } from "./deal.service";

const anyId: unknown = expect.any(String);

const rental: DealInput = {
  dealType: "saalmiete",
  fee: null,
  doorPercent: null,
  costs: 50,
  rent: 400,
  deposit: null,
  ticketPresale: 15,
  ticketDoor: 18,
  expectedAttendance: 80,
  invoiceStatus: "offen",
  gemaReported: true,
  dealNotes: "",
  presaleLinks: [
    { label: "Eventim", url: "https://example.com" },
    { label: "", url: "https://tickets.example.org" },
  ],
};

describe("deal service", () => {
  test("updates the deal with GEMA as a boolean and presale links in order", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();

    await updateDeal(db, id, rental);
    const gig = await getGig(db, id);

    expect(gig?.deal).toStrictEqual({
      ...rental,
      presaleLinks: rental.presaleLinks.map((link) => ({ id: anyId, ...link })),
    });
  });

  test("replaces the presale links and clears the GEMA flag", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateDeal(db, id, rental);
    const update = {
      ...rental,
      gemaReported: false,
      presaleLinks: rental.presaleLinks.slice(1),
    };

    await updateDeal(db, id, update);
    const gig = await getGig(db, id);

    expect(gig?.deal).toStrictEqual({
      ...update,
      presaleLinks: update.presaleLinks.map((link) => ({ id: anyId, ...link })),
    });
  });
});

describe("deal service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = [
      await updateDeal(db, id, rental),
      await updateDeal(db, faker.string.uuid(), rental),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
