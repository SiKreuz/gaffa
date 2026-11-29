import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import type { NewGigInput } from "../gig.schema";
import { getGig } from "./gig.service";
import { createNewGig } from "./newGig.service";

function buildNewGigInput(overrides: Partial<NewGigInput> = {}): NewGigInput {
  return {
    title: "",
    date: faker.date.future().toISOString().slice(0, 10),
    venueId: null,
    status: "pending",
    answerBy: null,
    ...overrides,
  };
}

describe("new gig service", () => {
  test("names the gig after its venue when no title is given", async ({ db, insertVenue }) => {
    const venue = await insertVenue();

    const created = await createNewGig(db, buildNewGigInput({ venueId: venue.id }), {});
    assert(created !== "unknownVenue");
    const gig = await getGig(db, created.id);

    expect(gig?.basics).toMatchObject({ title: venue.name, venueId: venue.id });
  });

  test("keeps a given title", async ({ db, insertVenue }) => {
    const venue = await insertVenue();
    const title = faker.music.songName();

    const created = await createNewGig(db, buildNewGigInput({ title, venueId: venue.id }), {});
    assert(created !== "unknownVenue");
    const gig = await getGig(db, created.id);

    expect(gig?.basics.title).toBe(title);
  });

  test("creates a gig without a venue", async ({ db }) => {
    const title = faker.music.songName();

    const created = await createNewGig(db, buildNewGigInput({ title }), {});
    assert(created !== "unknownVenue");
    const gig = await getGig(db, created.id);

    expect(gig?.basics).toMatchObject({ title, venueId: null });
  });

  test("refuses an unknown venue and creates nothing", async ({ db }) => {
    const input = buildNewGigInput({ venueId: fakeId("venue") });

    const id = await createNewGig(db, input, {});
    const gigs = await db.orm.Gig.select("id").all();
    const venues = await db.orm.Venue.select("id").all();

    expect(id).toBe("unknownVenue");
    expect(gigs).toStrictEqual([]);
    expect(venues).toStrictEqual([]);
  });
});
