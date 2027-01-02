import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import {
  buildAccommodationInput,
  buildLodgingInput,
  buildTechInput,
  test,
} from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { placeGuest, updateAccommodation } from "./hospitality.service";

describe("hospitality service for the crew", () => {
  test("places the gig's sound engineer", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineers: [crew.id] }));
    await updateAccommodation(db, id, buildAccommodationInput({ spots: [buildLodgingInput()] }));
    const spot = (await getGig(db, id))?.accommodation.spots[0];
    assert(spot);

    const result = await placeGuest(db, { gigId: id, lodgingId: spot.id, userId: crew.id });

    expect(result).toBe("placed");
  });

  test("frees the former engineer's spot when the engineer changes", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [former, next] = [await insertCrew(), await insertCrew()];
    await updateTech(db, id, buildTechInput({ soundEngineers: [former.id] }));
    const spots = [buildLodgingInput({ guestIds: [former.id] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));

    await updateTech(db, id, buildTechInput({ soundEngineers: [next.id] }));
    const gig = await getGig(db, id);

    expect(gig?.accommodation.spots[0]?.guestIds).toStrictEqual([]);
  });

  test("refuses crew who do not mix the gig", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateAccommodation(db, id, buildAccommodationInput({ spots: [buildLodgingInput()] }));
    const spot = (await getGig(db, id))?.accommodation.spots[0];
    assert(spot);

    const result = await placeGuest(db, { gigId: id, lodgingId: spot.id, userId: crew.id });

    expect(result).toBe("memberNotFound");
  });

  test("keeps only the gig's own sound engineer among the guests", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [engineer, other] = [await insertCrew(), await insertCrew()];
    await updateTech(db, id, buildTechInput({ soundEngineers: [engineer.id] }));
    const spots = [buildLodgingInput({ guestIds: [engineer.id, other.id] })];

    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const gig = await getGig(db, id);

    expect(gig?.accommodation.spots[0]?.guestIds).toStrictEqual([engineer.id]);
  });
});
