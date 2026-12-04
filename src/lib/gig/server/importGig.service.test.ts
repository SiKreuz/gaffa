import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { currentDay } from "#lib/server/clock.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import type { ImportGigInput } from "../gig.schema";
import { getGig } from "./gig.service";
import { createImportedGig } from "./importGig.service";

function buildImportGigInput(overrides: Partial<ImportGigInput> = {}): ImportGigInput {
  return {
    title: "",
    date: currentDay()
      .add({ days: faker.number.int({ min: 1, max: 365 }) })
      .toString(),
    venueId: null,
    status: "pending",
    answerBy: null,
    ...overrides,
  };
}

describe("imported gig service", () => {
  test("names the gig after its venue when no title is given", async ({ db, insertVenue }) => {
    const venue = await insertVenue();

    const created = await createImportedGig(db, buildImportGigInput({ venueId: venue.id }));
    assert(typeof created === "object");
    const gig = await getGig(db, created.id);

    expect(gig?.basics).toMatchObject({ title: venue.name, venueId: venue.id });
  });

  test("keeps a given title", async ({ db, insertVenue }) => {
    const venue = await insertVenue();
    const title = faker.music.songName();

    const created = await createImportedGig(db, buildImportGigInput({ title, venueId: venue.id }));
    assert(typeof created === "object");
    const gig = await getGig(db, created.id);

    expect(gig?.basics.title).toBe(title);
  });

  test("creates a gig without a venue", async ({ db }) => {
    const title = faker.music.songName();

    const created = await createImportedGig(db, buildImportGigInput({ title }));
    assert(typeof created === "object");
    const gig = await getGig(db, created.id);

    expect(gig?.basics).toMatchObject({ title, venueId: null });
  });

  test("creates a confirmed gig on a past date", async ({ db }) => {
    const input = buildImportGigInput({ title: faker.music.songName(), date: "2020-02-09" });

    const created = await createImportedGig(db, { ...input, status: "confirmed" });
    assert(typeof created === "object");
    const gig = await getGig(db, created.id);

    expect(gig?.basics.date).toBe("2020-02-09");
  });

  test("refuses an unknown venue and creates nothing", async ({ db }) => {
    const input = buildImportGigInput({ venueId: fakeId("venue") });

    const id = await createImportedGig(db, input);
    const gigs = await db.orm.Gig.select("id").all();
    const venues = await db.orm.Venue.select("id").all();

    expect(id).toBe("unknownVenue");
    expect(gigs).toStrictEqual([]);
    expect(venues).toStrictEqual([]);
  });
});
