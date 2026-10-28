import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { buildDealInput, test } from "#lib/server/testing.js";

import { updateDeal } from "./deal.service";

const anyId: unknown = expect.any(String);

describe("deal service", () => {
  test("updates the deal with GEMA as a boolean and presale links in order", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();
    const rental = buildDealInput({ gemaReported: true, fee: null, deposit: null });

    await updateDeal(db, id, rental);
    const gig = await getGig(db, id);

    expect(gig?.deal).toStrictEqual({
      ...rental,
      presaleLinks: rental.presaleLinks.map((link) => ({ id: anyId, ...link })),
    });
  });

  test("replaces the presale links and clears the GEMA flag", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const rental = buildDealInput({ gemaReported: true });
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
    const rental = buildDealInput();

    const found = [
      await updateDeal(db, id, rental),
      await updateDeal(db, faker.string.uuid(), rental),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
