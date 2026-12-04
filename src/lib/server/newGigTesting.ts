import { assert } from "vitest";

import type { Creator } from "#lib/gig/newGig.js";
import type { NewGigInput } from "#lib/gig/newGig.schema.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { createGigs } from "#lib/gig/server/gigCreation.service.js";

import type { Db } from "./db";

export function buildNewGigInput(overrides: Partial<NewGigInput> = {}): NewGigInput {
  return {
    stage: "requested",
    to: "venue",
    type: "club",
    title: "",
    venueId: null,
    actId: null,
    festivalId: null,
    contactId: null,
    tourId: null,
    dates: [],
    dealType: "fixedFee",
    fee: null,
    doorPercent: null,
    rent: null,
    followUpWeeks: 2,
    answerBy: null,
    note: "",
    ...overrides,
  };
}

export async function createdGigs(db: Db, input: NewGigInput, creator: Creator) {
  const ids = await createGigs(db, input, creator);
  assert(Array.isArray(ids), `createGigs refused: ${String(ids)}`);
  const gigs = await Promise.all(ids.map((id) => getGig(db, id)));
  return gigs.map((gig) => {
    assert(gig);
    return gig;
  });
}
