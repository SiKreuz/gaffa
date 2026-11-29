import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import { buildAccommodationInput, buildLodgingInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { leaveLodging, placeGuest, removeGuest, updateAccommodation } from "./hospitality.service";

async function spotOfGig(db: Parameters<typeof getGig>[0], gigId: GigId, index = 0) {
  const gig = await getGig(db, gigId);
  const spot = gig?.accommodation.spots[index];
  assert(spot);
  return spot;
}

describe("hospitality service placing a guest", () => {
  test("moves the guest into the spot", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const spots = [buildLodgingInput({ guestIds: [user.id] }), buildLodgingInput()];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const target = await spotOfGig(db, id, 1);

    const result = await placeGuest(db, {
      gigId: id,
      lodgingId: target.id,
      userId: user.id,
    });
    const gig = await getGig(db, id);

    expect(result).toBe("placed");
    expect(gig?.accommodation.spots.map((spot) => spot.guestIds)).toStrictEqual([[], [user.id]]);
  });

  test("refuses a full spot when beds count", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [guest, user] = [await insertUser(), await insertUser()];
    const spots = [buildLodgingInput({ beds: 1, guestIds: [guest.id] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const spot = await spotOfGig(db, id);
    const placement = { gigId: id, lodgingId: spot.id, userId: user.id };

    const refused = await placeGuest(db, placement, { respectBeds: true });
    const forced = await placeGuest(db, placement);

    expect([refused, forced]).toStrictEqual(["full", "placed"]);
  });

  test("places a guest who already sleeps in a full spot again", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const spots = [buildLodgingInput({ beds: 1, guestIds: [user.id] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const spot = await spotOfGig(db, id);

    const result = await placeGuest(
      db,
      { gigId: id, lodgingId: spot.id, userId: user.id },
      { respectBeds: true },
    );

    expect(result).toBe("placed");
  });

  test("reports an unknown spot or member", async ({ db, insertGig, insertUser }) => {
    const [first, second] = [await insertGig(), await insertGig()];
    const user = await insertUser();
    await updateAccommodation(db, first.id, buildAccommodationInput());
    const spot = await spotOfGig(db, first.id);
    const lodgingId = spot.id;

    const results = [
      await placeGuest(db, { gigId: second.id, lodgingId, userId: user.id }),
      await placeGuest(db, { gigId: first.id, lodgingId, userId: fakeId("user") }),
    ];

    expect(results).toStrictEqual(["notFound", "memberNotFound"]);
  });
});

describe("hospitality service removing a guest", () => {
  test("takes the member out of their spot", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [user, other] = [await insertUser(), await insertUser()];
    const spots = [buildLodgingInput({ guestIds: [user.id, other.id] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));

    await leaveLodging(db, { gigId: id, userId: user.id });
    await leaveLodging(db, { gigId: id, userId: user.id });
    const spot = await spotOfGig(db, id);

    expect(spot.guestIds).toStrictEqual([other.id]);
  });

  test("removes a guest only from the given spot", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const spots = [buildLodgingInput({ guestIds: [user.id] }), buildLodgingInput()];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const [placed, empty] = [await spotOfGig(db, id), await spotOfGig(db, id, 1)];

    await removeGuest(db, { gigId: id, lodgingId: empty.id, userId: user.id });
    const unchanged = await spotOfGig(db, id);
    await removeGuest(db, { gigId: id, lodgingId: placed.id, userId: user.id });
    const removed = await spotOfGig(db, id);

    expect([unchanged.guestIds, removed.guestIds]).toStrictEqual([[user.id], []]);
  });
});
