import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { getGigNeighbours } from "./gig.service";

describe("gig neighbours", () => {
  test("returns the gigs right before and after by date", async ({ insertGig, db }) => {
    const first = await insertGig({ date: "2026-11-01" });
    const middle = await insertGig({ date: "2026-11-10" });
    const last = await insertGig({ date: "2026-12-01" });

    const neighbours = await getGigNeighbours(db, middle.id);

    expect(neighbours).toStrictEqual({
      previous: { id: first.id, date: first.date },
      next: { id: last.id, date: last.date },
    });
  });

  test("skips a cancelled gig in between", async ({ insertGig, db }) => {
    const current = await insertGig({ date: "2026-11-01" });
    await insertGig({ date: "2026-11-10", status: "cancelled" });
    const last = await insertGig({ date: "2026-12-01" });

    const neighbours = await getGigNeighbours(db, current.id);

    expect(neighbours).toStrictEqual({ previous: null, next: { id: last.id, date: last.date } });
  });

  test("returns no neighbours for an unknown gig", async ({ insertGig, db }) => {
    await insertGig();

    const neighbours = await getGigNeighbours(db, faker.string.uuid());

    expect(neighbours).toStrictEqual({ previous: null, next: null });
  });
});
